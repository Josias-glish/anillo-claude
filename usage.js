// Lee el uso de Claude con la sesión que Claude Code ya guardó en este PC.
const fs = require('fs');
const os = require('os');
const path = require('path');

const CREDS = path.join(os.homedir(), '.claude', '.credentials.json');
const NO_SESSION = 'No encuentro tu sesión. Inicia sesión en Claude Code.';
const EXPIRED = 'Sesión caducada. Abre Claude Code para renovarla.';

// ponytail: no renovamos el token aquí (podría invalidar el de Claude Code); si caduca, abrir Claude Code lo renueva.
async function fetchUsage() {
  let oauth;
  try { oauth = JSON.parse(fs.readFileSync(CREDS, 'utf8')).claudeAiOauth; } catch { return { error: NO_SESSION }; }
  if (!oauth?.accessToken) return { error: NO_SESSION };
  if (oauth.expiresAt && oauth.expiresAt < Date.now()) return { error: EXPIRED };

  try {
    const r = await fetch('https://api.anthropic.com/api/oauth/usage', {
      headers: { Authorization: `Bearer ${oauth.accessToken}`, 'anthropic-beta': 'oauth-2025-04-20' },
    });
    if (r.status === 401) return { error: EXPIRED };
    if (r.status === 429) return { error: 'Claude pide esperar un poco. Reintento en 5 min.' };
    if (!r.ok) return { error: `Claude respondió ${r.status}. Reintento en 5 min.` };
    return toView(await r.json());
  } catch {
    return { error: 'Sin conexión. Reintento en 5 min.' };
  }
}

const left = (u) => Math.max(0, Math.min(100, Math.round(100 - (u?.utilization ?? 0))));

function toView(d) {
  return {
    five: { left: left(d.five_hour), resetsAt: d.five_hour?.resets_at ?? null },
    week: { left: left(d.seven_day), resetsAt: d.seven_day?.resets_at ?? null },
  };
}

module.exports = { fetchUsage, toView };
