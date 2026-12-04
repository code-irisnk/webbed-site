# Contributing

Thank you for wanting to help with my personal website. Weird choice but okay!

All Contributors MUST work under the [Unslop Guidelines](https://github.com/code-irisnk/unslop). Read them first. They are short. TL;DR: a Human must understand every change, and a Machine (any "AI", LLM, or coding agent) works under that Human's direction. Machines are welcome. Unsupervised Machines are not.

## Before you start

- Open an issue or discussion before any change that is not trivial. Agree on the design first, then write the code.
- Typo fixes, broken links, and small bug fixes do not need an issue.
- Security problems do not go in issues. Follow [SECURITY.md](SECURITY.md).

## Human-first paths

Machines MUST NOT change these paths. A Human writes and chooses what is in them.

- `src/app/pages/` - all page copy and blog posts
- `src/app/assets/blog/` - blog images
- `src/app/assets/88x31/` and `src/app/assets/88x31.json` - the 88x31 buttons
- `src/app/assets/index/` - profile pictures and public keys
- `src/app/assets/icons/`, `src/app/assets/favicon/`, `src/app/assets/fonts/`
- `src/app/services/discography.ts` - the music data
- `README.md`, `SECURITY.md`, `src/app/assets/humans.txt`

A Machine MUST NOT generate media for this project: no art, images, video, or audio. Text and code only.

Everything else (components, services, build scripts, tests, configuration) is open to Machine help under the Unslop rules.

## Using a Machine

If a Machine helped with your change:

1. Be able to explain every line in review, without the Machine's help.
2. Supervise it for the whole session.
3. Add a co-author trailer to every commit it touched:
   ```diff
   Signed-off-by: <Iris Nkrichronos> <irisnk@elrant.team>
   + Co-Authored-By: <Claude Sonnet 5.5> <noreply@anthropic.com>
   ```
4. Do not let it add `Signed-off-by`. Only you can certify your work.
5. Say which Machine you used and how much of the work it did, in the commit and in the pull request.
6. Open the pull request yourself. Read and cut any text the Machine wrote for it.

A maintainer can close or revert a change if you cannot explain it, or if you did not disclose Machine use. You can send it again when you can explain it.

## Setup

You need Node 26 or newer (`.nvmrc` should load the latest one) and pnpm. The exact pnpm version is in `package.json`, defined by corepack.

```sh
pnpm install
pnpm run dev
```

The dev server runs at `http://localhost:4200`.

## Checks

Run these before you open a pull request.

```sh
pnpm test      # jest
pnpm format    # eslint and prettier
pnpm build     # full production build
```

`pnpm build` also makes the sitemap, the feed, and the Markdown copies of the pages. If it fails, the site does not deploy.

Style rules are in `.editorconfig` and `.prettierrc`: two spaces, single quotes, 120 columns, LF line endings. Do not argue with the formatter. Run it.

## Pull requests

- One change per pull request.
- Write a short description: what changed and why. Link the issue if there is one.
- Add or update tests when you change behavior (`*.spec.ts` files).
- Keep dependency changes separate. Dependabot already opens weekly updates.
- Do not commit generated files. The "last updated" lines on blog posts and the commit SHA in the `src/environments/` files are written at deploy time and stay out of git.

## License

This project uses the Mozilla Public License 2.0 (see [LICENSE.md](LICENSE.md)). When you contribute, you agree that your 
work is licensed under it.
