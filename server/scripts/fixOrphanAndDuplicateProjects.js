/**
 * One-time cleanup script for the "acceptLead" bug where:
 *   1. Project.create() never set the `customer` field, so those projects
 *      were invisible on the customer's dashboard.
 *   2. Nothing stopped the same lead being accepted/assigned more than
 *      once, so duplicate Project documents piled up.
 *
 * This script:
 *   Step 1 — For every Project with customer == null, tries to find the
 *            matching User by phone or email (the phone/email were copied
 *            onto the Project at creation time) and backfills `customer`.
 *   Step 2 — Groups projects by (customer, propertyType, budget, city,
 *            designer) and, wherever more than one project matches, keeps
 *            the "best" one (prefers an approved design link, then any
 *            design link, then the most recently updated) and deletes the
 *            rest.
 *
 * Run with: node scripts/fixOrphanAndDuplicateProjects.js
 * Add --dry-run to only print what would change, without writing anything.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('../models/shared/projectModel');
const User = require('../models/shared/userModel');

const MONGODB_URI = process.env.MONGODB_URI;
const DRY_RUN = process.argv.includes('--dry-run');

const rankProject = p => {
  // Higher score = keep this one over others in the same duplicate group
  let score = 0;
  if (p.designLinkStatus === 'approved') score += 100;
  else if (p.designLinkStatus === 'pending_admin') score += 50;
  else if (p.designLinkStatus === 'rejected') score += 25;
  if (p.designLink) score += 10;
  score += new Date(p.updatedAt || p.createdAt).getTime() / 1e13; // tiny tiebreaker, newer wins
  return score;
};

const run = async () => {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI not found in environment. Aborting.');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);
  console.log(`Connected to MongoDB.${DRY_RUN ? ' (DRY RUN — no changes will be saved)' : ''}`);

  // ---------- Step 1: backfill missing customer ----------
  const orphanProjects = await Project.find({
    $or: [{ customer: null }, { customer: { $exists: false } }]
  });
  console.log(`Found ${orphanProjects.length} project(s) with no customer linked.`);

  let backfilled = 0;
  for (const project of orphanProjects) {
    const orConditions = [];
    if (project.phone) orConditions.push({ phone: project.phone });
    if (project.email) orConditions.push({ email: project.email });
    if (orConditions.length === 0) continue;

    const match = await User.findOne({ role: 'customer', $or: orConditions });
    if (match) {
      console.log(`  -> Linking project "${project.name}" (${project._id}) to customer ${match.name} (${match._id})`);
      if (!DRY_RUN) {
        project.customer = match._id;
        await project.save();
      }
      backfilled += 1;
    } else {
      console.log(`  -> No matching user found for project "${project.name}" (${project._id}), phone=${project.phone} email=${project.email}. Skipped.`);
    }
  }
  console.log(`Backfilled ${backfilled} project(s) with a customer.\n`);

  // ---------- Step 2: dedupe ----------
  const allProjects = await Project.find({}).sort({ createdAt: 1 });
  const groups = new Map();

  for (const p of allProjects) {
    const key = [
      p.customer ? p.customer.toString() : 'none',
      p.propertyType || '',
      p.budget || '',
      p.city || '',
      p.designer ? p.designer.toString() : 'none'
    ].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }

  let duplicateGroups = 0;
  let deletedCount = 0;

  for (const [key, group] of groups.entries()) {
    if (group.length < 2) continue;
    duplicateGroups += 1;

    const sorted = [...group].sort((a, b) => rankProject(b) - rankProject(a));
    const keeper = sorted[0];
    const toDelete = sorted.slice(1);

    console.log(`Duplicate group [${key}] — ${group.length} projects. Keeping ${keeper._id} (status=${keeper.designLinkStatus}), deleting ${toDelete.length}.`);
    for (const dead of toDelete) {
      console.log(`  -> Deleting duplicate project ${dead._id} ("${dead.name}")`);
      if (!DRY_RUN) {
        await Project.deleteOne({ _id: dead._id });
      }
      deletedCount += 1;
    }
  }

  console.log(`\nFound ${duplicateGroups} duplicate group(s), removed ${deletedCount} duplicate project(s).`);
  console.log(DRY_RUN ? '\nDry run complete — nothing was changed. Re-run without --dry-run to apply.' : '\nDone.');

  await mongoose.disconnect();
  process.exit(0);
};

run().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
