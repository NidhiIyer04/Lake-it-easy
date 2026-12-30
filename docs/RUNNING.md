# Running it

## Going live the first time

1. On GitHub: **Settings → Pages → Source → GitHub Actions**.
2. Push to `main`. The Deploy workflow runs every check, publishes the site, then tries the live copy.

GitHub Pages and Actions are free for public repositories, so there is no bill to cap.

## A bad deploy

**Actions → Deploy → Run workflow**, and enter the last good commit. It goes out without waiting for the checks. `version.json` on the live site says which commit is up. Then fix or revert the change on `main`, because the next push deploys `main` again.

Rolling back never touches anyone's days, which are in their browsers. If you change how records are stored, make the new code read the old shape too, so an older version still works.

## A custom domain

1. Buy the domain and put it in `site.config.json` under `domain`.
2. In your DNS, add a `CNAME` record from `www` (or your subdomain) to `nidhiiyer04.github.io`.
3. Enter the domain in **Settings → Pages**, wait for the check, then tick **Enforce HTTPS**. GitHub issues and renews the certificate.
4. The app sends no email. Say so in DNS, so nobody can fake mail from your domain:

   | Type | Name           | Value                 |
   | ---- | -------------- | --------------------- |
   | TXT  | `@`            | `v=spf1 -all`         |
   | TXT  | `_dmarc`       | `v=DMARC1; p=reject;` |
   | TXT  | `*._domainkey` | `v=DKIM1; p=`         |

**Before switching:** browsers keep data per address. People using the old address need to save a backup file and bring it in at the new one.

## Watching it

- **Health** checks the live pages, their speed and the certificate every six hours, and opens an issue if something is wrong. GitHub emails you about new issues.
- **Lighthouse** runs on every change, with limits in `.github/lighthouse.json`. File size limits are in `scripts/check-site.mjs`.
- **Visits** are not counted. To turn that on, make a free [GoatCounter](https://www.goatcounter.com) site and put its code in `site.config.json`. The privacy page changes with it.

## Search engines

`robots.txt` only counts at the root of a domain, so on `github.io/lantern-lake/` it is ignored until there is a custom domain. Add the sitemap by hand in Google Search Console instead.
