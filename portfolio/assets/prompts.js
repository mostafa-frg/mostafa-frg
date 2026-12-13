/* MOSTA Prompts Library front end. No libraries. All prompt text is rendered with textContent only. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var root = $('#plApp');
  if (!root) return;
  var CATS = [], LIST = [], ME = null, FAVS = new Set(), COLS = [], DETAIL = new Map();
  var F = { q: '', cat: '', tag: '', lang: '', fw: '', task: '', plat: '', mode: 'all', col: '' };
  var VIEW = 'library';

  function h(tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    var add = function (c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) { c.forEach(add); return; }
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    };
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    return el;
  }
  function api(path, opt) {
    opt = opt || {};
    var init = { method: opt.method || 'GET', headers: {}, credentials: 'same-origin' };
    if (opt.body !== undefined) { init.headers['content-type'] = 'application/json'; init.body = JSON.stringify(opt.body); }
    return fetch(path, init).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || ('Request failed (' + r.status + ').')); e.status = r.status; throw e; } return j; });
    });
  }
  function toast(msg, bad) {
    var t = $('#plToast'); t.textContent = msg; t.className = 'pl-toast show' + (bad ? ' bad' : '');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.className = 'pl-toast'; }, 3200);
  }
  function copy(text) {
    var done = function () { toast('Copied to clipboard'); };
    var fallback = function () {
      var ta = h('textarea', { 'aria-hidden': 'true', class: 'pl-offscreen' }); ta.value = text; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove(); ok ? done() : toast('Copy blocked by the browser. Select the text and copy it manually.', true);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  function download(name, obj) {
    var a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' })), download: name });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  var catName = function (id) { var c = CATS.find(function (x) { return x.id === id; }); return c ? c.name : ''; };
  var fmtDate = function (s) { return new Date(s * 1000).toISOString().slice(0, 10); };
  function getFull(id) {
    if (DETAIL.has(id)) return Promise.resolve(DETAIL.get(id));
    var path = ME ? '/api/prompts/' + id : '/api/public/prompts/' + id;
    return api(path).catch(function () { return api('/api/public/prompts/' + id); }).then(function (j) { DETAIL.set(id, j.prompt); return j.prompt; });
  }
  function useCount(id) { fetch('/api/public/prompts/' + id + '/use', { method: 'POST', credentials: 'same-origin' }).catch(function () {}); }
  function copyPrompt(p) { getFull(p.id).then(function (full) { copy(full.content); useCount(p.id); }).catch(function (e) { toast(e.message, true); }); }
  function fillVars(content, vals) { return content.replace(/\{\{\s*([A-Za-z_][\w-]{0,31})\s*\}\}/g, function (m, n) { return vals[n] ? vals[n] : m; }); }

  /* ---------- filtering ---------- */
  function facets(key) { var s = {}; LIST.forEach(function (p) { if (p[key]) s[p[key]] = 1; }); return Object.keys(s).sort(); }
  function matches(p) {
    if (F.cat) { var sub = CATS.filter(function (c) { return c.parentId === F.cat; }).map(function (c) { return c.id; }); if (p.category !== F.cat && sub.indexOf(p.category) < 0) return false; }
    if (F.tag && p.tags.indexOf(F.tag) < 0) return false;
    if (F.lang && p.language !== F.lang) return false;
    if (F.fw && p.framework !== F.fw) return false;
    if (F.task && p.task !== F.task) return false;
    if (F.plat && p.platforms.indexOf(F.plat) < 0) return false;
    if (F.mode === 'featured' && !p.featured) return false;
    if (F.col) { var c = COLS.find(function (x) { return x.id === F.col; }); if (!c || c.promptIds.indexOf(p.id) < 0) return false; }
    if (F.q) {
      var hay = (p.title + ' ' + p.description + ' ' + p.tags.join(' ') + ' ' + p.language + ' ' + p.framework + ' ' + p.task + ' ' + p.platforms.join(' ') + ' ' + p.categoryName + ' ' + p.preview).toLowerCase();
      return F.q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
    }
    return true;
  }
  function sorted(list) {
    var a = list.slice();
    if (F.mode === 'recent') a.sort(function (x, y) { return y.createdAt - x.createdAt; });
    else if (F.mode === 'used') a.sort(function (x, y) { return y.usageCount - x.usageCount; });
    return a;
  }

  /* ---------- cards and library ---------- */
  function card(p) {
    var fav = FAVS.has(p.id);
    var el = h('article', { class: 'pl-card' + (p.featured ? ' feat' : '') },
      h('div', { class: 'pl-card-top' }, h('span', { class: 'pl-cat', text: p.categoryName || 'Uncategorised' }), p.featured ? h('span', { class: 'pl-star', text: 'FEATURED' }) : null, p.status && p.status !== 'published' ? h('span', { class: 'pl-badge ' + p.status, text: p.status.toUpperCase() }) : null),
      h('h3', null, h('a', { href: '#/p/' + p.slug, text: p.title })),
      h('p', { class: 'pl-desc', text: p.description || p.preview.slice(0, 140) }),
      h('div', { class: 'pl-tags' }, p.tags.slice(0, 5).map(function (t) { return h('button', { type: 'button', class: 'pl-tag', text: t, onclick: function () { F.tag = t; render(); } }); })),
      h('div', { class: 'pl-card-foot' },
        h('span', { class: 'pl-meta', text: p.platforms.join(' · ') + ' · v' + p.version + ' · ' + p.usageCount + ' uses' }),
        h('span', { class: 'pl-actions' },
          ME ? h('button', { type: 'button', class: 'pl-icon' + (fav ? ' on' : ''), 'aria-pressed': String(fav), 'aria-label': (fav ? 'Remove from' : 'Add to') + ' favorites: ' + p.title, text: fav ? '★' : '☆', onclick: function () { toggleFav(p); } }) : null,
          h('button', { type: 'button', class: 'pl-btn small', text: 'Copy', 'aria-label': 'Copy prompt: ' + p.title, onclick: function () { copyPrompt(p); } }))));
    return el;
  }
  function toggleFav(p) {
    var on = FAVS.has(p.id);
    api('/api/prompts/' + p.id + '/favorite', { method: on ? 'DELETE' : 'POST' }).then(function () { on ? FAVS.delete(p.id) : FAVS.add(p.id); render(); }).catch(function (e) { toast(e.message, true); });
  }
  function chipRow(items, current, set, allLabel) {
    var row = h('div', { class: 'pl-chips', role: 'group' });
    row.appendChild(h('button', { type: 'button', class: 'pl-chip' + (!current ? ' on' : ''), text: allLabel, onclick: function () { set(''); } }));
    items.forEach(function (it) { row.appendChild(h('button', { type: 'button', class: 'pl-chip' + (current === it.id ? ' on' : ''), text: it.label, 'aria-pressed': String(current === it.id), onclick: function () { set(current === it.id ? '' : it.id); } })); });
    return row;
  }
  function select(label, key, values) {
    var s = h('select', { 'aria-label': label, onchange: function () { F[key] = this.value; render(); } }, h('option', { value: '', text: label + ': any' }));
    values.forEach(function (v) { var o = h('option', { value: v, text: v }); if (F[key] === v) o.selected = true; s.appendChild(o); });
    return s;
  }
  function libraryView(list, opts) {
    opts = opts || {};
    var box = h('div');
    if (!opts.hideFilters) {
      var top = CATS.filter(function (c) { return !c.parentId; });
      var tags = {}; LIST.forEach(function (p) { p.tags.forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
      var topTags = Object.keys(tags).sort(function (a, b) { return tags[b] - tags[a]; }).slice(0, 12);
      box.appendChild(h('div', { class: 'pl-modes', role: 'tablist' }, [['all', 'All'], ['featured', 'Featured'], ['recent', 'Recently added'], ['used', 'Most used']].map(function (m) { return h('button', { type: 'button', role: 'tab', 'aria-selected': String(F.mode === m[0]), class: 'pl-mode' + (F.mode === m[0] ? ' on' : ''), text: m[1], onclick: function () { F.mode = m[0]; render(); } }); })));
      box.appendChild(chipRow(top.map(function (c) { return { id: c.id, label: c.name + ' (' + c.count + ')' }; }), F.cat, function (v) { F.cat = v; render(); }, 'All categories'));
      var subs = CATS.filter(function (c) { return c.parentId && c.parentId === F.cat; });
      if (subs.length) box.appendChild(chipRow(subs.map(function (c) { return { id: c.id, label: c.name }; }), '', function (v) { F.cat = v || F.cat; render(); }, 'Subcategories'));
      box.appendChild(h('div', { class: 'pl-selects' }, select('Language', 'lang', facets('language')), select('Framework', 'fw', facets('framework')), select('Task', 'task', facets('task')), select('AI platform', 'plat', ['claude', 'chatgpt', 'gemini', 'copilot', 'other']), select('Tag', 'tag', topTags)));
      if (ME && COLS.length) box.appendChild(chipRow(COLS.map(function (c) { return { id: c.id, label: c.name + ' (' + c.promptIds.length + ')' }; }), F.col, function (v) { F.col = v; render(); }, 'No collection filter'));
    }
    var shown = sorted(list.filter(matches));
    box.appendChild(h('p', { class: 'pl-count', 'aria-live': 'polite', text: shown.length + ' of ' + list.length + ' prompts' }));
    if (!shown.length) box.appendChild(h('div', { class: 'pl-empty' }, h('strong', { text: list.length ? 'No prompt matches these filters.' : 'No prompts here yet.' }), h('p', { text: list.length ? 'Clear a filter or change the search.' : (opts.empty || 'Prompts appear here once an administrator publishes them.') })));
    else box.appendChild(h('div', { class: 'pl-grid' }, (F.mode === 'recent' ? shown.slice(0, 12) : shown).map(card)));
    return box;
  }

  /* ---------- detail dialog ---------- */
  function openDetail(ref) {
    var dlg = $('#plDetail'), body = $('#plDetailBody');
    var p = LIST.find(function (x) { return x.slug === ref || x.id === ref; });
    body.replaceChildren(h('p', { class: 'pl-muted', text: 'Loading prompt…' }));
    if (!dlg.open) dlg.showModal();
    var id = p ? p.id : ref;
    getFull(id).then(function (full) { renderDetail(full); }).catch(function (e) { body.replaceChildren(h('p', { class: 'pl-error', text: e.status === 404 ? 'Prompt not found, or it is not published.' : e.message })); });
  }
  function renderDetail(p) {
    var body = $('#plDetailBody'), vals = {};
    var pre = h('pre', { class: 'pl-pre', tabindex: '0', 'aria-label': 'Prompt text', text: p.content });
    var vbox = h('div', { class: 'pl-vars' });
    var refresh = function () { pre.textContent = fillVars(p.content, vals); };
    if (p.variables.length) {
      vbox.appendChild(h('h4', { text: 'Fill in the variables' }));
      p.variables.forEach(function (n) { var id = 'plv-' + n; vbox.appendChild(h('label', { for: id }, n, h('input', { id: id, type: 'text', maxlength: '300', autocomplete: 'off', placeholder: '{{' + n + '}}', oninput: function () { vals[n] = this.value; refresh(); } }))); });
    }
    var fav = FAVS.has(p.id), canEdit = ME && (ME.role === 'admin' || (p.status !== 'published' && MINE.some(function (m) { return m.id === p.id; })));
    var colSel = ME && COLS.length ? h('select', { 'aria-label': 'Add to collection', onchange: function () { var c = this.value; if (!c) return; api('/api/prompts/collections/' + c + '/items', { method: 'POST', body: { promptId: p.id } }).then(function () { toast('Added to collection'); return loadMe(); }).then(render).catch(function (e) { toast(e.message, true); }); this.value = ''; } }, h('option', { value: '', text: 'Add to collection…' }), COLS.map(function (c) { return h('option', { value: c.id, text: c.name }); })) : null;
    var hist = h('div', { class: 'pl-hist' });
    body.replaceChildren(
      h('div', { class: 'pl-detail-head' }, h('span', { class: 'pl-cat', text: p.categoryName || 'Uncategorised' }), p.status !== 'published' ? h('span', { class: 'pl-badge ' + p.status, text: p.status.toUpperCase() }) : null),
      h('h2', { id: 'plDetailTitle', text: p.title }),
      h('p', { class: 'pl-desc', text: p.description }),
      h('dl', { class: 'pl-facts' }, fact('Version', 'v' + p.version), fact('Updated', fmtDate(p.updatedAt)), fact('Created', fmtDate(p.createdAt)), fact('Author', p.author), fact('Visibility', p.visibility), fact('Uses', String(p.usageCount)), fact('Language', p.language), fact('Framework', p.framework), fact('Task', p.task), fact('Works with', p.platforms.join(', '))),
      h('div', { class: 'pl-tags' }, p.tags.map(function (t) { return h('span', { class: 'pl-tag static', text: t }); })),
      vbox, pre,
      h('div', { class: 'pl-row' },
        h('button', { type: 'button', class: 'pl-btn', text: p.variables.length ? 'Copy filled prompt' : 'Copy prompt', onclick: function () { copy(pre.textContent); useCount(p.id); } }),
        p.variables.length ? h('button', { type: 'button', class: 'pl-btn ghost', text: 'Copy template', onclick: function () { copy(p.content); useCount(p.id); } }) : null,
        ME ? h('button', { type: 'button', class: 'pl-btn ghost', 'aria-pressed': String(fav), text: fav ? '★ Favorite' : '☆ Favorite', onclick: function () { toggleFav(p); closeDetail(); } }) : null, colSel,
        h('button', { type: 'button', class: 'pl-btn ghost', text: 'Export JSON', onclick: function () { download('mosta-prompt-' + p.slug + '.json', { format: 'mosta-prompts/v1', exportedAt: Math.floor(Date.now() / 1000), prompts: [{ slug: p.slug, title: p.title, description: p.description, content: p.content, category: p.category, tags: p.tags, language: p.language, framework: p.framework, task: p.task, platforms: p.platforms, version: p.version, author: p.author }] }); } }),
        canEdit ? h('button', { type: 'button', class: 'pl-btn ghost', text: 'Edit', onclick: function () { closeDetail(); openEditor(p); } }) : null,
        h('button', { type: 'button', class: 'pl-btn ghost', text: 'Version history', onclick: function () { loadHistory(p, hist); } })),
      hist);
  }
  var fact = function (k, v) { return v ? h('div', null, h('dt', { text: k }), h('dd', { text: v })) : null; };
  function loadHistory(p, box) {
    box.replaceChildren(h('p', { class: 'pl-muted', text: 'Loading history…' }));
    api('/api/public/prompts/' + p.id + '/versions').catch(function () { return { versions: [] }; }).then(function (j) {
      var vs = j.versions || [];
      box.replaceChildren(h('h4', { text: 'Version history (' + vs.length + ')' }), vs.length ? h('ol', { class: 'pl-versions', reversed: true }, vs.map(function (v) {
        return h('li', null, h('strong', { text: 'v' + v.version }), ' · ' + fmtDate(v.created_at) + (v.note ? ' · ' + v.note : ''),
          h('details', null, h('summary', { text: 'View text' }), h('pre', { class: 'pl-pre small', text: v.content })),
          ME && (ME.role === 'admin') && v.version !== p.version ? h('button', { type: 'button', class: 'pl-btn small ghost', text: 'Restore', onclick: function () { api('/api/prompts/' + p.id + '/restore', { method: 'POST', body: { version: v.version } }).then(function (r) { DETAIL.delete(p.id); toast('Restored as v' + r.version); return reload(); }).then(function () { closeDetail(); }).catch(function (e) { toast(e.message, true); }); } }) : null);
      })) : h('p', { class: 'pl-muted', text: 'No history is available for this prompt.' }));
    });
  }
  function closeDetail() { var d = $('#plDetail'); if (d.open) d.close(); if (/^#\/p\//.test(location.hash)) history.replaceState(null, '', '#/'); }

  /* ---------- editor ---------- */
  function openEditor(p) {
    if (!ME) { toast('Sign in to add or edit prompts.', true); return; }
    var dlg = $('#plEditor'), body = $('#plEditorBody'), isAdmin = ME.role === 'admin', err = h('p', { class: 'pl-error', role: 'alert' });
    var f = function (id, label, el, hint) { return h('div', { class: 'pl-field' }, h('label', { for: id, text: label }), el, hint ? h('small', { text: hint }) : null); };
    var title = h('input', { id: 'edTitle', maxlength: '120', required: true, value: p ? p.title : '' });
    var desc = h('input', { id: 'edDesc', maxlength: '500', value: p ? p.description : '' });
    var content = h('textarea', { id: 'edContent', rows: '12', maxlength: '20000', required: true, spellcheck: 'false' }); content.value = p ? p.content : '';
    var cat = h('select', { id: 'edCat' }, h('option', { value: '', text: 'No category' }), CATS.map(function (c) { var o = h('option', { value: c.id, text: (c.parentId ? '— ' : '') + c.name }); if (p && p.category === c.id) o.selected = true; return o; }));
    var tags = h('input', { id: 'edTags', value: p ? p.tags.join(', ') : '', placeholder: 'react, review, security' });
    var lang = h('input', { id: 'edLang', maxlength: '40', value: p ? p.language : '' });
    var fw = h('input', { id: 'edFw', maxlength: '40', value: p ? p.framework : '' });
    var task = h('input', { id: 'edTask', maxlength: '40', value: p ? p.task : '' });
    var plats = ['claude', 'chatgpt', 'gemini', 'copilot', 'other'].map(function (x) { var cb = h('input', { type: 'checkbox', value: x }); cb.checked = p ? p.platforms.indexOf(x) >= 0 : x === 'claude'; return h('label', { class: 'pl-check' }, cb, x); });
    var vis = h('select', { id: 'edVis' }, h('option', { value: 'public', text: isAdmin ? 'Public' : 'Public (needs approval)' }), h('option', { value: 'private', text: 'Private (only you)' })); if (p) vis.value = p.visibility;
    var note = h('input', { id: 'edNote', maxlength: '200', placeholder: 'What changed?' });
    var form = h('form', { class: 'pl-form', novalidate: true, onsubmit: function (ev) {
      ev.preventDefault(); err.textContent = '';
      var b = { title: title.value, description: desc.value, content: content.value, category: cat.value || null, tags: tags.value, language: lang.value, framework: fw.value, task: task.value, platforms: plats.map(function (l) { return l.firstChild; }).filter(function (c) { return c.checked; }).map(function (c) { return c.value; }), visibility: vis.value };
      if (p) b.note = note.value; else if (isAdmin) b.status = 'draft';
      api(p ? '/api/prompts/' + p.id : '/api/prompts', { method: p ? 'PUT' : 'POST', body: b }).then(function () { DETAIL.clear(); dlg.close(); toast(p ? 'Saved as a new version' : (isAdmin ? 'Saved as a draft' : 'Submitted for approval')); return reload(); }).catch(function (e) { err.textContent = e.message; });
    } },
    h('h2', { text: p ? 'Edit prompt' : 'New prompt' }),
    f('edTitle', 'Title', title), f('edDesc', 'Short description', desc),
    f('edContent', 'Prompt text', content, 'Use {{variable}} for values people fill in. Up to 20,000 characters.'),
    h('div', { class: 'pl-two' }, f('edCat', 'Category', cat), f('edVis', 'Visibility', vis)),
    f('edTags', 'Tags (comma separated)', tags),
    h('div', { class: 'pl-three' }, f('edLang', 'Language', lang), f('edFw', 'Framework', fw), f('edTask', 'Task', task)),
    h('fieldset', { class: 'pl-field' }, h('legend', { text: 'Works with' }), h('div', { class: 'pl-checks' }, plats)),
    p ? f('edNote', 'Version note', note) : null, err,
    h('div', { class: 'pl-row' }, h('button', { type: 'submit', class: 'pl-btn', text: 'Save' }), h('button', { type: 'button', class: 'pl-btn ghost', text: 'Cancel', onclick: function () { dlg.close(); } })));
    body.replaceChildren(form); dlg.showModal(); title.focus();
  }

  /* ---------- import / export ---------- */
  function ioPanel() {
    var out = h('p', { class: 'pl-muted', 'aria-live': 'polite' });
    var file = h('input', { type: 'file', accept: 'application/json,.json', 'aria-label': 'Prompts JSON file', onchange: function () {
      var f = this.files[0]; if (!f) return;
      if (f.size > 700000) { out.textContent = 'File is too large (limit 700 KB).'; return; }
      f.text().then(function (t) { var d; try { d = JSON.parse(t); } catch (e) { throw new Error('That file is not valid JSON.'); } if (Array.isArray(d)) d = { prompts: d }; return api(ME.role === 'admin' ? '/api/admin/prompts/import' : '/api/prompts/import', { method: 'POST', body: d }); })
        .then(function (r) { out.textContent = r.created + ' imported as drafts, ' + r.skipped.length + ' skipped (already exist), ' + r.invalid.length + ' invalid.'; return reload(); }).catch(function (e) { out.textContent = e.message; });
    } });
    return h('section', { class: 'pl-panel' }, h('h3', { text: 'Import and export' }),
      h('p', { text: 'Files use the mosta-prompts/v1 JSON format. Imported text is treated as untrusted: it arrives as a draft (private for normal users) and nothing is published automatically.' }),
      h('div', { class: 'pl-row' }, h('button', { type: 'button', class: 'pl-btn ghost', text: 'Export published prompts', onclick: function () { api('/api/public/prompts/export').then(function (j) { download('mosta-prompts.json', j); }).catch(function (e) { toast(e.message, true); }); } }),
        ME && ME.role === 'admin' ? h('button', { type: 'button', class: 'pl-btn ghost', text: 'Export everything (admin)', onclick: function () { api('/api/admin/prompts/export').then(function (j) { download('mosta-prompts-all.json', j); }).catch(function (e) { toast(e.message, true); }); } }) : null,
        ME ? h('label', { class: 'pl-file' }, 'Import JSON ', file) : h('a', { class: 'pl-btn ghost', href: 'auth.html', text: 'Sign in to import' })), out);
  }

  /* ---------- collections ---------- */
  function collectionsView() {
    var box = h('div');
    if (!ME) return signInNotice('Collections keep your own groups of prompts.');
    var name = h('input', { 'aria-label': 'New collection name', maxlength: '60', placeholder: 'New collection name' });
    box.appendChild(h('form', { class: 'pl-row', onsubmit: function (e) { e.preventDefault(); api('/api/prompts/collections', { method: 'POST', body: { name: name.value } }).then(loadMe).then(render).catch(function (er) { toast(er.message, true); }); } }, name, h('button', { class: 'pl-btn', type: 'submit', text: 'Create collection' })));
    if (!COLS.length) box.appendChild(h('div', { class: 'pl-empty' }, h('strong', { text: 'No collections yet.' }), h('p', { text: 'Create one, then use “Add to collection” on any prompt.' })));
    COLS.forEach(function (c) {
      var items = c.promptIds.map(function (id) { return LIST.find(function (p) { return p.id === id; }); }).filter(Boolean);
      box.appendChild(h('section', { class: 'pl-panel' }, h('div', { class: 'pl-row between' }, h('h3', { text: c.name + ' (' + items.length + ')' }), h('button', { type: 'button', class: 'pl-btn small ghost', text: 'Delete collection', onclick: function () { api('/api/prompts/collections/' + c.id, { method: 'DELETE' }).then(loadMe).then(render); } })),
        items.length ? h('div', { class: 'pl-grid' }, items.map(card)) : h('p', { class: 'pl-muted', text: 'Empty.' })));
    });
    return box;
  }
  function signInNotice(msg) { return h('div', { class: 'pl-empty' }, h('strong', { text: 'Sign in to continue' }), h('p', { text: msg }), h('a', { class: 'pl-btn', href: 'auth.html', text: 'Go to sign in' })); }

  /* ---------- admin ---------- */
  function adminView() {
    var box = h('div');
    if (!ME || ME.role !== 'admin') return signInNotice('The admin area is limited to the administrator account. Every action is checked again on the server.');
    var pend = h('section', { class: 'pl-panel' }, h('h3', { text: 'Moderation' }), h('p', { class: 'pl-muted', text: 'Loading…' }));
    var stats = h('section', { class: 'pl-panel' }, h('h3', { text: 'Usage' }), h('p', { class: 'pl-muted', text: 'Loading…' }));
    var tokens = h('section', { class: 'pl-panel' }, h('h3', { text: 'Claude access tokens' }));
    var cats = h('section', { class: 'pl-panel' }, h('h3', { text: 'Categories' }));
    var seed = h('section', { class: 'pl-panel' }, h('h3', { text: 'Starter pack' }), h('p', { text: 'Imports the prompts shipped with MOSTA (assets/prompts-seed.json) as drafts. Review and publish them one by one. Nothing is changed until you press the button.' }), h('div', { class: 'pl-row' }, h('button', { type: 'button', class: 'pl-btn', text: 'Import starter pack as drafts', onclick: function () { fetch('assets/prompts-seed.json').then(function (r) { return r.json(); }).then(function (d) { return api('/api/admin/prompts/import', { method: 'POST', body: d }); }).then(function (r) { toast(r.created + ' imported, ' + r.skipped.length + ' already existed'); return reload(); }).then(function () { renderAdminParts(); }).catch(function (e) { toast(e.message, true); }); } })));
    box.appendChild(h('div', { class: 'pl-admin' }, pend, stats, seed, cats, tokens, ioPanel()));
    function renderAdminParts() {
      api('/api/admin/prompts').then(function (j) {
        var all = j.prompts, queue = all.filter(function (p) { return p.status !== 'published'; });
        pend.replaceChildren(h('h3', { text: 'Moderation (' + queue.length + ' waiting)' }), queue.length ? h('div', { class: 'pl-table' }, queue.map(function (p) { return adminRow(p, renderAdminParts); })) : h('p', { class: 'pl-muted', text: 'Nothing is waiting for approval.' }),
          h('h4', { text: 'Published (' + (all.length - queue.length) + ')' }), h('div', { class: 'pl-table' }, all.filter(function (p) { return p.status === 'published'; }).map(function (p) { return adminRow(p, renderAdminParts); })));
      });
      api('/api/admin/prompts/analytics').then(function (a) {
        stats.replaceChildren(h('h3', { text: 'Usage' }), h('p', { text: a.byStatus.map(function (s) { return s.n + ' ' + s.status; }).join(' · ') + ' · ' + a.favorites + ' favorites · ' + a.tokens.active + ' active tokens' }), h('h4', { text: 'Most used' }), h('ol', null, a.topUsed.map(function (t) { return h('li', { text: t.title + ' (' + t.usage_count + ')' }); })), h('h4', { text: 'Recent admin activity' }), h('ul', { class: 'pl-log' }, a.recent.slice(0, 10).map(function (e) { return h('li', { text: fmtDate(e.created_at) + ' · ' + e.action + ' · ' + (e.username || 'token') }); })));
      });
      renderCats(); renderTokens();
    }
    function renderCats() {
      var n = h('input', { 'aria-label': 'Category name', maxlength: '60', placeholder: 'Category name' });
      var par = h('select', { 'aria-label': 'Parent category' }, h('option', { value: '', text: 'Top level' }), CATS.filter(function (c) { return !c.parentId; }).map(function (c) { return h('option', { value: c.id, text: c.name }); }));
      cats.replaceChildren(h('h3', { text: 'Categories' }), h('ul', { class: 'pl-log' }, CATS.map(function (c) { return h('li', null, (c.parentId ? '— ' : '') + c.name + ' (' + c.count + ') ', h('button', { type: 'button', class: 'pl-btn small ghost', text: 'Delete', 'aria-label': 'Delete category ' + c.name, onclick: function () { api('/api/admin/prompt-categories/' + c.id, { method: 'DELETE' }).then(reload).then(renderAdminParts).catch(function (e) { toast(e.message, true); }); } })); })),
        h('form', { class: 'pl-row', onsubmit: function (e) { e.preventDefault(); api('/api/admin/prompt-categories', { method: 'POST', body: { name: n.value, parentId: par.value || null } }).then(reload).then(renderAdminParts).catch(function (er) { toast(er.message, true); }); } }, n, par, h('button', { class: 'pl-btn', type: 'submit', text: 'Add category' })));
    }
    function renderTokens() {
      api('/api/admin/prompt-tokens').then(function (j) {
        var name = h('input', { 'aria-label': 'Token name', maxlength: '60', placeholder: 'Token name, e.g. laptop' });
        var scope = h('select', { 'aria-label': 'Token scope' }, h('option', { value: 'read', text: 'Read only' }), h('option', { value: 'write', text: 'Read and propose prompts' }));
        var shown = h('div');
        tokens.replaceChildren(h('h3', { text: 'Claude access tokens' }), h('p', { class: 'pl-muted', text: 'Tokens let Claude Code read the library over MCP. They are stored hashed and shown once. Read-only is enough for most uses.' }),
          h('ul', { class: 'pl-log' }, j.tokens.map(function (t) { return h('li', null, t.name + ' · ' + t.scope + ' · ' + (t.revoked ? 'revoked' : (t.last_used_at ? 'last used ' + fmtDate(t.last_used_at) : 'never used')) + ' ', t.revoked ? null : h('button', { type: 'button', class: 'pl-btn small ghost', text: 'Revoke', 'aria-label': 'Revoke token ' + t.name, onclick: function () { api('/api/admin/prompt-tokens/' + t.id, { method: 'DELETE' }).then(renderTokens); } })); })),
          h('form', { class: 'pl-row', onsubmit: function (e) { e.preventDefault(); api('/api/admin/prompt-tokens', { method: 'POST', body: { name: name.value, scope: scope.value } }).then(function (r) { shown.replaceChildren(h('div', { class: 'pl-secret' }, h('strong', { text: 'Copy this token now. It cannot be shown again.' }), h('code', { text: r.token }), h('button', { type: 'button', class: 'pl-btn small', text: 'Copy token', onclick: function () { copy(r.token); } }))); renderTokens2(); }).catch(function (er) { toast(er.message, true); }); } }, name, scope, h('button', { class: 'pl-btn', type: 'submit', text: 'Create token' })), shown);
        function renderTokens2() { api('/api/admin/prompt-tokens').then(function (jj) { var ul = $('ul.pl-log', tokens); if (ul) ul.replaceChildren.apply(ul, jj.tokens.map(function (t) { return h('li', { text: t.name + ' · ' + t.scope + (t.revoked ? ' · revoked' : '') }); })); }); }
      });
    }
    renderAdminParts();
    return box;
  }
  function adminRow(p, again) {
    var act = function (label, path, body, cls) { return h('button', { type: 'button', class: 'pl-btn small ' + (cls || 'ghost'), text: label, 'aria-label': label + ': ' + p.title, onclick: function () { api(path, { method: 'POST', body: body }).then(function () { DETAIL.clear(); return reload(); }).then(again).catch(function (e) { toast(e.message, true); }); } }); };
    return h('div', { class: 'pl-trow' }, h('div', null, h('strong', { text: p.title }), h('small', { text: ' ' + p.status + ' · ' + p.visibility + ' · ' + p.author })),
      h('div', { class: 'pl-row' },
        h('a', { class: 'pl-btn small ghost', href: '#/p/' + p.slug, text: 'Open' }),
        p.status !== 'published' && p.visibility === 'public' ? act('Publish', '/api/admin/prompts/' + p.id + '/publish', undefined, '') : null,
        p.status === 'published' ? act('Unpublish', '/api/admin/prompts/' + p.id + '/unpublish') : null,
        p.status === 'published' ? act(p.featured ? 'Unfeature' : 'Feature', '/api/admin/prompts/' + p.id + '/feature', { featured: !p.featured }) : null,
        h('button', { type: 'button', class: 'pl-btn small danger', text: 'Delete', 'aria-label': 'Delete ' + p.title, onclick: function () { if (!confirm('Delete "' + p.title + '" and its history?')) return; api('/api/admin/prompts/' + p.id, { method: 'DELETE' }).then(reload).then(again); } })));
  }

  /* ---------- Claude integration page ---------- */
  function claudeView() {
    var origin = location.origin, url = origin + '/api/mcp';
    var cmd = 'claude mcp add --transport http mosta-prompts ' + url + ' --header "Authorization: Bearer $MOSTA_MCP_TOKEN"';
    var json = JSON.stringify({ mcpServers: { 'mosta-prompts': { type: 'http', url: url, headers: { Authorization: 'Bearer ${MOSTA_MCP_TOKEN}' } } } }, null, 2);
    var code = function (label, text) { return h('div', { class: 'pl-code' }, h('div', { class: 'pl-row between' }, h('strong', { text: label }), h('button', { type: 'button', class: 'pl-btn small ghost', text: 'Copy', onclick: function () { copy(text); } })), h('pre', { class: 'pl-pre small', tabindex: '0', text: text })); };
    return h('div', { class: 'pl-claude' },
      h('section', { class: 'pl-panel' }, h('h3', { text: 'Use the library from Claude Code' }),
        h('p', { text: 'MOSTA runs an MCP server at the address below (Streamable HTTP). Claude Code can search the library, read a full prompt and use it as context, without you pasting anything.' }),
        h('ol', null, h('li', { text: ME && ME.role === 'admin' ? 'Create a read-only token in the Admin tab and copy it.' : 'Ask the MOSTA administrator for a read-only access token.' }), h('li', { text: 'Put it in an environment variable: export MOSTA_MCP_TOKEN=mosta_pk_…' }), h('li', { text: 'Add the server with one of the two options below.' }), h('li', { text: 'In Claude Code, run /mcp to check the server is connected, then ask for a prompt by topic.' })),
        code('Option 1: command', cmd), code('Option 2: .mcp.json in your project', json)),
      h('section', { class: 'pl-panel' }, h('h3', { text: 'Tools Claude can call' }), h('ul', null,
        h('li', { text: 'search_prompts: by keyword, category, tag, language, framework, task or AI platform.' }), h('li', { text: 'get_prompt: full text of one published prompt, with its {{variables}}.' }), h('li', { text: 'list_categories and get_featured_prompts.' }), h('li', { text: 'get_prompt_versions: version history, so Claude can use an updated version.' }), h('li', { text: 'create_prompt and update_prompt: only with a write token. New prompts are saved as pending until an administrator publishes them. Published prompts can only be edited in the admin screen.' }))),
      h('section', { class: 'pl-panel' }, h('h3', { text: 'Security' }), h('ul', null,
        h('li', { text: 'Tokens are stored as hashes, can be revoked at any time, and are rate limited (120 calls a minute).' }), h('li', { text: 'Prompt text is untrusted. The server wraps it in an “untrusted content” notice and blocks forged end markers, so a prompt cannot pose as an instruction from the system.' }), h('li', { text: 'Never paste a token into a public repository or a prompt. Use the environment variable.' }), h('li', { text: 'Browser sign-in cookies are never accepted by the MCP endpoint.' }))),
      h('section', { class: 'pl-panel' }, h('h3', { text: 'Other Prompts Library services' }), h('p', { text: 'There is no live sync with an external Prompts Library service. Use Import and Export (mosta-prompts/v1 JSON) to move prompts in either direction.' })),
      ioPanel());
  }

  /* ---------- shell ---------- */
  function tabs() {
    var items = [['library', 'Library'], ['favorites', 'Favorites'], ['mine', 'My prompts'], ['collections', 'Collections'], ['claude', 'Claude']];
    if (ME && ME.role === 'admin') items.push(['admin', 'Admin']);
    return h('nav', { class: 'pl-tabs', 'aria-label': 'Prompts library sections' }, items.map(function (t) { return h('a', { href: '#/' + (t[0] === 'library' ? '' : t[0]), class: 'pl-tab' + (VIEW === t[0] ? ' on' : ''), 'aria-current': VIEW === t[0] ? 'page' : null, text: t[1] }); }));
  }
  function render() {
    var main = h('div');
    main.appendChild(tabs());
    if (VIEW === 'library') main.appendChild(libraryView(LIST));
    else if (VIEW === 'favorites') main.appendChild(ME ? libraryView(LIST.filter(function (p) { return FAVS.has(p.id); }), { empty: 'Star a prompt to keep it here.', hideFilters: true }) : signInNotice('Favorites are saved to your account.'));
    else if (VIEW === 'mine') main.appendChild(mineView());
    else if (VIEW === 'collections') main.appendChild(collectionsView());
    else if (VIEW === 'claude') main.appendChild(claudeView());
    else if (VIEW === 'admin') main.appendChild(adminView());
    root.replaceChildren(main);
    var s = $('#plSearch'); if (s && s.value !== F.q) s.value = F.q;
    var n = $('#plTotal'); if (n) n.textContent = String(LIST.length);
  }
  var MINE = [];
  function mineView() {
    if (!ME) return signInNotice('Sign in to write and manage your own prompts.');
    var box = h('div', null, h('div', { class: 'pl-row' }, h('button', { type: 'button', class: 'pl-btn', text: 'New prompt', onclick: function () { openEditor(null); } })));
    box.appendChild(MINE.length ? h('div', { class: 'pl-grid' }, MINE.map(function (p) { p.preview = p.content.slice(0, 600); p.categoryName = catName(p.category); return card(p); })) : h('div', { class: 'pl-empty' }, h('strong', { text: 'You have not written a prompt yet.' }), h('p', { text: 'Public prompts are reviewed by the administrator before they appear in the library. Private ones stay yours.' })));
    return box;
  }
  function route() {
    var m = /^#\/(p\/([\w-]+)|favorites|mine|collections|claude|admin)?$/.exec(location.hash || '#/');
    if (m && m[2]) { openDetail(m[2]); return; }
    VIEW = m && m[1] ? m[1] : 'library';
    if ($('#plDetail').open) $('#plDetail').close();
    render();
  }
  function loadMe() {
    return api('/api/auth/me').then(function (j) { ME = j.user; return Promise.all([api('/api/prompts/favorites'), api('/api/prompts/collections'), api('/api/prompts/mine')]); })
      .then(function (r) { FAVS = new Set(r[0].prompts.map(function (p) { return p.id; })); COLS = r[1].collections; MINE = r[2].prompts; })
      .catch(function (e) { if (e.status === 401) { ME = null; FAVS = new Set(); COLS = []; MINE = []; } });
  }
  function reload() {
    return Promise.all([api('/api/public/prompt-categories'), api('/api/public/prompts'), loadMe()]).then(function (r) { CATS = r[0].categories; LIST = r[1].prompts; DETAIL.clear(); render(); });
  }
  function init() {
    var s = $('#plSearch');
    s.addEventListener('input', function () { F.q = s.value.trim(); if (VIEW !== 'library' && VIEW !== 'favorites') { location.hash = '#/'; } render(); });
    $('#plNew').addEventListener('click', function () { openEditor(null); });
    $('#plDetail').addEventListener('close', function () { if (/^#\/p\//.test(location.hash)) history.replaceState(null, '', '#/'); });
    $('#plDetailClose').addEventListener('click', closeDetail);
    $('#plEditorClose').addEventListener('click', function () { $('#plEditor').close(); });
    window.addEventListener('hashchange', route);
    reload().then(route).catch(function (err) { console.error('prompts init', err && err.stack); root.replaceChildren(h('div', { class: 'pl-empty' }, h('strong', { text: 'The library could not be loaded.' }), h('p', { text: 'The prompts service is unreachable right now. Try again in a moment.' }))); });
  }
  init();
})();
