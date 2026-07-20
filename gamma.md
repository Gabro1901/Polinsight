# Polymarket Gamma API

The **Gamma API** is Polymarket’s public, read-only REST API used for market discovery, metadata, and event information. It indexes on-chain market data and provides enriched information such as categorization, volume statistics, and resolution details.

**Base URL**: `https://gamma-api.polymarket.com`
**Authentication**: None required. It is completely public.

---

## 1. Markets

Retrieve lists of markets with filtering and pagination. Markets are the individual questions that users can trade on.

- **Endpoint**: `GET /markets`
- **Query Parameters**:
  - `limit` (number): Limit the number of returned markets (default is usually 100).
  - `offset` (number): Number of markets to skip for pagination.
  - `active` (boolean): Filter for only active markets (`true`) or inactive/closed (`false`).
  - `closed` (boolean): Filter for closed markets.

**Example Request**:
```bash
curl "https://gamma-api.polymarket.com/markets?limit=10&active=true"
```

**Example Response Schema** (abbreviated):
```json
[
  {
    "id": "540817",
    "question": "New Rihanna Album before GTA VI?",
    "conditionId": "0x1fad...",
    "slug": "new-rhianna-album-before-gta-vi-926",
    "resolutionSource": "",
    "endDate": "2026-07-31T12:00:00Z",
    "liquidity": "11260.8528",
    "startDate": "2025-05-02T15:48:10.582Z",
    "image": "https://...",
    "description": "This market will resolve to \"Yes\" if...",
    "outcomes": "[\"Yes\", \"No\"]",
    "outcomePrices": "[\"0.505\", \"0.495\"]",
    "volume": "859948.54",
    "active": true,
    "closed": false,
    "enableOrderBook": true
  }
]
```

---

## 2. Events

Retrieve events. Events often group multiple related markets together.

- **Endpoint**: `GET /events`
- **Query Parameters**:
  - `limit` (number): Limit the number of returned events.
  - `offset` (number): Offset for pagination.
  - `slug` (string): Filter by event slug.
  - `id` (string): Filter by event ID.

**Example Request**:
```bash
curl "https://gamma-api.polymarket.com/events?limit=5"
```

**Example Response Schema**:
```json
[
  {
    "id": "2890",
    "ticker": "nba-will-the-mavericks-beat-the-grizzlies...",
    "slug": "nba-will-the-mavericks...",
    "title": "NBA: Will the Mavericks beat the Grizzlies...",
    "description": "In the upcoming NBA game...",
    "startDate": "2021-12-04T00:00:00Z",
    "endDate": "2021-12-04T00:00:00Z",
    "active": true,
    "closed": true,
    "volume": 1335.05,
    "markets": [
      {
         // Market objects belonging to this event
      }
    ],
    "tags": [
      {
        "id": "100215",
        "label": "All",
        "slug": "all"
      }
    ]
  }
]
```

---

## 3. Tags and Series

Tags and Series help categorize markets and events. 

- **Tags Endpoint**: `GET /tags`
- **Series Endpoint**: `GET /series`
- **Sports Endpoint**: `GET /sports`

These endpoints return lists of metadata tags used across the platform.

**Example Request**:
```bash
curl "https://gamma-api.polymarket.com/tags?limit=10"
```

**Example Response Schema**:
```json
[
  {
    "id": "101867",
    "label": "product marekt fit",
    "slug": "product-marekt-fit",
    "createdAt": "2025-02-18T16:58:25.464578Z",
    "updatedAt": "2026-04-17T17:23:11.67487Z"
  }
]
```

---

## 4. Search

The search endpoint allows for unified searching across markets, events, tags, and profiles.

- **Endpoint**: `GET /search`
- **Query Parameters**:
  - `query` (string): The search string.

---

### Rate Limiting and Best Practices
As a public, unauthenticated API, Gamma is subject to rate limiting to prevent abuse. It is highly recommended to cache responses when querying frequently and respect HTTP 429 (Too Many Requests) headers.
