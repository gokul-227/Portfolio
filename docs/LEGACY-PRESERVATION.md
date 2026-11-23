# Legacy-site preservation and CI handoff

Prepared on 23 November 2026. Work is local on `portfolio/legacy-hosting-2026-11-23`, based on `e94307289a2b6b3845ef8fad05fb3d0ff97e1112`. No commit, push, deployment or GCP change was performed by this preparation task.

## Exact core baseline

| File                 | SHA-256                                                          |
| -------------------- | ---------------------------------------------------------------- |
| index.html           | 340152c8291636436967864889fd1066954445b88e1e7450e1cec025f4c23457 |
| about-cloud.html     | b6e96da940e8f56b5f1c92c8c3f1604e7b9cfece06635ac99d681a39869eb6be |
| resume-cloud.html    | c21144363be899174989fb755b8242f32822a2f8179c4d0e7af1318a277d3be6 |
| portfolio-cloud.html | 026d71927009253cdb9b106247189f6bb7ba3187080ab422d94c46821683fe8f |
| contact.html         | 5f2698237290aa1806b9b7fc92eca93b0d20e8bfa841902f8bd671783de05ab5 |

The initial seven-file comparison also includes `assets/css/main.css` and `assets/js/main.js` and passes byte-for-byte. The snapshot fetches live HTML instead of copying the inaccurate GitHub or Mac-folder homepage/contact variants.

## Isolation

- `Portfolio`: old public site, `gokul-portfolio-227.web.app`, `firebase.json` publishes only `public/`.
- `My_Portfolio`: separately maintained redesigned site and custom domain; none of its source or assets were copied here.
- Existing Mac source folder: read-only and untouched.
- Only Hosting is deployed by the proposed workflow; no databases, authentication settings, storage or unrelated Firebase resources are deployed.

## Validation

The validator checks the exact intended Hosting target, rejects unexpected public files and symlinks, checks current local HTML/CSS references against the documented pre-existing baseline, and refuses new missing links. The post-deployment checker compares the committed source bytes with actual HTTP responses, retrying briefly for edge propagation.

The website's original HTML, stylesheet and script behavior — including malformed template markup — is preserved rather than cleaned up. Some original links are inside HTML comments and do not affect rendered navigation. Existing external form delivery, source repository links and third-party scripts were not exercised as messages or external writes.

## Remaining deployment work for the owner agent

1. Finish dedicated WIF service-account trust and Hosting permissions.
2. Review this local source and workflow together with the modern deployment boundary.
3. Commit/push only when the owning agent is ready to trigger CI; the workflow now runs on main pushes.
4. Verify the first GitHub validation/deployment run, then compare all seven core HTTP hashes and inspect the live site.
5. Retain existing Hosting release metadata for rollback and report that the old appearance/content is unchanged.

A new workflow does not revoke an older service-account key or investigate historic CI execution. The unused legacy secret should not be interpreted as verified safe.
