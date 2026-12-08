const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const body = document.body;
let last = null;

function inText(iso) {
  if (!iso) return 'sin hora de reinicio';
  const m = Math.max(0, Math.round((new Date(iso) - Date.now()) / 60000));
  return m < 60 ? `vuelve en ${m}m` : `vuelve en ${Math.floor(m / 60)}h ${m % 60}m`;
}
function dayText(iso) {
  return iso ? new Date(iso).toLocaleString('es', { weekday: 'short', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '';
}
function line(el, color, ...parts) {
  const dot = document.createElement('i');
  dot.className = 'dot'; dot.style.background = `var(--${color})`;
  el.replaceChildren(dot, ...parts);
}
const bold = (t) => Object.assign(document.createElement('b'), { textContent: t });

function paint() {
  const d = last;
  if (!d) return;
  body.classList.toggle('err', !!d.error);
  if (d.error) {
    $('v5').textContent = '–';
    line($('l1'), 'sub', d.error);
    $('l2').replaceChildren();
    return;
  }
  root.style.setProperty('--p5', d.five.left);
  root.style.setProperty('--pw', d.week.left);
  $('ring').classList.toggle('low', d.five.left <= 15);
  $('v5').replaceChildren(String(d.five.left), Object.assign(document.createElement('small'), { textContent: '%' }));
  $('ring').setAttribute('aria-label', `Quedan ${d.five.left}% de las 5 horas y ${d.week.left}% de la semana`);
  line($('l1'), 'a', `5 h, ${inText(d.five.resetsAt)}`);
  line($('l2'), 'b', bold(`${d.week.left}%`), ` semana, ${dayText(d.week.resetsAt)}`);
}

anillo.onUsage((d) => { last = d; paint(); });
setInterval(paint, 30_000); // la cuenta atrás avanza entre consultas
anillo.onLayout(({ side, theme }) => {
  body.className = body.className.replace(/side-\w/, `side-${side}`).replace(/t-\w+/, theme);
});

// Escondido en el borde: la rayita lo abre, alejarse lo cierra.
const w = $('w');
let closeTimer = null, drag = null;
const open = () => { clearTimeout(closeTimer); body.classList.add('open'); anillo.hover(true); };
const close = () => {
  if (drag) return;
  closeTimer = setTimeout(() => { body.classList.remove('open'); anillo.hover(false); }, 450);
};
$('tab').addEventListener('mouseenter', open);
w.addEventListener('mouseenter', () => { if (body.classList.contains('open')) open(); });
w.addEventListener('mouseleave', close);
w.addEventListener('contextmenu', (e) => { e.preventDefault(); anillo.menu(); });

w.addEventListener('mousedown', (e) => { if (e.button === 0) drag = { x: e.screenX, y: e.screenY, moved: false }; });
window.addEventListener('mousemove', (e) => {
  if (!drag) return;
  const dx = e.screenX - drag.x, dy = e.screenY - drag.y;
  if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
  drag.moved = true; drag.x = e.screenX; drag.y = e.screenY;
  anillo.drag(dx, dy);
});
window.addEventListener('mouseup', (e) => {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  if (moved) anillo.drop();
  if (!w.matches(':hover')) close();
});
