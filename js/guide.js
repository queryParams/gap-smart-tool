/* Руководство: текст берётся из GUIDE.md на GitHub при каждом открытии — одна версия на всё */
'use strict';
const REPO = 'queryParams/gap-smart-tool';
const RAW = `https://raw.githubusercontent.com/${REPO}/main/`;
const BLOB = `https://github.com/${REPO}/blob/main/`;
// куда ведут ссылки руководства на соседние файлы: то, что есть на сайте, — на сайт
const SITE = { 'INSTALL.md': 'index.html#install', 'README.md': 'index.html' };

const $ = s => document.querySelector(s);
const doc = $('#gdDoc'), tocL = $('#gdTocL'), toc = $('#gdToc'), tocB = $('#gdTocB');

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// якорь как на GitHub: строчные, без знаков препинания, пробелы — дефисы
const slug = t => t.trim().toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');

function href(u) {
  if (/^(https?:|mailto:|#)/.test(u)) return u;
  const file = u.split('#')[0];
  return SITE[file] || BLOB + u;
}
const src = u => /^https?:/.test(u) ? u : RAW + u.replace(/^\.\//, '');

function inline(t) {
  return t.split(/(`[^`]+`)/).map(part => {
    if (/^`[^`]+`$/.test(part)) return `<code>${esc(part.slice(1, -1))}</code>`;
    return esc(part)
      .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, a, u) => `<img src="${esc(src(u))}" alt="${a}" loading="lazy">`)
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, u) => `<a href="${esc(href(u))}">${a}</a>`)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  }).join('');
}

const indentOf = l => l.match(/^ */)[0].length;
const LI = /^( *)([-*+]|\d+[.)]) +(.*)$/;

// блоки: заголовки, абзацы, списки (с вложенностью по отступу), таблицы, картинки, цитаты, черта
function blocks(lines) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,4}) +(.+?) *#*$/))) { out.push({ h: m[1].length, text: m[2] }); i++; continue; }
    if (/^ *(-{3,}|\*{3,}) *$/.test(l)) { out.push({ hr: 1 }); i++; continue; }
    if ((m = l.match(/^ *!\[([^\]]*)\]\(([^)\s]+)\) *$/))) { out.push({ img: src(m[2]), alt: m[1] }); i++; continue; }
    if (/^ *\|/.test(l) && i + 1 < lines.length && /^ *\|? *:?-{2,}/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && /^ *\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      out.push({ table: [cells(rows[0]), ...rows.slice(2).map(cells)] });
      continue;
    }
    if (/^ *>/.test(l)) {
      const q = [];
      while (i < lines.length && /^ *>/.test(lines[i])) q.push(lines[i++].replace(/^ *> ?/, ''));
      out.push({ quote: blocks(q) });
      continue;
    }
    if ((m = l.match(LI))) {
      const base = m[1].length, ordered = /\d/.test(m[2]);
      const items = [];
      while (i < lines.length) {
        if (!lines[i].trim()) {
          const k = lines.findIndex((x, j) => j > i && x.trim());
          const nx = k < 0 ? null : lines[k].match(LI);
          if (!nx || nx[1].length !== base || /\d/.test(nx[2]) !== ordered) break;
          i = k;
        }
        const mm = lines[i].match(LI);
        if (!mm || mm[1].length !== base || /\d/.test(mm[2]) !== ordered) break;
        const pad = base + mm[2].length + 1;
        const body = [mm[3]];
        i++;
        while (i < lines.length) {
          const n = lines[i];
          if (!n.trim()) {
            const next = lines.slice(i + 1).find(x => x.trim());
            if (next !== undefined && indentOf(next) > base) { body.push(''); i++; continue; }
            break;
          }
          const nm = n.match(LI);
          if (nm && nm[1].length <= base) break;
          if (!nm && indentOf(n) <= base && body[body.length - 1] === '') break;
          body.push(indentOf(n) >= pad ? n.slice(pad) : n.trimStart());
          i++;
        }
        items.push(blocks(body));
      }
      out.push({ list: items, ordered });
      continue;
    }
    const p = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4} |\s*!\[|\s*\||\s*>|\s*(-{3,}|\*{3,})\s*$)/.test(lines[i]) && !LI.test(lines[i])) p.push(lines[i++].trim());
    out.push({ p: p.join(' ') });
  }
  return out;
}

const isTocList = b => b.list && b.list.every(it => it.length && it[0].p !== undefined && /^\[[^\]]+\]\(#[^)]+\)$/.test(it[0].p) && it.slice(1).every(isTocList));

const used = {};
function render(bs, heads) {
  return bs.map(b => {
    if (b.h) {
      let id = slug(b.text);
      if (used[id] !== undefined) id += '-' + (++used[id]); else used[id] = 0;
      if (b.h > 1 && b.h < 4) heads.push({ lvl: b.h, id, text: b.text.replace(/[*`]/g, '') });
      return `<h${b.h} id="${esc(id)}">${inline(b.text)}</h${b.h}>`;
    }
    if (b.hr) return '<hr>';
    if (b.img) return `<figure><img src="${esc(b.img)}" alt="${esc(b.alt)}" loading="lazy"></figure>`;
    if (b.table) return `<div class="gd-tw"><table><thead><tr>${b.table[0].map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${b.table.slice(1).map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (b.quote) return `<blockquote>${render(b.quote, heads)}</blockquote>`;
    if (b.list) {
      if (isTocList(b)) return '';
      const tag = b.ordered ? 'ol' : 'ul';
      return `<${tag}>${b.list.map(it => `<li>${it.length === 1 && it[0].p !== undefined ? inline(it[0].p) : render(it, heads)}</li>`).join('')}</${tag}>`;
    }
    return `<p>${inline(b.p)}</p>`;
  }).join('');
}

function show(md) {
  const heads = [];
  doc.innerHTML = render(blocks(md.replace(/\r/g, '').split('\n')), heads)
    + `<p class="gd-src">Руководство берётся со <a href="${BLOB}GUIDE.md">страницы проекта на GitHub</a> — здесь всегда его последняя версия.</p>`;
  tocL.innerHTML = heads.map(h => `<a class="l${h.lvl}" href="#${esc(h.id)}">${esc(h.text)}</a>`).join('');
  const h1 = doc.querySelector('h1');
  if (h1) document.title = h1.textContent + ' — руководство';
  if (location.hash) pin(document.getElementById(decodeURIComponent(location.hash.slice(1))));
  watchToc();
}

// картинки догружаются и сдвигают текст: держим выбранный раздел на месте, пока читатель сам не прокрутит
let pinned = null;
function pin(t) { pinned = t; if (t) t.scrollIntoView({ behavior: 'instant' }); }
doc.addEventListener('load', e => { if (pinned && e.target.tagName === 'IMG') pinned.scrollIntoView({ behavior: 'instant' }); }, true);
['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { pinned = null; }, { passive: true }));
addEventListener('hashchange', () => pin(document.getElementById(decodeURIComponent(location.hash.slice(1)))));

function watchToc() {
  const links = [...tocL.querySelectorAll('a')];
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-15% 0px -75% 0px' });
  links.forEach(a => { const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) obs.observe(t); });
  links.forEach(a => a.addEventListener('click', () => tocOpen(false)));
}

const tocOpen = on => { toc.classList.toggle('open', on); tocB.setAttribute('aria-expanded', on); };
tocB.onclick = () => tocOpen(!toc.classList.contains('open'));
// в PDF — со всеми картинками: ленивые догружаем до печати
const pdfB = $('#gdPdf');
pdfB.onclick = () => {
  const imgs = [...doc.querySelectorAll('img')];
  imgs.forEach(i => { i.loading = 'eager'; });
  pdfB.disabled = true; pdfB.classList.add('busy');
  Promise.all(imgs.map(i => i.decode().catch(() => {}))).then(() => {
    pdfB.disabled = false; pdfB.classList.remove('busy');
    window.print();
  });
};

fetch(RAW + 'GUIDE.md', { cache: 'no-cache' })
  .then(r => r.ok ? r.text() : Promise.reject(r.status))
  .then(show)
  .catch(() => {
    doc.innerHTML = `<div class="gd-fail"><h2>Не получилось загрузить руководство</h2><p>Проверьте интернет и обновите страницу. Или откройте его прямо на <a href="${BLOB}GUIDE.md">GitHub</a>.</p></div>`;
  });
