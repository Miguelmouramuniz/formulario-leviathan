const DATA_URL = "./data.json";
const REFRESH_INTERVAL = 30000;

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
  return String(value || "").toLowerCase().replace(/\s+fruit$/i, "").replace(/[^a-z0-9-]/g, "").trim();
}
function isMythical(name) { return MYTHICAL_FRUITS.has(normalizeName(name)); }
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function getLogs(payload) {
  if (Array.isArray(payload)) return payload;
  for (const key of ["data", "logs", "results", "items"]) {
    if (Array.isArray(payload?.[key])) return payload[key];
  }
  throw new Error("Formato do arquivo data.json não reconhecido.");
}
function flattenLogs(payload) {
  const found = [];
  for (const log of getLogs(payload)) {
    const fruits = Array.isArray(log?.fruits) ? log.fruits : [];
    for (const fruit of fruits) {
      if (!isMythical(fruit?.name) || !log?.placeId || !log?.jobId) continue;
      const parsed = Date.parse(log.timestamp || "");
      found.push({
        name: fruit.name, placeId: log.placeId, jobId: log.jobId,
        players: log.players ?? "N/D", timestamp: Number.isFinite(parsed) ? parsed : 0
      });
    }
  }
  found.sort((a,b) => b.timestamp-a.timestamp);
  const unique = new Map();
  for (const item of found) {
    const key = `${item.placeId}:${item.jobId}:${normalizeName(item.name)}`;
    if (!unique.has(key)) unique.set(key,item);
  }
  return [...unique.values()];
}
function formatDate(timestamp) {
  return timestamp ? new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"medium"}).format(timestamp) : "Data não informada";
}
function joinUrl(placeId,jobId) {
  const url = new URL("https://www.roblox.com/games/start");
  url.searchParams.set("placeId",String(placeId));
  url.searchParams.set("gameInstanceId",String(jobId));
  return url.toString();
}
function render(items) {
  countEl.textContent = String(items.length);
  if (!items.length) {
    resultsEl.innerHTML = `<div class="empty"><strong>Nenhuma fruta mítica encontrada</strong><span>Quando o GitHub atualizar os registros, eles aparecerão aqui.</span></div>`;
    return;
  }
  resultsEl.innerHTML = items.map(item => `
    <article class="fruit-card">
      <div class="fruit-info">
        <div class="fruit-name">${escapeHtml(item.name)} <span class="tag">MÍTICA</span></div>
        <div class="meta"><span>Descoberta: <b>${formatDate(item.timestamp)}</b></span><span>Jogadores: <b>${escapeHtml(item.players)}</b></span></div>
      </div>
      <a class="join-btn" href="${joinUrl(item.placeId,item.jobId)}" target="_blank" rel="noopener noreferrer">ENTRAR NO SERVIDOR ↗</a>
    </article>`).join("");
}
async function loadData() {
  refreshBtn.disabled = true;
  statusEl.classList.remove("error");
  statusEl.textContent = "Carregando registros salvos pelo GitHub...";
  try {
    const response = await fetch(`${DATA_URL}?t=${Date.now()}`, {cache:"no-store"});
    if (!response.ok) throw new Error(`data.json respondeu HTTP ${response.status}.`);
    const payload = await response.json();
    const items = flattenLogs(payload);
    render(items);
    updateEl.textContent = new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date());
    statusEl.textContent = `Dados carregados. ${items.length} descoberta(s) mítica(s).`;
  } catch (error) {
    statusEl.classList.add("error");
    statusEl.textContent = `Ainda não há dados disponíveis: ${error.message}`;
    resultsEl.innerHTML = `<div class="empty"><strong>Aguardando a primeira atualização do GitHub</strong><span>Confira a aba Actions do repositório e execute “Atualizar dados das frutas” uma vez.</span></div>`;
  } finally { refreshBtn.disabled = false; }
}
refreshBtn.addEventListener("click",loadData);
loadData();
setInterval(loadData,REFRESH_INTERVAL);
