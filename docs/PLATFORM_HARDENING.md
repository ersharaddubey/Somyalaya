# Platform hardening (December 2026)

## 1. Hosting and deployment audit (from the repository only; dashboards not checked)
- Client: React/Vite, `client/vercel.json` SPA rewrite. API: `server/vercel.json`; an onrender.com origin is also allowed in CORS. Confirm which API host is live.
- Vercel serverless cannot hold Socket.IO connections; chat needs an always-on host (e.g. Render).
- In-memory rate limits and replay nonces are per instance and reset on restart.
- Local disk is not persistent on Vercel/Render. Files already recorded as `/uploads/...` may be missing and need re-uploading.
- `server/uploads/` files are committed to git; review and remove once migrated.
- Required env: see `server/.env.example`. Client needs `VITE_API_URL` at build time.

## 2-3. Unsplash caching and permanent catalog
- Order: memory (10 min) → MongoDB query cache (24 h) → Unsplash. On Unsplash failure, catalog rows are served.
- `catalogimages` keeps metadata and hotlink URLs. Unsplash files are not copied, per their API guidelines.
- Admin API (no UI yet): `GET/POST /api/admin/images`, `PATCH /api/admin/images/:id` (`status: "hidden"` removes an image).
- Changes can take up to 1 h to show because of CDN caching.
- Open compliance items: visible photographer credit linking to Unsplash, and download-event tracking if users ever save/select a photo.

## 4. Indian image sourcing
1. `project` (priority 3): photos of your designers' completed projects, with written client consent.
2. `licensed` (priority 2): commissioned shoots or bought stock; record the licence in `license`.
3. `unsplash` (fallback): searches are already prefixed "Indian ...", which does not guarantee Indian interiors, so review and hide wrong ones.
Do not scrape Pinterest, Instagram or competitor sites.
Upload via `/api/upload/single`, then add with tags such as `living room`, `modular kitchen`, `pooja room`.

## 5-6. CDN and API caching
- New admin uploads go to Cloudinary when its env vars are set; delivery adds `f_auto,q_auto` and a width.
- Anonymous public GETs: `s-maxage` + `stale-while-revalidate`. Requests with a token are `no-store`.

## 7. Security
Fixed: unauthenticated contact leads, invoices, products, blueprints, materials, category content and discover admin APIs; open wallet reward endpoints; negative checkout amounts; product regex injection; rate limiting behind a proxy; replay check rejecting designer writes.

Still open:
- Wallet checkout trusts the client's `totalBill`; compute it server-side.
- Review designer invoice approve/reject for ownership checks.
- Tokens are in localStorage; consider httpOnly cookies.
- JSON body limit is 50 MB.
- Check existing data for tampering: contact leads, products, invoices, wallet transactions.
- `docs/security-features.md` overstates some protections.

## 8. Backup and rollback
Before deploying (needs `MONGODB_URI`):

    cd server && npm run backup
    npm run restore -- backups/<timestamp>          # dry run
    npm run restore -- backups/<timestamp> --apply  # replaces collections

Backups contain customer data: keep them off git and in a private place. Stop writes while backing up or restoring. Images in Cloudinary are not included.

Code rollback: redeploy the previous deployment in the host dashboard, or `git revert -m 1 <merge-commit>` and push. New collections (`catalogimages`, `imagequerycaches`) can stay.
