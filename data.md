# Polymarket Data API

The **Data API** is utilized for retrieving user-centric information and historical data. Unlike the Gamma API, which focuses on public market discovery and metadata, the Data API handles individual portfolios, positions, activity, and historical analysis.

**Note:** Depending on the exact data you are fetching, endpoints may be split between `data-api.polymarket.com` and the CLOB API (`clob.polymarket.com`).

---

## 1. User Positions and Activity

These endpoints are used to track a specific user's interaction with the Polymarket ecosystem, including the markets they are participating in and their current holdings.

- **Endpoint**: `GET /positions`
- **Purpose**: Retrieve the current positions (holdings) of a specific user.
- **Common Query Parameters**:
  - `user` (string): The wallet address of the user.
  - `market` or `conditionId` (string): Filter by a specific market.
  - `limit` & `offset`: For pagination.

**Example Use Case**:
A dashboard showing a user's current bets, their entry prices, and the current value of those positions.

---

## 2. Historical Data and Trades

For quantitative analysis, developers often need the history of trades, price movements over time, and settlements. 

- **Endpoint**: `GET /trades` (often served via CLOB or dedicated historical endpoints)
- **Purpose**: Retrieve historical trade executions for a specific market or user.
- **Common Query Parameters**:
  - `market` (string): The market ID.
  - `maker_address` / `taker_address` (string): Filter by the party executing the trade.
  - `start_time` / `end_time` (timestamp): Filter by date range.

---

## 3. On-chain vs. API Data (Best Practices)

While the Data API provides aggregated views of user data, many developers building robust analytics or historical backtesting models prefer to source this data directly from the blockchain (Polygon).

### Direct On-chain Sourcing
Because Polymarket operates on-chain (using the V2 CTF Exchange contracts), all trades, resolutions, and position creations are emitted as blockchain events. Tools like **Bitquery**, **The Graph**, or **Envio HyperSync** are frequently used to build comprehensive historical datasets that the standard Data API might paginate too heavily.

---

## Authentication Requirements

While public market data (such as Gamma API) is open and unauthenticated, accessing specific user data (especially if placing trades or accessing private CLOB data) requires authentication.

Polymarket typically uses a two-tier authentication system for sensitive data and trading:
1. **L1 Authentication (Wallet-based)**: Signing a message with an Ethereum/Polygon wallet to prove ownership.
2. **L2 Authentication (API Key/HMAC)**: Generating API credentials (Key, Secret, Passphrase) through the Polymarket interface and signing individual requests.

If you are just querying public historical data or public wallet positions, you generally do not need L2 authentication, though rate limits may apply.
