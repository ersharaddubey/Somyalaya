# Operations

## Verify a deployment
- `GET /api/health` returns `dbConnected: true`.
- Find which client project serves somyalaya.com (Vercel/Render domain settings) before removing any other.
- Run Lighthouse (Chrome DevTools) on `/`, `/designers` and `/decor-store` and record LCP, CLS and INP.
- Check response headers for `content-encoding` and `cache-control`.

## Roll back
- Vercel: Deployments, pick the last good one, Promote to Production.
- Render: Deploys, Rollback.
- Code: `git revert -m 1 <merge commit>`. Tags named `stable-*` mark known points.

## Backup and restore
- The `Database backup` workflow runs daily and keeps 30 days.
- Decrypt: `gpg -d backup.tar.gz.gpg | tar -xz`, then `npm run restore -- backups/<time>` (dry run), add `--apply` to restore.

## Staging
Create a separate Atlas database, Cloudinary folder and Vercel/Render environment. Never point staging at production data.

## Manual dashboard settings
- Atlas: a database user with access to this database only, strong password, and a reviewed IP access list.
- Cloudinary: enable automatic backup so deleted images can be recovered.
