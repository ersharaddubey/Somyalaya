// Run with: TEST_MONGODB_URI=mongodb://127.0.0.1:27017/somyalaya_test npm test
// The database named in the URI is DROPPED. Never point this at real data.
const test = require('node:test');
const assert = require('node:assert');
const uri = process.env.TEST_MONGODB_URI;

test('approval flows with dummy data', { skip: !uri && 'set TEST_MONGODB_URI' }, async t => {
  assert.match(new URL(uri).pathname, /test/, 'database name must contain "test"');
  Object.assign(process.env, { VERCEL: '1', MONGODB_URI: uri, JWT_SECRET: 'test-secret', JWT_REFRESH_SECRET: 'test-refresh', CLOUDINARY_CLOUD_NAME: '' });
  const mongoose = require('mongoose');
  const app = require('../app');
  await mongoose.connection.asPromise();
  await mongoose.connection.dropDatabase();
  const User = require('../models/shared/userModel');
  await User.init();
  const jwt = require('jsonwebtoken');
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const make = async (role, extra) => {
    const u = await User.create({ name: role, email: `a-${role}@t.in`, password: 'Passw0rdX', role, myReferralCode: `a-${role}`, ...extra });
    return { id: String(u._id), token: jwt.sign({ id: u._id }, 'test-secret') };
  };
  const admin = await make('admin'), customer = await make('customer'), designer = await make('designer', { isApproved: false });
  const call = async (who, method, path, body, status = [200, 201]) => {
    const res = await fetch(base + path, { method, headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    const data = await res.json();
    assert.ok([].concat(status).includes(res.status), `${method} ${path} -> ${res.status} ${data.message}`);
    return data;
  };

  try {
    await t.test('admin approves a new designer', async () => {
      await call(admin, 'PATCH', `/growth/admin/designers/${designer.id}/verify`, { verified: true });
      assert.strictEqual((await User.findById(designer.id)).isApproved, true);
    });

    await t.test('admin can set every lead status the screen offers', async () => {
      const { lead } = await call(customer, 'POST', '/leads', { name: 'Dummy', phone: '9876543210', city: 'Delhi' });
      for (const status of ['contacted', 'quoted', 'dropped', 'new']) await call(admin, 'PUT', `/leads/${lead._id}/status`, { status });
      await call(admin, 'PUT', `/leads/${lead._id}/assign`, { designerId: designer.id });
      await call(designer, 'PATCH', `/designer/leads/${lead._id}/accept`);
    });

    await t.test('quotation: designer sends, admin approves, customer accepts', async () => {
      const request = await call(customer, 'POST', '/customer', { projectName: 'Dummy flat', budget: '5L' });
      await call(admin, 'PUT', `/admin/quote-requests/${request._id}/assign`, { designerId: designer.id });
      const { quotation } = await call(designer, 'POST', '/designer/quotations', { quoteRequestId: request._id, amount: 500000 });
      assert.strictEqual((await call(customer, 'GET', '/customer/quotations')).length, 0, 'unapproved quotation is visible to customer');
      await call(customer, 'PUT', `/customer/quotations/${quotation._id}/accept`, {}, 400);
      assert.strictEqual((await call(designer, 'GET', '/designer/dashboard')).leads, 1);
      await call(admin, 'PUT', `/admin/quote-requests/quotations/${quotation._id}/approve`);
      assert.strictEqual((await call(customer, 'GET', '/customer/dashboard')).stats.pendingQuotations, 1);
      await call(customer, 'PUT', `/customer/quotations/${quotation._id}/accept`);
      await call(admin, 'PUT', `/admin/quote-requests/quotations/${quotation._id}/approve`, {}, 409);
      await call(admin, 'PUT', `/admin/quote-requests/quotations/${quotation._id}/reject`, {}, 409);
      assert.strictEqual((await call(designer, 'GET', '/designer/revenue')).total, 500000);
    });

    await t.test('design link: submit, reject, resubmit, approve, customer approves; then invoice', async () => {
      const lead = await call(customer, 'POST', '/customer/projects', { name: 'Dummy villa', description: 'x' });
      await call(admin, 'PUT', `/projects/${lead._id}/assign`, { designerId: designer.id });
      const submit = () => call(designer, 'PATCH', `/designer/projects/${lead._id}/submit-design-link`, { link: 'https://figma.com/x' });
      await submit();
      await call(admin, 'PATCH', `/projects/${lead._id}/design-link/reject`, { reason: 'redo' });
      await submit();
      await call(admin, 'PATCH', `/projects/${lead._id}/design-link/approve`);
      const { project } = await call(customer, 'PATCH', `/customer/projects/${lead._id}/design-link/approve`);
      assert.strictEqual(project.status, 'completed');
      await call(designer, 'POST', '/designer/invoices', { projectId: lead._id, projectName: 'Dummy villa', amount: 1000 });
    });

    await t.test('appointment: customer books, admin assigns, designer confirms', async () => {
      const a = await call(customer, 'POST', '/customer/appointments', { designerId: designer.id, date: '2027-01-10', time: '11:00' });
      const id = (a.appointment || a)._id;
      await call(admin, 'PUT', `/admin/appointments/${id}/assign`, { designerId: designer.id });
      await call(designer, 'PUT', `/designer/appointments/${id}/status`, { status: 'confirmed' });
    });

    await t.test('portfolio FAQ goes live only after admin approval', async () => {
      const faqs = [{ question: 'Cost?', answer: 'Depends', isApproved: true }];
      let [item] = await call(designer, 'POST', '/designer/portfolio', { title: 'Kitchen', category: 'Kitchen', faqs });
      assert.strictEqual(item.faqs[0].isApproved, false, 'designer approved own FAQ');
      await call(admin, 'PATCH', `/admin/portfolio/${item._id}/faqs/0/approve`);
      const edit = f => call(designer, 'PUT', `/designer/portfolio/${item._id}`, { category: 'Kitchen', faqs: f });
      [item] = await edit(faqs);
      assert.strictEqual(item.faqs[0].isApproved, true, 'unchanged FAQ lost its approval');
      [item] = await edit([{ ...faqs[0], answer: 'Changed' }]);
      assert.strictEqual(item.faqs[0].isApproved, false, 'edited FAQ stayed approved');
    });

    await t.test('profile photo is stored as a URL and the directory stays light', async () => {
      const { cloudinary } = require('../config/cloudinary');
      cloudinary.uploader.upload = async () => ({ secure_url: 'https://res.cloudinary.com/x/image/upload/a.jpg' });
      process.env.CLOUDINARY_CLOUD_NAME = 'x';
      const saved = await call(designer, 'PUT', '/designer/profile', { avatar: 'data:image/png;base64,AAAA' });
      assert.strictEqual(saved.profileImage, 'https://res.cloudinary.com/x/image/upload/a.jpg');
      await call(designer, 'POST', '/designer/portfolio', { title: 'Two', category: 'Kitchen', services: 'Modular', galleryUrls: ['/a.jpg', '/b.jpg'] });
      const card = (await call(admin, 'GET', '/public/designers')).find(d => d._id === designer.id);
      assert.strictEqual(card.portfolio.flatMap(p => p.galleryUrls).length, 0);
      assert.ok(card.portfolio.some(p => p.services === 'Modular'));
    });

    await t.test('profile opens by name and by old id link, with its posts', async () => {
      const byId = await call(admin, 'GET', `/public/designers/${designer.id}`);
      assert.strictEqual(byId.slug, 'designer');
      const byName = await call(admin, 'GET', '/public/designers/designer');
      assert.strictEqual(byName._id, designer.id);
      assert.ok(byName.portfolio.length > 0);
      const second = await make('designer', { email: 'b@t.in', myReferralCode: 'b' });
      assert.strictEqual((await call(admin, 'GET', `/public/designers/${second.id}`)).slug, 'designer-2');
      await call(admin, 'GET', '/public/designers/nobody', undefined, 404);
    });
  } finally {
    server.close();
    await mongoose.disconnect();
  }
});
