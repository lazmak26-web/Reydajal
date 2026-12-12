(() => {
  'use strict';
  
  // 1. Connect Button Logic (Runs immediately)
  window.addEventListener('DOMContentLoaded', () => {
    const connectBtn = document.getElementById('connect');
    const extText = document.getElementById('ext');
    
    if (extText) extText.style.display = 'none';

    if (connectBtn) {
      connectBtn.addEventListener('click', async () => {
        const provider = window.phantom?.solana || window.solana;
        
        if (!provider) {
          alert('Phantom extension is not installed or unlocked.');
          return;
        }

        try {
          const resp = await provider.connect();
          const walletAddress = resp.publicKey.toString();
          alert('Connected: ' + walletAddress);
          connectBtn.style.display = 'none';
          
          // Show connected state
          if (extText) {
            extText.style.display = 'block';
            extText.textContent = 'Connected: ' + walletAddress.slice(0, 4) + '...' + walletAddress.slice(-4);
          }
        } catch (err) {
          console.error('Connection failed:', err);
          alert('Connection rejected.');
        }
      });
    }

    // 2. Countdown Timer
    const END = new Date(2027, 0, 1).getTime();
    setInterval(() => {
      const diff = END - Date.now();
      if (diff <= 0) return;
      const d = Math.floor(diff / 864e5);
      const h = Math.floor((diff % 864e5) / 36e5);
      const m = Math.floor((diff % 36e5) / 6e4);
      const s = Math.floor((diff % 6e4) / 1e3);
      const p = (n) => String(n).padStart(2, '0');
      
      const cdD = document.getElementById('cd-d');
      const cdH = document.getElementById('cd-h');
      const cdM = document.getElementById('cd-m');
      const cdS = document.getElementById('cd-s');
      
      if (cdD) cdD.textContent = p(d);
      if (cdH) cdH.textContent = p(h);
      if (cdM) cdM.textContent = p(m);
      if (cdS) cdS.textContent = p(s);
    }, 1000);
  });
})();
