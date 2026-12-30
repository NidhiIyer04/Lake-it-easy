# Security

Please report a problem privately through **Security → Report a vulnerability** on this repository, not in a public issue.

The app has no server, accounts or API keys. What is worth protecting is the data in a person's own browser, so the parts that matter most are:

- `clean()` in `src/app/01-storage.js`, which checks a backup before any of it is used
- `esc()` in `src/app/00-helpers.js`, which every piece of typed text goes through before it reaches the page
- the Content-Security-Policy in `scripts/build.mjs`, which stops any script that isn't ours

If a key is ever committed by mistake, revoke it first, then remove it. Deleting the commit is not enough.
