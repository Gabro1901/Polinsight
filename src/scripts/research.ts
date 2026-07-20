async function research() {
  console.log("Researching closed markets 1d price history...");
  try {
    const res = await fetch('https://gamma-api.polymarket.com/events?closed=true&limit=100');
    const events = await res.json();
    
    let foundHistory = 0;
    
    for (const event of events) {
      if (!event.markets) continue;
      for (const market of event.markets) {
        if (!market.closed) continue;
        
        let tokenIds = [];
        try { tokenIds = JSON.parse(market.clobTokenIds || '[]'); } catch(e) {}
        if (tokenIds.length === 0) continue;
        
        const yesToken = tokenIds[0];
        const histRes = await fetch(`https://clob.polymarket.com/prices-history?market=${yesToken}&fidelity=1d`);
        if (!histRes.ok) continue;
        
        const histData = await histRes.json();
        if (histData.history && histData.history.length > 0) {
          const lastPrice = histData.history[histData.history.length - 1].p;
          console.log(`Market: ${market.question} | History points: ${histData.history.length} | Last Price: ${lastPrice}`);
          foundHistory++;
          if (foundHistory >= 10) break;
        }
      }
      if (foundHistory >= 10) break;
    }
  } catch(e) {
    console.error(e);
  }
}

research();
