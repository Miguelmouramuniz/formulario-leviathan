const API_URL = "https://api.quantumonyx.cc/api/logs/fruit";
const REFRESH_INTERVAL = 30000;

// Lista de frutas míticas conhecidas do Blox Fruits.
const MYTHICAL_FRUITS = new Set([
  "dragon", "kitsune", "yeti", "leopard", "gas", "spirit",
  "control", "venom", "shadow", "dough", "mammoth", "t-rex",
  "gravity", "pain"
]);

const resultsEl = document.getElementById("results");
const statusEl = document.getElementById("status");
const countEl = document.getElementById("result-count");
const updateEl = document.getElementById("last-update");
const refreshBtn = document.getElementById("refresh-btn");

function normalizeName(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\s+fruit$/i, "")
    .replace(/[^a-z0-9-]/g, "")
    .trim();
}

function isMythical(name) {
  return MYTHICAL_FRUITS.has(normalizeName(name));
}

function parsePlayers(value) {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return "N/D";
}

function getJoinUrl(placeId, jobId) {
  const url = new URL("https://www.roblox.com/games/start");
  url.searchParams.set("placeId", String(placeId));
  url.searchParams.set("gameInstanceId", String(jobId));
  return url.toString();
}

function flattenLogs(payload) {
  const logs = Array.isArray(payload) ? payload : (payload?.data || payload?.logs || []);
  if (!Array.isArray(logs)) throw new Error("Formato de resposta da API não reconhecido.");

  const found = [];
  for (const log of logs) {
    if (!log || !Array.isArray(log.fruits)) continue;
    for (const fruit of log.fruits) {
      if (!fruit || !isMythical(fruit.name)) continue;
      if (!log.placeId || !log.jobId) continue;
      const timestamp = Date.parse(log.timestamp || "");
      found.push({
        name: fruit.name,
        placeId: log.placeId,
        jobId: log.jobId,
        players: parsePlayers(log.players),
        timestamp: Number.isFinite(timestamp) ? timestamp : 0
      });
    }
  }

  // Mais recentes primeiro. Remove registros repetidos do mesmo servidor/fruta.
  found.sort((a, b) => b.timestamp - a.timestamp);
  const unique = new Map();
  for (const item of found) {
    const key = `${item.placeId}:${item.jobId}:${normalizeName(item.name)}`;
    if (!unique.has(key)) unique.set(key, item);
  }
  return [...unique.values()];
}

function formatDate(timestamp) {
  if (!timestamp) return "Data não informada";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit"
  }).format(timestamp);
}

function render(items) {
  countEl.textContent = String(items.length);
  if (!items.length) {
    resultsEl.innerHTML = `<div class="empty"><strong>Nenhuma fruta mítica encontrada</strong><span>Quando a API registrar uma descoberta, ela aparecerá aqui.</span></div>`;
    return;
  }

  resultsEl.innerHTML = items.map(item => `
    <article class="fruit-card">
      <div class="fruit-info">
        <div class="fruit-name">${escapeHtml(item.name)} <span class="tag">MÍTICA</span></div>
        <div class="meta">
          <span>Descoberta: <b>${formatDate(item.timestamp)}</b></span>
          <span>Jogadores: <b>${escapeHtml(item.players)}</b></span>
        </div>
      </div>
      <a class="join-btn" href="${getJoinUrl(item.placeId, item.jobId)}" target="_blank" rel="noopener noreferrer">ENTRAR NO SERVIDOR ↗</a>
    </article>
  `).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

async function loadData() {
  refreshBtn.disabled = true;
  statusEl.classList.remove("error");
  statusEl.textContent = "Atualizando descobertas...";
  try {
    const response = await fetch(API_URL, {
      method: "GET",
      cache: "no-store",
      headers: { "Accept": "application/json" }
    });
    if (!response.ok) throw new Error(`A API respondeu HTTP ${response.status}.`);
    const data = await response.json();
    const items = flattenLogs(data);
    render(items);
    updateEl.textContent = new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).format(new Date());
    statusEl.textContent = `Conectado. ${items.length} descoberta(s) mítica(s) encontrada(s).`;
  } catch (error) {
    statusEl.classList.add("error");
    statusEl.textContent = `Não foi possível carregar a API: ${error.message}`;
    resultsEl.innerHTML = `<div class="empty"><strong>Falha ao consultar a API</strong><span>Verifique sua conexão. Se aparecer erro de CORS, será necessário usar um proxy no GitHub Pages.</span></div>`;
    countEl.textContent = "—";
  } finally {
    refreshBtn.disabled = false;
  }
}

refreshBtn.addEventListener("click", loadData);
loadData();
setInterval(loadData, REFRESH_INTERVAL);
