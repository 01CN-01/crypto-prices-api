/* ============================================
   CRYPTOSCOPE · app.js
   ============================================ */

// ──────────────────────────────────────────────
//  CONFIG — change BASE_URL to your FastAPI server
// ──────────────────────────────────────────────
const BASE_URL = 'http://localhost:8000';

// ──────────────────────────────────────────────
//  State
// ──────────────────────────────────────────────
let allData = [];

// ──────────────────────────────────────────────
//  Background canvas (animated grid + particles)
// ──────────────────────────────────────────────
(function initCanvas() {
  const canvas = document.getElementById('bgCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H, particles = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function makeParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      alpha: Math.random() * 0.4 + 0.1,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 80 }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = 'rgba(5,232,160,0.04)';
    ctx.lineWidth = 1;
    const gSize = 48;
    for (let x = 0; x < W; x += gSize) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += gSize) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Particles
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(5,232,160,${p.alpha})`;
      ctx.fill();

      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  init();
  draw();
})();

// ──────────────────────────────────────────────
//  UI helpers
// ──────────────────────────────────────────────
function setIndicator(state) {
  const el    = document.getElementById('liveIndicator');
  const label = document.getElementById('liveLabel');
  el.className = 'live-indicator';

  if (state === 'loading') { label.textContent = 'FETCHING'; el.classList.add('active'); }
  else if (state === 'live')  { label.textContent = 'LIVE';     el.classList.add('active'); }
  else if (state === 'error') { label.textContent = 'ERROR';    el.classList.add('error');  }
  else                        { label.textContent = 'STANDBY'; }
}

function setLoading(on) {
  const spinner = document.getElementById('spinner');
  if (on) { spinner.classList.add('show');    setIndicator('loading'); }
  else     { spinner.classList.remove('show'); }
}

function showError(msg) {
  const bar = document.getElementById('errorBar');
  document.getElementById('errorMsg').textContent = msg;
  bar.classList.add('show');
  setIndicator('error');
}

function hideError() {
  document.getElementById('errorBar').classList.remove('show');
}

function formatPrice(p) {
  if (p >= 1)      return '$' + p.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (p >= 0.0001) return '$' + p.toFixed(6);
  return '$' + p.toExponential(4);
}

// ──────────────────────────────────────────────
//  Render table
// ──────────────────────────────────────────────
function renderTable(data) {
  const body = document.getElementById('tableBody');

  if (!data || data.length === 0) {
    body.innerHTML = `
      <div class="empty-state">
        <div class="empty-glyph">◎</div>
        <p>No results found for that query.</p>
      </div>`;
    document.getElementById('statsStrip').classList.remove('show');
    document.getElementById('recordCount').textContent = '';
    return;
  }

  const prices  = data.map(r => r[1]);
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);
  const avgPrice = prices.reduce((a, b) => a + b, 0) / prices.length;

  // Render rows with staggered animation delay
  body.innerHTML = data.map((row, i) => {
    const [symbol, price] = [row[0], row[1]];
    const pct    = maxPrice > 0 ? ((price / maxPrice) * 100).toFixed(1) : 0;
    const initials = symbol.length <= 3 ? symbol : symbol.slice(0, 3);

    return `
      <div class="row" style="animation-delay: ${Math.min(i * 18, 500)}ms">
        <div class="cell-rank">${i + 1}</div>
        <div class="cell-symbol">
          <div class="sym-avatar">${initials}</div>
          <span class="sym-name">${symbol}</span>
        </div>
        <div class="cell-price">${formatPrice(price)}</div>
        <div class="cell-bar">
          <span class="bar-pct">${pct}%</span>
          <div class="bar-track">
            <div class="bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      </div>`;
  }).join('');

  // Stats
  document.getElementById('sCount').textContent = data.length.toLocaleString();
  document.getElementById('sHigh').textContent  = formatPrice(maxPrice);
  document.getElementById('sLow').textContent   = formatPrice(minPrice);
  document.getElementById('sAvg').textContent   = formatPrice(avgPrice);
  document.getElementById('statsStrip').classList.add('show');

  // Record count label
  document.getElementById('recordCount').textContent =
    `${data.length.toLocaleString()} coin${data.length !== 1 ? 's' : ''}`;

  // Timestamp
  document.getElementById('footerTs').textContent =
    'Rendered at ' + new Date().toLocaleTimeString('en-GB', { hour12: false });
}

// ──────────────────────────────────────────────
//  API calls
// ──────────────────────────────────────────────
async function loadAll() {
  hideError();
  setLoading(true);

  try {
    const res = await fetch(`${BASE_URL}/crypto/all-crypto`, { method: 'GET' });

    if (!res.ok) throw new Error(`Server responded with ${res.status}`);

    const data = await res.json();
    allData = data;
    renderTable(data);
    setIndicator('live');
  } catch (err) {
    showError(`Failed to load data — ${err.message}. Is the FastAPI server running?`);
    console.error(err);
  } finally {
    setLoading(false);
  }
}

async function filterCrypto() {
  hideError();

  const symbol = document.getElementById('filterSymbol').value.trim().toUpperCase();
  const price  = document.getElementById('filterPrice').value.trim();

  // If no filters, just re-render cached data
  if (!symbol && !price && allData.length) {
    renderTable(allData);
    return;
  }

  const params = new URLSearchParams();
  if (symbol) params.append('symbol', symbol);
  if (price)  params.append('price',  price);

  setLoading(true);

  try {
    const res = await fetch(`${BASE_URL}/crypto/filter-crypto?${params}`, { method: 'POST' });

    if (!res.ok) throw new Error(`Server responded with ${res.status}`);

    const data = await res.json();
    renderTable(data);
    setIndicator('live');
  } catch (err) {
    showError(`Filter failed — ${err.message}`);
    console.error(err);
  } finally {
    setLoading(false);
  }
}

function clearFilter() {
  document.getElementById('filterSymbol').value = '';
  document.getElementById('filterPrice').value  = '';
  hideError();
  if (allData.length) renderTable(allData);
}

// ──────────────────────────────────────────────
//  Keyboard shortcuts
// ──────────────────────────────────────────────
document.addEventListener('keydown', e => {
  // Enter in filter inputs → search
  if (e.key === 'Enter') {
    const active = document.activeElement;
    if (active.id === 'filterSymbol' || active.id === 'filterPrice') {
      filterCrypto();
    }
  }

  // Escape → clear filter
  if (e.key === 'Escape') clearFilter();
});