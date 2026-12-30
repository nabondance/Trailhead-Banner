# Contributing to Trailhead-Banner

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## We Develop with GitHub

We use GitHub to host code, track issues, and feature requests, as well as accept pull requests.

## We Use [GitHub Flow](https://guides.github.com/introduction/flow/index.html)

Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1. Fork the repository and create your branch from `main`.
2. If you've changed commands, update the documentation.
3. Check that the production build passes (`pnpm build`). `bash scripts/agent/verify.sh` also generates a test banner.
4. Make sure your code is formatted (`pnpm format:prettier` and `pnpm format:stylelint`).
5. Issue that pull request!

## Report Bugs Using GitHub Issues

We use GitHub issues to track public bugs. Report a bug by [opening a new issue](https://github.com/nabondance/Trailhead-Banner/issues/new); it's that easy!

## Write Bug Reports with Detail, Background, and Sample Code

**Great Bug Reports** tend to have:

- A quick summary and/or background
- Steps to reproduce
  - Be specific!
  - Give sample code if you can
- What you expected would happen
- What actually happens
- Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

People _love_ thorough bug reports. I'm not even kidding.

## Use a Consistent Coding Style

- We use [Prettier](https://prettier.io/) to maintain code style consistency. Please make sure your code is formatted accordingly.
- Fix formatting with `pnpm format:all:fix`. A pre-commit hook formats the staged files.

## Use [conventional commits](https://www.conventionalcommits.org/en/v1.0.0/)

```text
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

Common type:
`feat, fix, docs, ci, style, refactor, perf, test, build, chore, revert`

Common scope: `core, deps, ui, config, release, util, auth`

## License

By contributing, you agree that your contributions will be licensed under the BSD 3-Clause License (see `LICENSE`).

## Develop

### Init

First, clone the repository:

```bash
git clone https://github.com/yourusername/Trailhead-Banner.git
cd Trailhead-Banner
```

Then, install dependencies

```bash
pnpm install
```

Then, run the development server:

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Environment variables

None is required: without them the app still generates banners, with no cache, no rate limit, no counters and no accounts. Put the ones you need in `.env.local` (never committed).

| Variable                                                    | Used for                                                                                                                       | Without it                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `thb_KV_REST_API_URL`, `thb_KV_REST_API_TOKEN`              | Upstash Redis: Trailhead cache, rate limits, verification codes                                                                | No cache, no rate limit, profiles can't be verified                                         |
| `BLOB_READ_WRITE_TOKEN`                                     | Vercel Blob: cache of logos and custom URL backgrounds, latest banner and kept backgrounds of accounts                         | Images are downloaded for each banner, with cache errors in the log; accounts keep no image |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase: sign-in, announcements, generation counters                                                                          | No sign-in, no announcement, no counter                                                     |
| `SUPABASE_SERVICE_ROLE_KEY`                                 | Server-only analytics and account writes, together with `NEXT_PUBLIC_SUPABASE_URL`. Never prefix it with `NEXT_PUBLIC_`        | No analytics, and most account features are off                                             |
| `GITHUB_TOKEN`                                              | Releases page, footer star count, star and sponsor checks of accounts (sponsors: classic token of nabondance with `read:user`) | Anonymous GitHub API calls, no sponsor check                                                |
| `DEV_ALLOWED_ORIGINS`                                       | Dev server only: extra hosts allowed to reach it, comma-separated                                                              | Only localhost                                                                              |
| `THB_URL`                                                   | `scripts/agent/gallery-refresh.sh`: the server to render from                                                                  | This worktree's dev server                                                                  |

`VERCEL_ENV` and `NEXT_PUBLIC_VERCEL_ENV` are set by Vercel; locally the environment is `development`.

### Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

### Design

Colors, typography, layout and components are described in [DESIGN.md](DESIGN.md).
