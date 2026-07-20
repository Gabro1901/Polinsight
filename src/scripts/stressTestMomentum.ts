async function runMomentumStressTest() {
  console.log("Starting Polymarket Momentum Stress Test (1d data)...");
  
  let stats = {
    totalJumps: 0,
    jumpUpTrendContinued: 0,
    jumpUpReverted: 0,
    jumpDownTrendContinued: 0,
    jumpDownReverted: 0
  };

  try {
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
        
        try {
          const histRes = await fetch(`https://clob.polymarket.com/prices-history?market=${yesToken}&fidelity=1d`);
          if (!histRes.ok) continue;
          const histData = await histRes.json();
          
          if (histData.history && histData.history.length > 2) {
            const terminalPrice = histData.history[histData.history.length - 1].p;
            
            if (terminalPrice === 1 || terminalPrice === 0) {
              const didWin = terminalPrice === 1;
              
              // Scan for 1-day >20% jumps
              let jumpFound = false;
              for (let i = 1; i < histData.history.length - 1; i++) {
                 const prevP = histData.history[i-1].p;
                 const currP = histData.history[i].p;
                 const change = currP - prevP;
                 
                 // If price was between 0.1 and 0.9 (ignore extreme edges where small absolute moves are big relative moves)
                 if (prevP > 0.1 && prevP < 0.9) {
                   if (change > 0.20) {
                     stats.totalJumps++;
                     if (didWin) stats.jumpUpTrendContinued++;
                     else stats.jumpUpReverted++;
                     jumpFound = true;
                     break; // Only count the first massive jump to avoid double counting
                   } else if (change < -0.20) {
                     stats.totalJumps++;
                     if (!didWin) stats.jumpDownTrendContinued++;
                     else stats.jumpDownReverted++;
                     jumpFound = true;
                     break;
                   }
                 }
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

    console.log(`\nMomentum Stress Test Complete.`);
    console.log(`Total >20% Daily Jumps Evaluated: ${stats.totalJumps}`);
    console.log("-----------------------------------------------------------------");
    
    if (stats.totalJumps > 0) {
      const upJumps = stats.jumpUpTrendContinued + stats.jumpUpReverted;
      const downJumps = stats.jumpDownTrendContinued + stats.jumpDownReverted;
      
      console.log(`UP Jumps (>20%): ${upJumps}`);
      console.log(` - Trend Continued (Market resolved YES): ${((stats.jumpUpTrendContinued/upJumps)*100).toFixed(1)}%`);
      console.log(` - Mean Reverted (Market resolved NO): ${((stats.jumpUpReverted/upJumps)*100).toFixed(1)}%`);
      
      console.log(`\nDOWN Jumps (<-20%): ${downJumps}`);
      console.log(` - Trend Continued (Market resolved NO): ${((stats.jumpDownTrendContinued/downJumps)*100).toFixed(1)}%`);
      console.log(` - Mean Reverted (Market resolved YES): ${((stats.jumpDownReverted/downJumps)*100).toFixed(1)}%`);
    }

  } catch(e) {
    console.error("Error during stress test:", e);
  }
}

runMomentumStressTest();
