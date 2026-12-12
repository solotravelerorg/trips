# trips.solotraveler.org

Jekyll static site for **Solo Traveler Trips** (`trips.solotraveler.org`), matching the visual identity of `www.solotraveler.org`.

## Local Development

```bash
bundle install
bundle exec jekyll serve
```

## Architecture & Features

- **Dedicated Trip Detail Pages (`trips/<id>/index.html`):** Each itinerary has its own indexable permalink with `TouristTrip` + `Offer` JSON-LD structured data, full highlights, room inclusions, and daily solo rate breakdown.
- **URL-Synced Directory Filters:** Filter by supplement tier, region, departure month, travel style, operator, max total solo cost, or saved shortlist (`?saved=1`), with one-click shareable filter links.
- **Persistent Shortlist (`localStorage`):** Star/save trips directly on cards and filter to saved itineraries from any page.
- **Open JSON Feed (`/api/v1/trips.json`):** Static JSON endpoint compiled from `_data/trips.json`.
- **Retina Emblem Assets (`assets/images/logo.png` & `favicon.png`):** 4x supersampled anti-aliased circular Solo Traveler logo.
