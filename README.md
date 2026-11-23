# Gokul Raja — preserved legacy portfolio

This repository owns **https://gokul-portfolio-227.web.app/**. It preserves the existing Bootstrap portfolio and is independent from the redesigned `My_Portfolio` site at `gokul-raja.com`.

## Source of the deployed site

`public/` is a public-file snapshot of the existing Firebase site captured on 23 November 2026. The Mac source folder `/Users/gokulr/Gokul/Gokul_Portfolio` identified the files to inspect; their bytes were then fetched from the live site so its current content, images, CSS, JavaScript and form markup remain unchanged. Additional live-only referenced files are included when available.

`docs/live-snapshot-manifest.json` records paths, SHA-256 hashes, response status and provenance. The previous root HTML/assets remain in Git as historical source but are **not** published. Only `public/` is deployed. Debug logs, PHP source, private configuration, source maps and unrelated files are excluded.

## Automatic deployment

Pushes to `main` run validation and then deploy only Firebase Hosting site `gokul-portfolio-227` in project `gokul-portfolio-227`. Pull requests run validation without deployment. The workflow can also be run manually on `main`.

The pipeline uses:

- Node.js 24 and Firebase CLI **15.37.0**, pinned in `package-lock.json`.
- Commit-pinned GitHub Actions for checkout, Node setup and Google authentication.
- GitHub OIDC / Workload Identity Federation with the dedicated `portfolio-legacy` service account. No long-lived Firebase service-account key is read.
- A deployment job that runs only after validation passes and only on `main`.
- An explicit Hosting-only configuration with the old site ID and no modern-site redirects or rewrites.
- Post-deployment HTTP checks that compare the published core files against the committed `public/` bytes.

Cloud trust and service-account permissions must be configured before the first successful automated deployment. The provider is `projects/1071620158797/locations/global/workloadIdentityPools/portfolio-github/providers/github`, and the service account is `portfolio-legacy@gokul-portfolio-227.iam.gserviceaccount.com`.

## Make a change

Edit the appropriate file inside `public/`, open a pull request or push to `main`, and allow the workflow to validate and deploy it. Editing a historical root HTML file does not change the deployed website. The manifest is historical capture evidence, not an immutable-content restriction; deliberate future edits to the public site are supported.

```sh
npm ci --ignore-scripts
npm run validate
npm run verify:live
```

`verify:live` compares the seven current core files in `public/` with production. It passes after the intended source has been deployed; it will correctly fail before deployment when deliberate local edits differ from production.

## Preservation boundaries

The live site contains template/comment-only references and some genuinely unavailable local links or images. `docs/preserved-link-limitations.json` records these rather than silently redesigning or repairing the old site. Validation prevents new missing references outside that baseline. No contact-form submission is performed: the existing external FormSubmit integration is preserved without testing its mail delivery.

The old obfuscated `SysDiag` workflow was replaced locally with a readable, limited validation/deployment workflow. The existing `FIREBASE_SERVICE_ACCOUNT_GOKUL_PORTFOLIO_227` GitHub secret is not used by the new pipeline. Replacing a workflow does not investigate or remediate any past credential exposure.

## Tooling audit

The public website has no new runtime dependencies. The pinned Firebase CLI is a development/deployment dependency. At preparation time, npm reported 14 moderate transitive findings in that CLI dependency tree; no forced or unreviewed dependency upgrades were applied. The workflow uses supported Node 24 rather than the local host's Node 26, which is outside one emulator dependency's declared engine range.
