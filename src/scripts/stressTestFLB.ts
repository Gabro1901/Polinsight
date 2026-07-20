async function runStressTest() {
  console.log("Starting Polymarket Favorite-Longshot Bias Stress Test (1d data)...");
  
  // We will bucket predictions into 10% ranges
  const buckets = Array.from({ length: 10 }, () => ({
    count: 0,
    wins: 0,
    expectedProbSum: 0
  }));

  try {
    // Fetch multiple pages of closed events to get a large sample size
    const limit = 100;
    let allEvents: any[] = [];
    
    console.log("Fetching closed events from Gamma API...");
    for (let offset = 0; offset < 500; offset += 100) {
      const res = await fetch(`https://gamma-api.polymarket.com/events?closed=true&limit=${limit}&offset=${offset}`);
      if (res.ok) {
        const events = await res.json();
        allEvents.push(...events);
      }
    }
    
    let processedMarkets = 0;
    let marketsWithHistory = 0;

    for (const event of allEvents) {
      if (!event.markets) continue;

      for (const market of event.markets) {
        if (!market.closed) continue;
        
        let tokenIds: string[] = [];
        try {
          if (market.clobTokenIds) {
            tokenIds = JSON.parse(market.clobTokenIds);
          }
        } catch(e) {}
        
        if (tokenIds.length === 0) continue;
        
        const yesToken = tokenIds[0];
        
        // Fetch 1d price history from CLOB
        try {
          const histRes = await fetch(`https://clob.polymarket.com/prices-history?market=${yesToken}&fidelity=1d`);
          if (!histRes.ok) continue;
          const histData = await histRes.json();
          
          if (histData.history && histData.history.length > 0) {
            // We need to find the last valid trading price before resolution.
            // Some 1d histories end exactly at 1 or 0, some end at the last traded price.
            const terminalPrice = histData.history[histData.history.length - 1].p;
            
            // Only process if it settled clearly to 1 or 0 (resolved)
            if (terminalPrice === 1 || terminalPrice === 0) {
              const didWin = terminalPrice === 1;
              
              // Find the last price before it hit 1 or 0
              let preResPrice = null;
              for (let i = histData.history.length - 1; i >= 0; i--) {
                 if (histData.history[i].p > 0 && histData.history[i].p < 1) {
                    preResPrice = histData.history[i].p;
                    break;
                 }
              }

              if (preResPrice !== null) {
                const impliedProb = preResPrice;
                
                // Find bucket (0-10, 10-20...)
                const bucketIdx = Math.min(9, Math.floor(impliedProb * 10));
                buckets[bucketIdx].count++;
                buckets[bucketIdx].expectedProbSum += impliedProb;
                if (didWin) buckets[bucketIdx].wins++;
                
                marketsWithHistory++;
              }
            }
          }
        } catch(e) {
          // ignore
        }
        
        processedMarkets++;
        if (processedMarkets % 100 === 0) {
          console.log(`Processed ${processedMarkets} markets...`);
        }
      }
    }

    console.log(`\nStress Test Complete. Evaluated ${marketsWithHistory} markets with valid 1d price history.`);
    console.log("Results by Implied Probability Bucket:");
    console.log("-----------------------------------------------------------------");
    console.log("Bucket\t\tCount\tExpected Win Rate\tActual Win Rate");
    console.log("-----------------------------------------------------------------");
    
    buckets.forEach((b, i) => {
      if (b.count === 0) return;
      const expected = (b.expectedProbSum / b.count) * 100;
      const actual = (b.wins / b.count) * 100;
      const range = `${i*10}%-${(i+1)*10}%`;
      
      console.log(`${range}\t\t${b.count}\t${expected.toFixed(1)}%\t\t\t${actual.toFixed(1)}%`);
    });

  } catch(e) {
    console.error("Error during stress test:", e);
  }
}

runStressTest();
