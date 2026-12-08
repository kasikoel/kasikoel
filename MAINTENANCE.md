# Maintain the GitHub profile

This folder is the replacement content for the existing public `kasikoel/kasikoel` profile repository. Review the README and the banner locally. After approval, update the existing repository with `README.md` and `assets/` together. GitHub renders the repository’s root README on the profile.

Edit the introduction, education, skills, and case-study descriptions directly in `README.md`. Use only evidence from your projects, repository history, academic records, or experience that you have approved for publication. The portfolio links target the future GitHub Pages site.

From the companion portfolio directory, run `node scripts/refresh-github.mjs --profile ../kasikoel` to refresh both the website snapshot and the profile activity card. This only reads public GitHub data and writes local files. The numbers cover the displayed window. The current streak treats a contribution-free final day as ongoing.

The original banner is in `assets/neural-banner.svg`. It uses SVG animation and includes stationary nodes and text. The technology marks are from [Simple Icons](https://simpleicons.org/) with trademarks belonging to their respective owners. The template credit is retained in the README.
