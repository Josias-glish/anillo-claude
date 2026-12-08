const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const body = document.body;
let last = null;

// Sin hora de reinicio = la ventana de 5 h aún no ha empezado.
function waitText(iso) {
  const m = Math.max(0, Math.round((new Date(iso) - Date.now()) / 60000));
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}
function rows(k1, v1 = '', k2 = '', v2 = '') {
  $('k1').textContent = k1; $('v1').textContent = v1;
  $('k2').textContent = k2; $('v2').textContent = v2;
}

function paint() {
  const d = last;
  if (!d) return;
  body.classList.toggle('err', !!d.error);
  if (d.error) {
    $('v5').textContent = '–';
    rows(d.error);
    return;
  }
  root.style.setProperty('--p5', d.five.left);
  root.style.setProperty('--pw', d.week.left);
  $('ring').classList.toggle('low', d.five.left <= 15);
  $('v5').textContent = d.five.left;
  $('ring').setAttribute('aria-label', `Quedan ${d.five.left}% de las 5 horas y ${d.week.left}% de la semana`);
  if (d.five.resetsAt) rows('Vuelve en', waitText(d.five.resetsAt), 'Semana', `${d.week.left}%`);
  else rows('5 horas', 'sin usar', 'Semana', `${d.week.left}%`);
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
