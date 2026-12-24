# Maintain the GitHub profile

This folder is the content for the public `kasikoel/kasikoel` profile repository. GitHub renders the root `README.md` on `https://github.com/kasikoel`.

## Design system
Neutral monochrome style guide (light: `#FFFFFF` / `#F6F6F6` / `#202020` / `#555555` / `#D9D9D9`; dark: `#1C1C1C` / `#262626` / `#F5F5F5` / `#C8C8C8` / `#484848`; 4 px corners; 1 px borders; no shadows, gradients, or glows). Light sections use `<picture>` with `prefers-color-scheme: dark` variants.

## Automated activity refresh
`.github/workflows/refresh-activity.yml` runs `scripts/refresh-activity.mjs` daily at 06:15 UTC (and on manual `workflow_dispatch`) to keep `assets/github-activity.svg` current with public GitHub contributions, streaks, and owned public repo count.

## Regenerate all SVG assets
```sh
node scripts/generate-assets.mjs <path-to-live-github-json>
```

Keep copy aligned with verified repository evidence, academic records, and approved disclosures. The template credit is retained in `README.md`.
