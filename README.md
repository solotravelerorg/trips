# trips.solotraveler.org

Jekyll static site for the **Solo Traveler Trips Directory** — a curated, filterable index of zero-single-supplement and low-single-supplement (≤15%) tours, river cruises, and active adventures.

## Local Development

```bash
bundle install
bundle exec jekyll serve
```

## Architecture

- **`_data/trips.json`**: Canonical dataset of verified trips. Adding an entry here automatically renders a card on `/` and updates `/api/v1/trips.json`.
- **`_data/operators.json`**: Solo supplement policies for featured tour and cruise operators.
- **`api/v1/trips.json`**: Liquid-generated static JSON endpoint ready for consumption by `api.solotraveler.org` or `tools.solotraveler.org`.
- **`CNAME`**: Configured for `trips.solotraveler.org` on GitHub Pages.
