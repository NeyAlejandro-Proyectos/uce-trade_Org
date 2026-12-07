# S3 Static Hosting — UCE Trade (UT-101)

## Environments and Buckets (us-east-1)
- **QA:** `uce-trade-frontend-qa-7717`
- **Production:** `uce-trade-frontend-prod-7717`

## Static Website Hosting & SPA Fallback
- Static website hosting enabled on both buckets with `index.html` configured as both **Index document** and **Error document** so client-side SPA routes resolve cleanly without `404` on direct reloads.
- Bucket policy configured for public read (`s3:GetObject`) on bucket objects (`arn:aws:s3:::<bucket-name>/*`).

## Build Artifact Rule
- Build output is generated from `frontend/web-app/shell/dist` (`npm run build -w @uce-trade/shell`).
- Only compiled artifacts (`index.html` and `assets/`) from `frontend/web-app/shell/dist` are uploaded to S3. Source code (`src/`), `node_modules/`, and `.env` files are never uploaded.

## CloudFront & Lab IAM Restrictions
- In the AWS Academy / `voclabs` environment (`voclabs/user5622235=y5`), attempting to provision CloudFront distributions / Origin Access Control was blocked by IAM permissions (`cloudfront:CreateOriginAccessControl` and `cloudfront:CreateDistribution`).
- As a result, static hosting was verified directly via the S3 static website endpoints (`http://`), while HTTPS via CloudFront remains pending/restricted by lab IAM policy.
