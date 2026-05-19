# GitHub Actions Vercel Deploy

QBR Flow can deploy from GitHub Actions without using Vercel's native GitHub App connection. This is useful while the GitHub repository is owned by the `C1ientProof` personal account and the Vercel project lives under the `thmsbnsn` Vercel account.

Vercel's native Git integration requires the Vercel-connected GitHub identity to be the owner when the repository belongs to a personal GitHub account. A collaborator invite is not enough for Vercel to import or connect that personal-account repository.

Required GitHub Actions secrets:

| Secret | Purpose |
| --- | --- |
| `VERCEL_TOKEN` | Vercel token used by the CLI in CI. Create a long-lived token in the Vercel dashboard. |
| `VERCEL_ORG_ID` | Vercel team/account ID for the QBR Flow project. |
| `VERCEL_PROJECT_ID` | Vercel project ID for QBR Flow. |

The workflow lives at `.github/workflows/vercel-production.yml`. It runs on pushes to `main` and can also be started manually from the GitHub Actions tab.

The deploy job runs `npm ci`, lint, typecheck, tests, `vercel pull`, `vercel build --prod`, and `vercel deploy --prebuilt --prod`.
