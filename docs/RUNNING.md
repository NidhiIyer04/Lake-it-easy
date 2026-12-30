# Running it

## Going live the first time

1. On GitHub: **Settings → Pages → Source → GitHub Actions**.
2. Push to `main`. The Deploy workflow runs every check, publishes the site, then tries the live copy.

## A bad deploy

**Actions → Deploy → Run workflow**, and enter the last good commit. It goes out without waiting for the checks. `version.json` on the live site says which commit is up. Then fix or revert the change on `main`, because the next push deploys `main` again.

Rolling back never touches anyone's days, which are in their browsers. If you change how records are stored, make the new code read the old shape too, so an older version still works.

## What it costs

Nothing, and nothing here can start charging. GitHub Pages, Actions and issues are free for public repositories, the address and its HTTPS certificate come with Pages, and the fonts are free to host. There is no server, database, email or paid API.

## Changing the name or address

The address is in `site.config.json`. Browsers keep saved data per address, so if the site ever moves, people need to save a backup file first and bring it in at the new one.

## Watching it

- **Health** checks the live pages, their speed and the certificate every six hours, and opens an issue if something is wrong. GitHub emails you about new issues.
- **Lighthouse** runs on every change, with limits in `.github/lighthouse.json`. File size limits are in `scripts/check-site.mjs`.
- **Visits** are not counted. To turn that on, make a free [GoatCounter](https://www.goatcounter.com) site and put its code in `site.config.json`. The privacy page changes with it.

## Search engines

`robots.txt` only counts at the root of a domain, so on `github.io/Lake-it-easy/` search engines ignore it. Add the sitemap by hand in Google Search Console instead, which is free.
