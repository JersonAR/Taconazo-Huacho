(() => {
const C = window.TACONAZO, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const sol = n => 'S/ ' + n.toFixed(2);
const esc = t => t.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const plano = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const COL = ['#f5094f','#f6b91a','#fcf3df','#ef7f0a','#19a9c4'];
const prod = new Map(); CARTA.forEach(c => c.i.forEach(p => { if (p.d) p.d = p.d.trim().replace(/[^.!?]$/, '$&.'); prod.set(p.id, p); }));

/* ---- hora de Lima (UTC-5) ---- */
const lima = () => new Date(Date.now() - 5 * 36e5);
const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const abierto = () => { const d = lima(), h = d.getUTCHours(); return d.getUTCDay() !== C.diaCerrado && h >= C.abre && h < C.cierra; };
function estado() {
  const d = lima(), e = $('[data-estado]'), hoy = d.getUTCDay(), h = d.getUTCHours();
  e.classList.toggle('abierto', abierto());
  if (abierto()) e.textContent = 'Abierto ahora, hasta las 11 p. m.';
  else if (hoy !== C.diaCerrado && h < C.abre) e.textContent = 'Hoy abrimos a las 5 p. m.';
  else e.textContent = (hoy + 1) % 7 === C.diaCerrado ? 'Abrimos el jueves a las 5 p. m.' : 'Abrimos mañana a las 5 p. m.';
}
estado(); setInterval(estado, 60000);

/* ---- portada: se prende la luz del Rincón ---- */
const mesa = $('[data-mesa]'), cordon = $('[data-cordon]');
function luces(on) { cordon.setAttribute('aria-pressed', on); mesa.classList.toggle('on', on); $('[data-cordon-txt]').textContent = on ? 'Apaga la luz' : 'Prende la luz'; }
setTimeout(() => luces(true), quieto ? 0 : 900);
cordon.onclick = () => luces(cordon.getAttribute('aria-pressed') !== 'true');

/* ---- papel picado ---- */
const petalos = [0,45,90,135,180,225,270,315].map(g => `<ellipse cx="0" cy="-13" rx="3" ry="7" transform="rotate(${g})"/>`).join('');
const huecos = [[-28,-26],[28,-26],[-28,0],[28,0],[-28,24],[28,24],[0,-30],[0,27]].map(([x, y]) => `<path d="M${x} ${y - 6}l5 6-5 6-5-6z"/>`).join('');
const borde = 'M-40-42H40V34' + Array.from({length: 8}, (_, i) => `l-5 10-5-10`).join('') + 'z';
function papel() {
  $$('[data-papel]').forEach(g => {
    const w = g.clientWidth, n = Math.floor(w / (w < 600 ? 92 : 104)), paso = w / n, f = c => `<path fill="${c}" d="${borde}"/>`; let t = '';
    for (let i = 0; i < n; i++) { const x = paso * (i + .5), y = Math.sin(Math.PI * (i + .5) / n) * 16; t += `<g transform="translate(${x} ${y + (w < 600 ? 34 : 46)}) scale(${w < 600 ? .78 : 1})"><g class="bandera" style="--i:${i}"><g fill="var(--hueco)">${f(COL[i % 5])}${huecos}${petalos}<circle r="4"/></g></g></g>`; }
    g.innerHTML = `<svg><path d="M0 2Q${w / 2} 36 ${w} 2" fill="none" stroke="#fff8" stroke-width="2"/>${t}</svg>`;
  });
}
papel(); let ww = innerWidth; addEventListener('resize', () => { if (innerWidth !== ww) { ww = innerWidth; papel(); } });

/* ---- carta: como un menú impreso, con un plato grande por página ---- */
const ESTRELLA = {'tacos-tradicionales':2200,'tacos-tipo-burrito':1241754,quesadillas:1862727,enchiladas:2334,'nachos-y-botanas':33281,chilaquiles:1241937,'para-compartir-con-tus-cuates':1241777,especiales:2332,hamburguesas:2232,salchipapas:2623,sandwiches:33114,'aguas-frescas-y-gaseosas':469965,postres:1358596};
const cats = $('[data-cats]'), lista = $('[data-lista]'), buscar = $('[data-buscar]'), indice = $('[data-indice]'); let cat = CARTA[0].id;
const precio = p => p.p ? sol(p.p) : 'Consultar';
const mas = p => p.p ? `<button class="mas" type="button" data-mas="${p.id}" aria-label="Agregar ${esc(p.n)}">+</button>` : '';
const plato = p => `<li class="plato"><div><h4><button class="nombre" type="button" data-ver="${p.id}">${esc(p.n)}</button><i></i><span class="precio">${precio(p)}</span></h4>${p.d ? `<p>${esc(p.d)}</p>` : ''}</div>${p.f ? `<img src="img/p/${p.id}.webp" alt="" width="440" height="440" loading="lazy">` : ''}${mas(p)}</li>`;
const estrella = p => { const f = 'e/' + p.id; return `<article class="estrella"><img src="img/${f}.webp" alt="${esc(p.n)}" width="800" height="600"><div><h4><button class="nombre" type="button" data-ver="${p.id}">${esc(p.n)}</button></h4>${p.d ? `<p>${esc(p.d)}</p>` : ''}<div class="estrella-pie"><span class="precio">${precio(p)}</span><button class="boton" type="button" data-mas="${p.id}">Agregar</button></div></div></article>`; };
function abreIndice(si) { indice.setAttribute('aria-expanded', si); cats.classList.toggle('abierto', si); }
function pinta() {
  const q = plano(buscar.value.trim());
  $$('button', cats).forEach(b => b.setAttribute('aria-pressed', !q && b.dataset.cat === cat));
  $('[data-hay]').textContent = '';
  const c = CARTA.find(c => c.id === cat); $('[data-cat-actual]').textContent = q ? 'Tu búsqueda' : c.n;
  if (!q) { const e = prod.get(ESTRELLA[cat]); lista.innerHTML = `<h3 class="grupo">${c.n}</h3>${e ? estrella(e) : ''}<ul class="lista">${c.i.filter(p => p !== e).map(plato).join('')}</ul>`; return; }
  const r = CARTA.flatMap(c => c.i.filter(p => q.split(/\s+/).every(w => plano(p.n + ' ' + p.d + ' ' + c.n).includes(w))));
  $('[data-hay]').textContent = r.length + (r.length === 1 ? ' resultado' : ' resultados');
  lista.innerHTML = r.length ? `<h3 class="grupo">${r.length} ${r.length === 1 ? 'resultado' : 'resultados'}</h3><ul class="lista">${r.map(plato).join('')}</ul>` : '<p class="vacio">De eso no tenemos. Prueba con “taco”, “queso” o “pollo”.</p>';
}
cats.innerHTML = CARTA.map(c => `<button type="button" data-cat="${c.id}">${c.n}</button>`).join('');
indice.onclick = () => abreIndice(indice.getAttribute('aria-expanded') !== 'true');
cats.onclick = e => {
  const b = e.target.closest('button'); if (!b) return; cat = b.dataset.cat; buscar.value = ''; pinta(); abreIndice(false);
  if (indice.offsetParent) indice.focus({preventScroll: true});
  const y = lista.getBoundingClientRect().top + scrollY - (innerWidth > 860 ? 110 : 150); if (scrollY > y) scrollTo({top: y, behavior: 'instant'});
};
document.addEventListener('keydown', e => { if (e.key === 'Escape') abreIndice(false); });
document.addEventListener('click', e => { if (!e.target.closest('[data-indice],[data-cats]')) abreIndice(false); });
buscar.oninput = pinta; pinta();

/* ---- pedido ---- */
const CLAVE = 'taconazo-pedido'; let ped = [];
try { ped = JSON.parse(localStorage.getItem(CLAVE)) || []; ped = ped.filter(l => prod.get(l.id)?.p && l.q > 0); } catch { ped = []; }
const pu = l => prod.get(l.id).p + (l.o || []).reduce((s, o) => s + (o[1] || 0), 0);
const total = () => ped.reduce((s, l) => s + pu(l) * l.q, 0), cuantos = () => ped.reduce((s, l) => s + l.q, 0);
const dp = $('[data-pedido]'), df = $('[data-ficha]');
function guarda() {
  try { localStorage.setItem(CLAVE, JSON.stringify(ped)); } catch {}
  const n = cuantos(); $$('[data-conteo]').forEach(e => e.textContent = n); $$('[data-total]').forEach(e => e.textContent = sol(total()));
  document.body.classList.toggle('con-pedido', n > 0); $('[data-flota]').hidden = !n;
  $('[data-lineas]').innerHTML = n ? ped.map((l, i) => `<div class="linea"><h4>${esc(prod.get(l.id).n)}${l.o?.length ? `<small>${l.o.map(o => esc(o[0])).join(', ')}</small>` : ''}</h4><div class="cant"><button type="button" data-l="${i}" data-d="-1" aria-label="Quitar uno">−</button><b>${l.q}</b><button type="button" data-l="${i}" data-d="1" aria-label="Agregar uno">+</button></div><span class="precio">${sol(pu(l) * l.q)}</span></div>`).join('') : '<p class="vacio">Aquí todavía no hay nada. Échale un taco.</p>';
  $('[data-form]').hidden = !n;
  $('[data-mini]').textContent = (abierto() ? '' : 'Ahora estamos cerrados: te responderemos al abrir. ') + 'El local confirma el total y el costo del delivery por WhatsApp.';
}
let tA; function aviso(t) { const a = $('[data-aviso]'); a.textContent = t; a.classList.add('ver'); clearTimeout(tA); tA = setTimeout(() => a.classList.remove('ver'), 2000); }
function suma(id, q = 1, o = []) {
  const k = JSON.stringify(o), l = ped.find(l => l.id === id && JSON.stringify(l.o || []) === k);
  l ? l.q = Math.min(99, l.q + q) : ped.push({id, q, o}); guarda(); aviso(prod.get(id).n + ' va en tu pedido');
  const b = $('.barra-pedido'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
}
function ficha(p) {
  let q = 1; const ops = p.o || [];
  df.innerHTML = `<button class="cerrar" type="button" data-cerrar aria-label="Cerrar">×</button>${p.f ? `<img src="img/p/${p.id}.webp" alt="">` : ''}<form novalidate><h3>${esc(p.n)}</h3><span class="precio">${precio(p)}</span>${p.d ? `<p>${esc(p.d)}</p>` : ''}${ops.map((g, i) => `<fieldset><legend>${esc(g.t)} <small>${g.min ? 'Elige ' + g.min : 'Hasta ' + g.max + ', opcional'}</small></legend><div class="opc">${g.o.map((o, j) => `<label><input type="${g.max === 1 ? 'radio' : 'checkbox'}" name="g${i}" value="${j}"><span>${esc(o[0])}${o[1] ? ' +' + sol(o[1]) : ''}</span></label>`).join('')}</div></fieldset>`).join('')}<p class="error" role="alert"></p><div class="ficha-pie"><div class="cant"><button type="button" data-q="-1" aria-label="Uno menos">−</button><b>1</b><button type="button" data-q="1" aria-label="Uno más">+</button></div><button class="boton" type="submit"${p.p ? '' : ' hidden'}></button></div></form>`;
  const f = $('form', df), elegidas = () => $$('input:checked', f).map(x => ops[+x.name.slice(1)].o[+x.value]);
  const ve = () => {
    $('.cant b', f).textContent = q; $('.boton', f).textContent = 'Agregar ' + sol((p.p + elegidas().reduce((s, o) => s + o[1], 0)) * q);
    ops.forEach((g, i) => { if (g.max === 1) return; const xs = $$(`input[name=g${i}]`, f), lleno = xs.filter(x => x.checked).length >= g.max; xs.forEach(x => x.disabled = lleno && !x.checked); });
  };
  f.onchange = () => { $('.error', f).textContent = ''; ve(); }; f.onclick = e => { const b = e.target.closest('[data-q]'); if (b) { q = Math.min(99, Math.max(1, q + +b.dataset.q)); ve(); } };
  f.onsubmit = e => {
    e.preventDefault(); const g = ops.find((g, i) => $$(`input[name=g${i}]:checked`, f).length < g.min);
    if (g) { const x = $('.error', f); x.textContent = 'Falta elegir: ' + g.o.map(o => o[0]).join(', ') + '.'; x.scrollIntoView({block: 'center'}); return; }
    suma(p.id, q, elegidas()); df.close();
  };
  ve(); df.showModal(); df.scrollTop = 0;
}
document.addEventListener('click', e => {
  const ver = e.target.closest('[data-ver]'); if (ver) return ficha(prod.get(+ver.dataset.ver));
  const m = e.target.closest('[data-mas]');
  if (m) { const p = prod.get(+m.dataset.mas); return p.o ? ficha(p) : suma(p.id); }
  if (e.target.closest('[data-abrir-pedido]')) { guarda(); dp.showModal(); dp.scrollTop = 0; }
  const x = e.target.closest('[data-cerrar]');
  if (x) x.closest('dialog').close();
  else if (e.target === df || (e.target === dp && e.clientX < dp.getBoundingClientRect().left)) e.target.close();
  const l = e.target.closest('[data-l]'); if (l) { const i = +l.dataset.l; ped[i].q = Math.min(99, ped[i].q + +l.dataset.d); if (ped[i].q < 1) ped.splice(i, 1); guarda(); ($(`[data-l="${i}"][data-d="${l.dataset.d}"]`) || $('[data-cerrar]', dp)).focus(); }
  if (e.target.closest('[data-vaciar]') && confirm('¿Vaciar tu pedido?')) { ped = []; guarda(); $('[data-cerrar]', dp).focus(); }
});
const manda = t => { if (C.demo) return console.log('DEMO', t); const u = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`, w = window.open(u, '_blank'); w ? w.opener = null : location.href = u; };
const valida = f => { let ok = true; $$('[required]', f).forEach(x => { const mal = !x.disabled && !x.value.trim(); x.classList.toggle('malo', mal); x.setAttribute('aria-invalid', mal); if (mal && ok) { x.focus(); ok = false; } }); $('[data-error]', f).textContent = ok ? '' : 'Completa los campos marcados.'; return ok; };
document.addEventListener('input', e => { if (e.target.classList.contains('malo')) { e.target.classList.remove('malo'); e.target.removeAttribute('aria-invalid'); } });
const fp = $('[data-form]');
fp.onchange = () => { const d = fp.elements.modo.value === 'Delivery'; $('[data-dir]').hidden = !d; fp.elements.dir.disabled = !d; };
fp.onsubmit = e => {
  e.preventDefault(); if (!valida(fp)) return;
  const el = fp.elements, del = el.modo.value === 'Delivery', t = ['Hola 🥳 ¡Deseo hacer un pedido! 🌮', ''];
  ped.forEach(l => t.push(`• ${l.q} x ${prod.get(l.id).n}${l.o?.length ? ' (' + l.o.map(o => o[0]).join(', ') + ')' : ''}: ${sol(pu(l) * l.q)}`));
  t.push('', `*Total: ${sol(total())}*${del ? ' + delivery' : ''}`, '', `Entrega: ${el.modo.value}`, `Nombre: ${el.nombre.value.trim()}`);
  if (del) t.push(`Dirección: ${el.dir.value.trim()}`);
  if (el.nota.value.trim()) t.push(`Nota: ${el.nota.value.trim()}`);
  manda(t.join('\n'));
};

/* ---- reserva ---- */
const fr = $('[data-reserva]'), er = fr.elements; let per = 2; const iso = lima().toISOString().slice(0, 10);
er.fecha.min = iso;
$('[data-dias]').innerHTML = Array.from({length: 7}, (_, i) => { const d = new Date(Date.now() - 5 * 36e5 + i * 864e5), c = d.getUTCDay() === C.diaCerrado; return `<label><input type="radio" name="dia" value="${d.toISOString().slice(0, 10)}"${c ? ' disabled' : ''}><span><b>${i ? i === 1 ? 'Mañana' : DIAS[d.getUTCDay()].slice(0, 3) : 'Hoy'}</b>${c ? 'cerrado' : d.getUTCDate()}</span></label>`; }).join('') + '<label><input type="radio" name="dia" value="otra"><span><b>Otro</b>día</span></label>';
const dia = () => er.dia.value === 'otra' ? er.fecha.value : er.dia.value;
fr.onchange = () => {
  const otra = er.dia.value === 'otra', a = lima(), hoy = dia() === a.toISOString().slice(0, 10);
  $('[data-otra]').hidden = !otra; er.fecha.disabled = !otra;
  [...er.hora.options].forEach((o, i) => { if (i) o.disabled = hoy && C.abre * 60 + (i - 1) * 30 <= a.getUTCHours() * 60 + a.getUTCMinutes(); });
  if (er.hora.selectedOptions[0]?.disabled) er.hora.value = '';
};
let hs = '<option value="">Elige</option>'; for (let m = C.abre * 60; m <= C.cierra * 60 - 60; m += 30) hs += `<option>${Math.floor(m / 60) - 12}:${String(m % 60).padStart(2, '0')} p. m.</option>`;
er.hora.innerHTML = hs;
fr.onclick = e => { const b = e.target.closest('[data-p]'); if (b) { per = Math.min(40, Math.max(1, per + +b.dataset.p)); $('[data-personas]').textContent = per; } };
fr.onsubmit = e => {
  e.preventDefault(); if (!er.dia.value) { $('[data-error]', fr).textContent = 'Elige qué día vienes.'; er.dia[0].closest('div').querySelector('input:not(:disabled)').focus(); return; }
  if (!valida(fr)) return;
  const d = new Date(dia() + 'T12:00:00Z'), error = $('[data-error]', fr);
  if (dia() < lima().toISOString().slice(0, 10)) return error.textContent = 'Esa fecha ya pasó. Elige otra.';
  const a = lima(), [hh, mm] = er.hora.value.split(/[: ]/).map(Number);
  if (dia() === lima().toISOString().slice(0, 10) && (hh + 12) * 60 + mm <= a.getUTCHours() * 60 + a.getUTCMinutes()) return error.textContent = 'Esa hora ya pasó. Elige otra hora u otro día.';
  if (d.getUTCDay() === C.diaCerrado) return error.textContent = 'Los miércoles descansamos. Elige otro día.';
  const t = ['Hola 🥳 Quiero reservar una mesa en El Taconazo 🌮', '', `Día: ${DIAS[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}/${d.getUTCFullYear()}`, `Hora: ${er.hora.value}`, `Personas: ${per}`, `Nombre: ${er.nombre.value.trim()}`];
  if (er.nota.value.trim()) t.push(`Nota: ${er.nota.value.trim()}`);
  manda(t.join('\n'));
};

/* el botón flotante no tapa el formulario de reserva (arriba sigue «Mi pedido») */
new IntersectionObserver(es => document.body.classList.toggle('en-reserva', es[0].isIntersecting)).observe(fr);

/* ---- vendedor ---- */
const v = C.vendedor; if (v.mostrar) {
  $$('[data-vendedor]').forEach(e => e.hidden = false);
  $$('[data-dueno]').forEach(a => a.href = `https://wa.me/${v.whatsapp}?text=${encodeURIComponent(`Hola ${v.nombre}, soy el dueño de El Taconazo y quiero esta web (${v.plan}): ${v.webUrl}`)}`);
}
guarda();
})();
