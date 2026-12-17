# S3 Static Hosting — UCE Trade (UT-101)

## Environments, Buckets, and Endpoints (`us-east-1`)

- **QA:**
  - Bucket: `uce-trade-frontend-qa-9593`
  - Website endpoint: `http://uce-trade-frontend-qa-9593.s3-website-us-east-1.amazonaws.com`
  - Public Cloudflare HTTPS endpoint (via Nginx `api-gateway`): `https://app.ucetrade.me`
- **Production:**
  - Bucket: `uce-trade-frontend-prod-7717`
  - Website endpoint: `http://uce-trade-frontend-prod-7717.s3-website-us-east-1.amazonaws.com`

## Static Website Hosting & SPA Fallback

- Static website hosting is enabled on both buckets (`us-east-1`) with `index.html` set as both **Index document** and **Error document** so client-side SPA routes resolve cleanly on direct reloads (note: S3 website error-document fallback serves `index.html` with HTTP `404` on non-root paths unless rewritten by a CDN such as CloudFront).
- Bucket **Block Public Access** allows public bucket policies, and the bucket policy grants public read (`s3:GetObject`) on `arn:aws:s3:::<bucket-name>/*`.

## Build Artifact Rule

- Run `npm run build -w @uce-trade/shell` from the repository root to produce compiled static assets in `frontend/web-app/shell/dist`.
- Because S3 static website hosting has no backend reverse proxy, set `VITE_API_URL` at build time when targeting an external API Gateway / backend URL (used by `frontend/web-app/shell/src/api/authApi.ts`).
- Upload only compiled build artifacts (`index.html`, `assets/`, and static public files) from `frontend/web-app/shell/dist` to S3. Never upload `src/`, `node_modules/`, or `.env` files.

## CloudFront, Lab IAM Restrictions, and HTTP-Only Impact

- In the AWS Academy lab environment, provisioning CloudFront distributions and Origin Access Control is blocked by IAM policy (`cloudfront:CreateOriginAccessControl` and `cloudfront:CreateDistribution` denied).
- As a result, S3 hosting is verified directly over the S3 static website HTTP endpoints (`http://<bucket>.s3-website-us-east-1.amazonaws.com`), while HTTPS delivery via CloudFront + OAC remains blocked by lab IAM restrictions.
- **Impact of serving over HTTP only:**
  - **Secure Contexts & OIDC PKCE:** Browsers restrict `window.crypto.subtle` (required for OAuth2/OIDC Authorization Code + PKCE `S256` challenge generation) and PWA Service Worker registration to secure contexts (`https://` or `http://localhost`). Plain `http://` S3 website URLs cannot use `crypto.subtle` or Service Workers.
  - **CORS & Cookies:** Cross-origin calls from the S3 website origin to an HTTPS backend/Keycloak require explicit CORS allow-listing for `http://<bucket>.s3-website-us-east-1.amazonaws.com`, and `Secure`-flagged cookies will not be sent over plain HTTP. Use CloudFront + OAC (in an unrestricted AWS account) or the Cloudflare HTTPS edge (`app.<domain>` proxied by the Nginx api-gateway) for full HTTPS / PKCE / PWA compliance.

