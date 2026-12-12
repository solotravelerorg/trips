# trips.solotraveler.org

Jekyll static site for **Solo Traveler Trips** (`trips.solotraveler.org`), styled to match the visual identity and layout of `www.solotraveler.org`.

## Local Development

```bash
bundle install
bundle exec jekyll serve
```

## Key Files

- `assets/images/logo.png` & `assets/images/favicon.png`: Official circular Solo Traveler emblem with transparent alpha channel.
- `_data/trips.json`: Canonical dataset of verified 0% and ≤15% single-supplement trips.
- `_data/operators.json`: Operator single-supplement policies.
- `api/v1/trips.json`: Static JSON feed compiled by Jekyll at build time.
- `CNAME`: Configured for `trips.solotraveler.org`.
