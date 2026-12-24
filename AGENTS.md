# Agent and Developer Guidelines

## Local Setup

Install `pre-commit` hooks once per checkout so formatting, syntax, secret scanning (`gitleaks`), and ESLint run before commits:

```bash
pre-commit install
```

Install Node dependencies:

```bash
npm ci
```

## Required Checks (Must Match CI)

Run these commands locally before opening or updating a pull request (exact commands executed by `.github/workflows/ci.yml`):

```bash
npm run lint
npm test
```

## Notes

- All checks run in strict mode and must exit `0`.
- Keep `.editorconfig`, `.pre-commit-config.yaml`, and `eslint.config.js` aligned when adding new source or test directories.
