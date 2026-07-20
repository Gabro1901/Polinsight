# Polinsight

**Polinsight** is a real-time quantitative engine and interactive dashboard designed to identify mispricings, mathematical edges, and arbitrage opportunities across **Polymarket** prediction markets.

By fetching live market data via the Gamma API and processing thousands of active markets in parallel, Polinsight applies four custom quantitative analytical engines—empirically stress-tested on real historical CLOB data—to generate actionable Alpha Edge Scores.

---

## 🔑 Key Features

- **Live Multi-Engine Analysis:** Calculates a composite Alpha Edge Score (-100 to +100) for every active market.
- **Empirically Proven Strategies:** Engine parameters are adapted based on stress tests on closed Polymarket historical data (`1d` fidelity).
- **High-Performance Pagination:** Seamlessly parses 5,000+ active markets in concurrent API chunks while slicing DOM rendering to 50 items/page for 60fps performance.
- **Interactive Insights Modal:** Deep-dive modal explaining the exact mathematical motivation behind every signal.
- **Auto-Refresh & Controls:** Configurable auto-refresh timers (10s to 5m) or manual fetch, with global sorting and filtering.
- **Dark Mode Support:** Clean, modern interface supporting both Light and persistent Dark Mode themes.

---

## 🧮 The 4 Quantitative Alpha Engines

### 1. Calibration Engine (Favorite-Longshot Bias)
- **Theory:** In prediction markets, traders systematically overpay for low-probability longshots ($P < 0.15$) and underpay for high-probability favorites ($P > 0.85$).
- **Implementation:** Applies an empirical calibration curve to implied market probabilities to estimate the *True Probability*, calculating the raw mathematical edge.

### 2. Volume-Price Divergence Engine (Smart Money Accumulation)
- **Theory:** Significant volume spikes accompanied by little to no price movement indicate institutional/informed accumulation prior to public market reaction.
- **Implementation:** Compares 24-hour volume against 7-day and 30-day baselines. Filters out illiquid micro-markets ($< \$5,000$ 24h volume) to prevent false positives, generating a score when volume anomalies outpace price reaction.

### 3. Momentum & Mean Reversion Engine (Contrarian Fading)
- **Theory:** Massive 24-hour price moves ($> 20\%$) in prediction markets are overwhelmingly driven by panic or retail overreaction.
- **Implementation:** Triggers contrarian signals (`OVEREXTENDED_SELL` and `OVEREXTENDED_BUY`), fading crowd sentiment to capture mean-reversion profits.

### 4. Event Consistency Engine (Probability Arbitrage)
- **Theory:** In mutually exclusive events (e.g., *"Who will win the Election?"*), the sum of all outcome probabilities must equal exactly 1.00 ($100\%$).
- **Implementation:** Scans outcome sets per event. If $\sum P > 1.05$ or $\sum P < 0.95$, it flags an arbitrage opportunity. Includes common-sense heuristics ($\sum P > 1.25$) to separate true mutually exclusive events from bundled independent markets.

---

## 📊 Empirical Stress Test Results

We stress-tested these quantitative theories on hundreds of closed Polymarket events using `1d` fidelity price history from the CLOB API.

### 1. Favorite-Longshot Bias (FLB) Validation
*Tested on 175 valid closed markets:*
- **Longshots ($10\% - 20\%$ implied):** Implied average win rate was **14.5%**, but actual historical win rate was only **8.6%** *(Overpriced)*.
- **Favorites ($70\% - 80\%$ implied):** Implied average win rate was **74.6%**, but actual historical win rate was **88.9%** *(Underpriced)*.
- **Favorites ($80\% - 90\%$ implied):** Implied average win rate was **85.2%**, but actual historical win rate was **91.7%** *(Underpriced)*.

### 2. Momentum vs. Mean Reversion Validation
*Tested on 24-hour price moves of magnitude $> 20\%$:*
- **Upward Price Spikes ($> +20\%$):** **59.1%** of cases **Mean Reverted** (resolved NO).
- **Downward Price Drops ($< -20\%$):** **75.0%** of cases **Mean Reverted** (resolved YES).

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Vanilla CSS with custom CSS variables (Design System, Dark Mode)
- **Data Source:** Polymarket Gamma REST API & CLOB API
- **Execution:** TSX (Node.js runner for offline stress tests)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone https://github.com/Gabro1901/Polinsight.git
cd Polinsight

# Install dependencies
npm install
```

### Development
```bash
# Start local development server
npm run dev
```
Open `http://localhost:5173` in your browser.

### Running Stress Tests
```bash
# Run FLB Stress Test
npx tsx src/scripts/stressTestFLB.ts

# Run Momentum Stress Test
npx tsx src/scripts/stressTestMomentum.ts
```

---

## 📄 License
MIT License. Created for quantitative prediction market research.
