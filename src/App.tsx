import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import './App.css'
import { EdgeScoreAggregator } from './engines/edgeAggregator'
import { ConsistencyEngine } from './engines/consistency'
import type { MarketStats } from './engines/divergence'

const aggregator = new EdgeScoreAggregator()

// Modal Component following frontend-patterns focus management
function Modal({ isOpen, onClose, market }: { isOpen: boolean, onClose: () => void, market: any }) {
  const modalRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement
      modalRef.current?.focus()
    } else {
      previousFocusRef.current?.focus()
    }
  }, [isOpen])

  if (!isOpen || !market) return null

  const { calibration, divergence, momentum, consistency } = market.details

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        onKeyDown={e => e.key === 'Escape' && onClose()}
      >
        <div className="modal-header">
          <div>
            <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>Market Insights</div>
            <h2>{market.question}</h2>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Close modal">&times;</button>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px', background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', marginBottom: '32px' }}>
          <div>
            <div style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>Final Alpha Edge Score</div>
            <div style={{ fontSize: '42px', fontWeight: '800', lineHeight: 1, color: market.finalScore > 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
              {market.finalScore > 0 ? '+' : ''}{market.finalScore.toFixed(1)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '14px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>Recommendation</div>
            <div className={`badge ${market.finalScore > 50 ? 'badge-strong-buy-yes' : market.finalScore < -50 ? 'badge-strong-buy-no' : market.finalScore > 20 ? 'badge-lean-yes' : market.finalScore < -20 ? 'badge-lean-no' : 'badge-neutral'}`} style={{ fontSize: '14px', padding: '8px 16px' }}>
              {market.finalScore > 50 ? 'STRONG BUY YES' : market.finalScore < -50 ? 'STRONG BUY NO' : market.finalScore > 20 ? 'LEAN YES' : market.finalScore < -20 ? 'LEAN NO' : 'NEUTRAL'}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div className="engine-card">
            <div className="engine-header">
              <div className="engine-title">Calibration Edge</div>
              <div className={`engine-badge ${market.calibrationEdge > 0 ? 'positive' : 'neutral'}`}>{market.calibrationEdge > 0 ? '+' : ''}{market.calibrationEdge}%</div>
            </div>
            <p className="engine-desc">Measures the difference between the market's implied probability and theoretical true probability.</p>
            <div className="engine-stats">
              <div className="engine-stat">
                <span className="stat-label">Market Price</span>
                <span className="stat-value">{(market.price * 100).toFixed(1)}%</span>
              </div>
              <div className="engine-stat">
                <span className="stat-label">True Prob (Est)</span>
                <span className="stat-value">{(calibration.trueProb * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          <div className="engine-card">
            <div className="engine-header">
              <div className="engine-title">Volume Divergence</div>
              <div className={`engine-badge ${divergence.signal !== 'NONE' ? 'warning' : 'neutral'}`}>{divergence.signal.replace('_', ' ')}</div>
            </div>
            <p className="engine-desc">Detects if trading volume is surging without a corresponding price reaction.</p>
            <div className="engine-stats">
              <div className="engine-stat">
                <span className="stat-label">Volume Spike</span>
                <span className="stat-value">{divergence.volumeMultiplier}x avg</span>
              </div>
              <div className="engine-stat">
                <span className="stat-label">Price Reaction</span>
                <span className="stat-value">{divergence.priceReactionScore}/100</span>
              </div>
            </div>
          </div>

          <div className="engine-card">
            <div className="engine-header">
              <div className="engine-title">Momentum</div>
              <div className={`engine-badge ${momentum?.signal !== 'NONE' ? 'primary' : 'neutral'}`}>{momentum?.signal.replace(/_/g, ' ')}</div>
            </div>
            <p className="engine-desc">Analyzes price changes to find mean-reversion (overextended) or strong trends.</p>
            <div className="engine-stats">
              <div className="engine-stat">
                <span className="stat-label">24h Change</span>
                <span className="stat-value">{(momentum?.dayChange * 100).toFixed(1)}%</span>
              </div>
              <div className="engine-stat">
                <span className="stat-label">7d Change</span>
                <span className="stat-value">{(momentum?.weekChange * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>

          {consistency && consistency.signal !== 'NONE' && (
            <div className="engine-card">
              <div className="engine-header">
                <div className="engine-title">Event Consistency</div>
                <div className="engine-badge danger">{consistency.signal.replace(/_/g, ' ')}</div>
              </div>
              <p className="engine-desc">Scans all mutually exclusive markets in this event to find arbitrage or mispricings.</p>
              <div className="engine-stats">
                <div className="engine-stat">
                  <span className="stat-label">Sum of Yes Prices</span>
                  <span className="stat-value">{(consistency.sum * 100).toFixed(1)}%</span>
                </div>
                <div className="engine-stat">
                  <span className="stat-label">Arbitrage Score</span>
                  <span className="stat-value">{consistency.score}/100</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return [isDark, () => setIsDark(!isDark)] as const;
}

function App() {
  const [markets, setMarkets] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null)
  
  // New State for UI Enhancements
  const [refreshIntervalMs, setRefreshIntervalMs] = useState<number>(0) // 0 means disabled
  const [sortOption, setSortOption] = useState<string>('edgeDesc')
  const [filterSignal, setFilterSignal] = useState<string>('ALL')
  const [selectedMarket, setSelectedMarket] = useState<any | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [isDark, toggleDark] = useDarkMode()

  const fetchMarkets = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let offset = 0;
      const limit = 100;
      let allEvents: any[] = [];
      let hasMore = true;

      // Fetch ALL active markets in chunks
      while (hasMore) {
        // Fetch 5 pages concurrently to speed up
        const fetchPromises = [];
        for (let i = 0; i < 5; i++) {
          fetchPromises.push(
            fetch(`https://gamma-api.polymarket.com/events?active=true&closed=false&limit=${limit}&offset=${offset + (i * limit)}`)
              .then(res => {
                if (res.status === 429) {
                   console.warn("Rate limit hit, pausing...");
                   return null; 
                }
                if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
                return res.json();
              })
              .catch(e => {
                console.error("Fetch chunk failed", e);
                return null;
              })
          );
        }
        
        const results = await Promise.all(fetchPromises);
        let chunkEvents = [];
        for (const res of results) {
          if (res && Array.isArray(res)) {
            chunkEvents.push(...res);
          }
        }
        
        if (chunkEvents.length === 0) {
          hasMore = false;
        } else {
          allEvents.push(...chunkEvents);
          offset += (limit * 5);
          
          // Safety cap to prevent infinite loop / browser crash (e.g. 5000 events max)
          if (allEvents.length >= 5000) hasMore = false;
        }
      }

      const events = allEvents;
      const consistencyEngine = new ConsistencyEngine()
      const processedMarkets: any[] = []

      events.forEach((event: any) => {
        if (!event.markets || !Array.isArray(event.markets)) return;
        
        // 1. Calculate event consistency
        const eventMarketsForConsistency = event.markets.map((m: any) => {
          let p = 0.5;
          try {
            if (m.outcomePrices) {
              const parsed = JSON.parse(m.outcomePrices);
              if (Array.isArray(parsed) && parsed.length > 0) p = parseFloat(parsed[0]);
            }
          } catch(e) {}
          return { price: p, question: m.question || '' }
        });
        
        const eventConsistency = consistencyEngine.analyzeConsistency(eventMarketsForConsistency);

        event.markets.forEach((market: any) => {
          if (!market.active || market.closed) return;
          
          let prices: number[] = [0.5, 0.5];
          try {
            if (market.outcomePrices) {
              const parsed = JSON.parse(market.outcomePrices);
              if (Array.isArray(parsed) && parsed.length > 0) {
                prices = parsed.map((p: string) => parseFloat(p));
              }
            }
          } catch (e) { }

          const price = prices[0] || 0.5;

          const stats = {
            id: market.id,
            question: market.question || event.title,
            volume24hr: market.volume24hr || 0,
            volume1wk: market.volume1wk || 0,
            volume1mo: market.volume1mo || 0,
            oneDayPriceChange: market.oneDayPriceChange || 0,
            oneWeekPriceChange: market.oneWeekPriceChange || 0,
            spread: market.spread || 0.01,
            endDate: market.endDate || event.endDate
          } as MarketStats

          const edgeData = aggregator.calculateEdge(price, stats, eventConsistency)

          processedMarkets.push({
            id: market.id,
            question: stats.question,
            price,
            volume: stats.volume24hr,
            ...edgeData
          })
        })
      })

      setMarkets(processedMarkets)
      setLastRefreshed(new Date())
    } catch (err: any) {
      console.error(err)
      setError(err.message || 'Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMarkets()
  }, [fetchMarkets])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (refreshIntervalMs > 0) {
      interval = setInterval(fetchMarkets, refreshIntervalMs)
    }
    return () => clearInterval(interval)
  }, [refreshIntervalMs, fetchMarkets])

  // Apply sorting and filtering
  const displayedMarkets = useMemo(() => {
    let result = [...markets]

    // 1. Filter
    if (filterSignal !== 'ALL') {
      result = result.filter(m => m.recommendation === filterSignal)
    }

    // 2. Sort
    result.sort((a, b) => {
      if (sortOption === 'edgeDesc') return Math.abs(b.finalScore) - Math.abs(a.finalScore)
      if (sortOption === 'edgeAsc') return Math.abs(a.finalScore) - Math.abs(b.finalScore)
      if (sortOption === 'volDesc') return b.volume - a.volume
      if (sortOption === 'priceDesc') return b.price - a.price
      return 0
    })

    return result
  }, [markets, sortOption, filterSignal])

  const PAGE_SIZE = 50;
  const totalPages = Math.ceil(displayedMarkets.length / PAGE_SIZE);
  
  const MoonIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>
  )

  const SunIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="5"></circle>
      <line x1="12" y1="1" x2="12" y2="3"></line>
      <line x1="12" y1="21" x2="12" y2="23"></line>
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
      <line x1="1" y1="12" x2="3" y2="12"></line>
      <line x1="21" y1="12" x2="23" y2="12"></line>
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
    </svg>
  )

  const formatCurrency = (val: number) => `$${val.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;

  const paginatedMarkets = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    return displayedMarkets.slice(startIndex, startIndex + PAGE_SIZE);
  }, [displayedMarkets, currentPage]);

  const getBadgeClass = (recommendation: string) => {
    switch (recommendation) {
      case 'STRONG BUY YES': return 'badge-strong-buy-yes'
      case 'STRONG BUY NO': return 'badge-strong-buy-no'
      case 'LEAN YES': return 'badge-lean-yes'
      case 'LEAN NO': return 'badge-lean-no'
      default: return 'badge-neutral'
    }
  }

  return (
    <div className="dashboard-container">
      <header className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Polinsight</h1>
          <div className="details-row" style={{ marginTop: '4px' }}>
            {lastRefreshed ? `Last updated: ${lastRefreshed.toLocaleTimeString()}` : 'Initializing...'}
          </div>
        </div>
        <div className="controls" style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button onClick={toggleDark} className="btn-icon" aria-label="Toggle Dark Mode">
            {isDark ? <SunIcon /> : <MoonIcon />}
          </button>
          <select 
            className="filter-select"
            value={refreshIntervalMs} 
            onChange={e => setRefreshIntervalMs(Number(e.target.value))}
          >
            <option value={0}>Auto-refresh: Off</option>
            <option value={10000}>Auto-refresh: 10s</option>
            <option value={30000}>Auto-refresh: 30s</option>
            <option value={60000}>Auto-refresh: 1m</option>
            <option value={300000}>Auto-refresh: 5m</option>
          </select>
          <button className="btn btn-primary" onClick={fetchMarkets} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh Data'}
          </button>
        </div>
      </header>

      {error && (
        <div style={{ padding: '16px', background: '#ffebee', color: '#c2185b', borderRadius: '6px', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="controls-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--color-surface)', padding: '16px 24px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', marginBottom: '32px' }}>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span className="stat-label">Sort by</span>
            <select className="filter-select" value={sortOption} onChange={e => { setSortOption(e.target.value); setCurrentPage(1); }}>
              <option value="edgeDesc">Edge Score (High to Low)</option>
              <option value="edgeAsc">Edge Score (Low to High)</option>
              <option value="volDesc">24h Volume</option>
              <option value="priceDesc">Price (High to Low)</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span className="stat-label">Filter</span>
            <select className="filter-select" value={filterSignal} onChange={e => { setFilterSignal(e.target.value); setCurrentPage(1); }}>
              <option value="ALL">All Signals</option>
              <option value="STRONG BUY YES">Strong Buy Yes</option>
              <option value="STRONG BUY NO">Strong Buy No</option>
              <option value="LEAN YES">Lean Yes</option>
              <option value="LEAN NO">Lean No</option>
              <option value="NEUTRAL">Neutral</option>
            </select>
          </div>
        </div>

        <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--color-text-muted)' }}>
          Showing {displayedMarkets.length} market{displayedMarkets.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div className="grid">
        {paginatedMarkets.map(m => (
          <div key={m.id} className="card" onClick={() => setSelectedMarket(m)}>
            <div className="card-header">
              <h3 className="market-title">{m.question}</h3>
            </div>
            <div className="card-body">
              <div className="market-stats-row">
                <div className="stat-item">
                  <span className="stat-label">Volume (24h)</span>
                  <span className="stat-value">{formatCurrency(m.volume)}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Price</span>
                  <span className="stat-value">{(m.price * 100).toFixed(1)}¢</span>
                </div>
              </div>
            </div>
            <div className="card-footer">
              <div className="badges-group" style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {m.divergenceSignal !== 'NONE' && <span className="badge badge-neutral">Divergence</span>}
                {m.staleSignal !== 'NONE' && <span className="badge badge-neutral">Stale</span>}
                {m.momentumSignal !== 'NONE' && <span className="badge badge-neutral">Momentum</span>}
              </div>
              <div className="edge-score-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
                <span className={`edge-score ${m.finalScore > 0 ? 'positive' : 'negative'}`}>
                  {m.finalScore > 0 ? '+' : ''}{m.finalScore.toFixed(1)}
                </span>
                <span className={`badge ${getBadgeClass(m.recommendation)}`}>
                  {m.recommendation}
                </span>
              </div>
            </div>
          </div>
        ))}

        {!loading && displayedMarkets.length === 0 && !error && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', color: 'var(--color-text-muted)' }}>
            No markets match your current filters.
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="btn btn-secondary" 
            disabled={currentPage === 1} 
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          >
            Previous
          </button>
          <span style={{ fontSize: '14px', fontWeight: 500 }}>
            Page {currentPage} of {totalPages}
          </span>
          <button 
            className="btn btn-secondary" 
            disabled={currentPage === totalPages} 
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
          >
            Next
          </button>
        </div>
      )}

      <Modal 
        isOpen={!!selectedMarket} 
        onClose={() => setSelectedMarket(null)} 
        market={selectedMarket} 
      />
    </div>
  )
}

export default App
