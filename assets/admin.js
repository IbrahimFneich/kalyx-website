// The Kalyx "Our work" admin: the cases, the three picks on Home and the client list.
// The preview is the real pages: the site generator wrote them into this page as templates with @@marks@@,
// and fill() puts the form's text where the marks are. Open admin/?selftest to compare them with the built site.
(() => {
  const root = document.documentElement;
  const boot = JSON.parse(document.getElementById("kx-data").textContent);
  const LOCAL = root.dataset.mode === "local";       // served by admin.py: saving writes the content files
  const TOKEN = root.dataset.token || "";
  const DRAFT = "kalyx-admin-draft";                  // where a draft lives when there is no server to save to
  const T = boot.templates;
  const L = boot.labels;
  const LANGS = ["en", "ar"];
  const LANGUAGE = { en: "English", ar: "Arabic" };
  const QUOTED = new RegExp(boot.quoted);

  const $ = (selector, node = document) => node.querySelector(selector);
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const attr = (text) => esc(text).replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
  const fill = (template, values) => template.replace(/@@(\w+)@@/g, (mark, key) => (key in values ? values[key] : mark));

  // ---- state
  let saved = boot.state;                             // what the site shows now
  let doc = clone(saved);                             // what the form holds
  if (!LOCAL) {
    try {
      const draft = JSON.parse(localStorage.getItem(DRAFT));
      if (draft && draft.doc && Array.isArray(draft.doc.cases) && draft.doc.cases.length) doc = draft.doc;
    } catch { /* no draft, or one this page cannot read */ }
  }
  let view = { kind: "case", id: doc.cases[0].id };   // or { kind: "home" } or { kind: "clients" }
  let errors = [];                                    // from the last save: [{ where, field, title, message }]
  let flash = "";                                     // one line in the bar, until the next change
  let busy = false;
  let asking = false;                                 // the "delete this case?" question is open
  const typedSlug = new Set();                        // new cases whose address was typed by hand
  const look = { page: "case", lang: "en", width: "phone" };

  const list = $("#list"), main = $("#main"), side = $("#preview"), status = $("#status"), note = $("#note"), saveButton = $("#save");

  const isNew = (item) => !saved.cases.some((other) => other.id === item.id);
  const current = () => doc.cases.find((item) => item.id === view.id);
  const shown = (state) => {                          // the cases a visitor sees, each with its number on the site
    let number = 0;
    return state.cases.filter((item) => !item.hidden).map((item) => ({ ...item, number: ++number }));
  };
  const blanks = (item) => LANGS.reduce((count, lang) => Math.max(count,
    boot.fields.reduce((sum, key) => sum + (item[lang][key].match(/\[[^\]]+\]/g) || []).length, 0)), 0);
  const nameOf = (item) => item.en.name.trim() || item.ar.name.trim() || "New case";

  // ---- the lines "Operations; Digital Solutions" and "Consulting and implementation", written from the ticks
  function written(kind, lang, ids) {
    if (kind === "areas") {
      const names = ids.map((id) => boot.areas.find((area) => area.id === id)[lang]);
      if (lang === "en" || names.length < 2) return names.join("; ");
      return `${names.slice(0, -1).join("، ")}، و${names[names.length - 1]}`;
    }
    const names = [...ids].sort((a, b) => a - b).map((id) => boot.levels.find((level) => level.id === id)[lang]);
    if (lang === "en") {
      const words = names.map((name, i) => (i ? name.toLowerCase() : name));
      return words.length < 3 ? words.join(" and ") : `${words.slice(0, -1).join(", ")}, and ${words[words.length - 1]}`;
    }
    const words = names.map((name) => name.replace(/^ال/, ""));
    return words.length < 2 ? words.join("") : `${words.slice(0, -1).join("، ")} و${words[words.length - 1]}`;
  }

  // ---- the real pages, filled in
  const t = (lang, text) => esc(text).replace(/\[[^\]]+\]/g, (blank) => fill(T[lang].slot, { text: blank }));
  function caseValues(lang, item) {
    const values = { slug: attr(item.slug), number: String(item.number), areas: item.areas.join(" ") };
    boot.fields.forEach((key) => { values[key] = t(lang, item[lang][key]); });
    return values;
  }
  function testimonialRow(lang, text) {
    if (!text) return "";
    const match = text.match(QUOTED);
    const [quote, who] = match ? [match[1], match[2]] : [text, ""];
    const caption = who ? fill(T[lang].caption, { who: t(lang, who) }) : "";
    return fill(T[lang].testimonialRow, { figure: fill(T[lang].figure, { quote: t(lang, quote), caption }) });
  }
  function casePage(state, lang, id) {
    const cases = shown(state);
    const at = cases.findIndex((item) => item.id === id);
    const item = cases[at], before = cases[(at - 1 + cases.length) % cases.length], after = cases[(at + 1) % cases.length];
    return fill(T[lang].casePage, {
      ...caseValues(lang, item),
      title: attr(item[lang].name + T[lang].titleSuffix),
      description: attr(item[lang].challenge),
      testimonialRow: testimonialRow(lang, item[lang].testimonial),
      prevSlug: attr(before.slug), prevName: t(lang, before[lang].name),
      nextSlug: attr(after.slug), nextName: t(lang, after[lang].name),
    });
  }
  function workPage(state, lang) {
    const rows = shown(state).map((item) => fill(T[lang].row, caseValues(lang, item))).join("");
    const groups = state.clients.map((group) => fill(T[lang].factRow, { label: t(lang, group[lang].sector), value: t(lang, group[lang].names) }));
    const clients = groups.length ? fill(T[lang].clientsList, { rows: groups.join("") }) : T[lang].clientsBlank;
    return fill(T[lang].workPage, { rows, clients });
  }
  function homePage(state, lang) {
    const cases = shown(state);
    const cards = state.selected.map((id) => cases.find((item) => item.id === id)).filter(Boolean)
      .map((item) => fill(T[lang].card, caseValues(lang, item))).join("");
    return fill(T[lang].homePage, { cards });
  }

  // ---- the list
  function drawList() {
    let number = 0;
    const rows = doc.cases.map((item) => {
      const marks = [];
      if (item.hidden) marks.push("Hidden");
      else if (doc.selected.includes(item.id)) marks.push("On Home");
      if (isNew(item)) marks.push(LOCAL ? "Not saved yet" : "Draft");
      const open = blanks(item);
      if (open) marks.push(`${open} blank${open > 1 ? "s" : ""}`);
      const here = view.kind === "case" && view.id === item.id ? ' aria-current="true"' : "";
      return `<li><button type="button" class="ad-row${item.hidden ? " off" : ""}" data-act="open" data-id="${item.id}"${here}>`
        + `<span class="num">${item.hidden ? "" : ++number}</span><span class="ad-name">${esc(nameOf(item))}</span>`
        + `<span class="ad-meta">${esc(marks.join(" · ") || item.en.areasText)}</span></button></li>`;
    }).join("");
    const picked = doc.selected.map((id) => doc.cases.find((item) => item.id === id)).filter(Boolean).map(nameOf).join(", ");
    const sectors = doc.clients.length ? `${doc.clients.length} sector${doc.clients.length > 1 ? "s" : ""}` : "Still the blank from the copy";
    const plain = (kind, name, meta) => `<li><button type="button" class="ad-row plain" data-act="open-${kind}"`
      + `${view.kind === kind ? ' aria-current="true"' : ""}><span class="ad-name">${esc(name)}</span><span class="ad-meta">${esc(meta)}</span></button></li>`;
    list.innerHTML = `<h2 class="ad-h">Cases</h2><ol class="ad-rows">${rows}</ol>`
      + `<div class="ad-add"><button type="button" class="btn btn-ghost btn-small" data-act="add">${boot.icons.plus}Add a case</button></div>`
      + `<h2 class="ad-h">Also on the site</h2><ul class="ad-rows">${plain("home", `${L.home} on Home`, picked)}${plain("clients", L.clients, sectors)}</ul>`;
  }

  // ---- the form
  const back = `<button type="button" class="ad-back" data-act="back">${boot.icons.back}All cases</button>`;
  function control(lang, value, rows, data) {       // rows 0: one line that cannot wrap; else a field that grows with its text
    const common = `${data} lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}" placeholder="${lang === "ar" ? "بالعربية" : "In English"}"`;
    return rows ? `<textarea ${common} rows="${rows}">${esc(value)}</textarea>` : `<input type="text" ${common} value="${attr(value)}">`;
  }
  function pair(item, key, label, rows) {
    return `<div class="ad-pair">${LANGS.map((lang) => `<div>`
      + control(lang, item[lang][key], rows, `data-f="${lang}.${key}" aria-label="${attr(label)}, ${LANGUAGE[lang]}"`)
      + `<p class="err" data-e="${lang}.${key}" hidden></p></div>`).join("")}</div>`;
  }
  const group = (label, hint, body) => `<section class="ad-group"><h2 class="ad-label">${esc(label)}`
    + `${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</h2>${body}</section>`;
  function ticks(item, kind, options) {
    const boxes = options.map((option) => `<label class="ad-check"><input type="checkbox" data-pick="${kind}" value="${option.id}"`
      + `${item[kind].includes(option.id) ? " checked" : ""}>${esc(option.en)}</label>`).join("");
    return `<div class="ad-checks${options.length === 3 ? " three" : ""}" role="group" aria-label="${attr(L[kind])}">${boxes}</div>`
      + `<p class="err" data-e="${kind}" hidden></p><p class="ad-sub">As written on the site</p>${pair(item, `${kind}Text`, `${L[kind]}, as written on the site`, 1)}`;
  }
  function problemsBox() {
    if (!errors.length) return "";
    const lines = errors.map((error, i) => `<li><button type="button" class="ad-linkbtn" data-act="go" data-i="${i}">`
      + `${esc(error.title)}</button>: ${esc(error.message)}</li>`).join("");
    return `<div class="status bad ad-errors" role="alert"><p>Not saved. ${errors.length === 1 ? "One thing" : `${errors.length} things`} to fix first:</p><ul>${lines}</ul></div>`;
  }

  function caseForm(item) {
    const cases = shown(doc);
    const live = cases.find((other) => other.id === item.id);
    const at = doc.cases.indexOf(item);
    const onSite = saved.cases.some((other) => other.id === item.id && !other.hidden);
    const place = isNew(item) ? `New: it will be ${L.case.toLowerCase()} ${live ? live.number : ""} on the site` : `${L.case} ${live ? live.number : ""} on the site`;
    const where = [item.hidden ? "Hidden: not listed, and it has no page" : place,
      onSite ? `<a href="../en/work/${attr(item.slug)}.html" target="_blank" rel="noopener">/work/${esc(item.slug)}.html</a>` : ""]
      .filter(Boolean).join(" · ");
    const lastShown = !item.hidden && cases.length === 1;
    const actions = asking
      ? `<p class="ad-confirm">Delete "${esc(nameOf(item))}"? Its page and its row on Our work go with it.</p>`
        + `<button type="button" class="ad-btn danger" data-act="delete-yes">Delete it</button><button type="button" class="ad-btn" data-act="delete-no">Keep it</button>`
      : `<button type="button" class="ad-btn" data-act="up"${at === 0 ? " disabled" : ""}>Move up</button>`
        + `<button type="button" class="ad-btn" data-act="down"${at === doc.cases.length - 1 ? " disabled" : ""}>Move down</button>`
        + `<button type="button" class="ad-btn" data-act="hide"${lastShown ? " disabled" : ""}>${item.hidden ? "Show on the site" : "Hide from the site"}</button>`
        + `<button type="button" class="ad-btn danger" data-act="delete"${lastShown ? " disabled" : ""}>Delete</button>`;
    const address = isNew(item) ? group("Page address", "Made from the English name. It cannot change once the case is saved.",
      `<div class="ad-slug"><span>/work/</span><input type="text" data-slug value="${attr(item.slug)}" aria-label="Page address" autocapitalize="none" spellcheck="false"><span>.html</span></div>`
      + `<p class="err" data-e="slug" hidden></p>`) : "";
    return `<div class="ad-inner">${back}<header class="ad-head"><h1 class="ruled" id="title">${esc(nameOf(item))}</h1>`
      + `<p class="ad-where">${where}</p><div class="ad-actions">${actions}</div></header>${problemsBox()}`
      + `<p class="ad-tip">Not known yet? Write it in [square brackets], such as [client name]. The site marks it as a blank to fill.</p>`
      + `<div class="ad-form"><div class="ad-langs" aria-hidden="true"><span>English</span><span lang="ar">العربية</span></div>`
      + group("Name", "", pair(item, "name", "Name", 0))
      + address
      + group(L.areas, "The filter on Our work uses these", ticks(item, "areas", boot.areas))
      + group(L.levels, "", ticks(item, "levels", boot.levels))
      + group(L.resultLine, "On the Our work list and on Home", pair(item, "resultLine", L.resultLine, 1))
      + group(L.client, "", pair(item, "client", L.client, 1))
      + group(L.challenge, "Also the line search engines show", pair(item, "challenge", L.challenge, 3))
      + group(L.delivered, "", pair(item, "delivered", L.delivered, 3))
      + group(L.result, "", pair(item, "result", L.result, 3))
      + group(L.testimonial, 'Optional. Write it as "the quote" - name and title', pair(item, "testimonial", L.testimonial, 3))
      + `</div></div>`;
  }

  function homeForm() {
    const cases = shown(doc);
    const names = ["First card", "Second card", "Third card"];
    const selects = names.map((name, i) => {
      const options = cases.map((item) => `<option value="${item.id}"${doc.selected[i] === item.id ? " selected" : ""}>`
        + `${esc(`${L.case} ${item.number}: ${nameOf(item)}`)}</option>`).join("");
      const none = i ? `<option value=""${doc.selected[i] === undefined ? " selected" : ""}>No card</option>` : "";
      return group(name, "", `<select data-home="${i}" aria-label="${name}">${none}${options}</select>`);
    }).join("");
    return `<div class="ad-inner">${back}<header class="ad-head"><h1 class="ruled">${esc(L.home)} on Home</h1>`
      + `<p class="ad-where">Home shows up to three cases under "${esc(L.home)}", in this order. A hidden case cannot be picked.</p></header>`
      + `${problemsBox()}<div class="ad-form">${selects}</div><p class="err" data-e="selected" hidden></p></div>`;
  }

  function clientsForm() {
    const rows = doc.clients.map((entry, i) => {
      const cell = (key, label, rows) => `<div class="ad-pair">${LANGS.map((lang) => `<div>`
        + control(lang, entry[lang][key], rows, `data-c="${i}.${lang}.${key}" aria-label="${label}, ${LANGUAGE[lang]}"`)
        + `<p class="err" data-e="${i}.${lang}.${key}" hidden></p></div>`).join("")}</div>`;
      return `<section class="ad-group"><h2 class="ad-label">Sector ${i + 1}<button type="button" class="ad-btn" data-act="client-remove" data-i="${i}">Remove</button></h2>`
        + `${cell("sector", "Sector name", 0)}<p class="ad-sub">Clients in this sector, in one line</p>${cell("names", "Client names", 1)}</section>`;
    }).join("");
    const empty = doc.clients.length ? "" : `<p class="ad-tip">No sectors yet, so Our work shows the blank from the client's copy: `
      + `${T.en.clientsBlank.replace(/^<p[^>]*>|<\/p>$/g, "")}. Add the first sector to replace it.</p>`;
    return `<div class="ad-inner">${back}<header class="ad-head"><h1 class="ruled">${esc(L.clients)}</h1>`
      + `<p class="ad-where">Listed near the end of Our work, one row per sector.</p></header>${problemsBox()}${empty}`
      + `<div class="ad-form">${doc.clients.length ? `<div class="ad-langs" aria-hidden="true"><span>English</span><span lang="ar">العربية</span></div>` : ""}${rows}</div>`
      + `<p class="ad-more"><button type="button" class="btn btn-ghost btn-small" data-act="client-add">${boot.icons.plus}Add a sector</button></p></div>`;
  }

  function drawForm() {
    if (view.kind === "case" && !current()) view = { kind: "case", id: doc.cases[0].id };
    main.innerHTML = view.kind === "home" ? homeForm() : view.kind === "clients" ? clientsForm() : caseForm(current());
    const where = view.kind === "case" ? `case:${view.id}` : view.kind;
    errors.filter((error) => error.where === where).forEach((error) => {
      const line = $(`[data-e="${error.field}"]`, main);
      if (!line) return;
      line.textContent = error.message;
      line.hidden = false;
      const field = $(`[data-f="${error.field}"], [data-c="${error.field}"]`, main) || (error.field === "slug" && $("[data-slug]", main));
      if (field) field.setAttribute("aria-invalid", "true");
    });
  }

  // ---- the bar
  function drawBar() {
    const changed = !same(doc, saved);
    status.textContent = flash || (LOCAL ? (changed ? "Unsaved changes" : "Everything is saved") : (changed ? "Draft kept in this browser" : "Nothing changed yet"));
    saveButton.hidden = !LOCAL;
    saveButton.disabled = busy || !changed;
    saveButton.textContent = busy ? "Saving" : "Save changes";
    note.innerHTML = LOCAL
      ? "Test build with no sign-in, on this computer only. Saving rewrites the two content files and rebuilds the site."
      : `Test build with no sign-in. Changes stay in this browser as a draft; the site itself does not change.${changed
        ? ' <button type="button" class="ad-linkbtn" data-act="discard">Discard the draft</button>' : ""}`;
  }

  // ---- the preview
  let lastKey = "", timer = 0;
  function drawTools() {
    const seg = (label, kind, options) => `<div class="ad-seg" role="group" aria-label="${label}">${options.map(([value, text, extra]) =>
      `<button type="button" data-look="${kind}:${value}"${extra || ""}>${text}</button>`).join("")}</div>`;
    if (!$("#frame")) {                               // built once, so the frame keeps its place in the page between changes
      side.innerHTML = `<div class="ad-tools">`
        + seg("Page", "page", [["case", "Case page"], ["work", "Our work"], ["home", "Home"]])
        + seg("Language", "lang", [["en", "English"], ["ar", "العربية", ' lang="ar"']])
        + seg("Width", "width", [["phone", "Phone"], ["desktop", "Desktop"]])
        + `</div><div class="ad-stage" id="stage"><div class="ad-fit" id="fit"><iframe id="frame" title="Preview of the site" sandbox="allow-scripts allow-same-origin"></iframe></div>`
        + `<p class="ad-none" id="none" hidden></p></div>`;
    }
    side.querySelectorAll("[data-look]").forEach((button) => {
      const [kind, value] = button.dataset.look.split(":");
      button.setAttribute("aria-pressed", String(look[kind] === value));
      if (kind === "page" && value === "case") button.disabled = view.kind !== "case";
    });
    fit();
  }
  function fit() {
    const stage = $("#stage"), box = $("#fit"), frame = $("#frame");
    if (!stage) return;
    const room = stage.clientWidth - 34;
    const tall = Math.max(480, stage.clientHeight > 500 ? stage.clientHeight - 34 : 640);
    const wide = look.width === "desktop" ? 1280 : 390;
    const scale = Math.min(1, room / wide);
    box.style.width = `${Math.round(wide * scale)}px`;
    box.style.height = `${tall}px`;
    frame.style.width = `${wide}px`;
    frame.style.height = `${Math.round(tall / scale)}px`;
    frame.style.transform = scale < 1 ? `scale(${scale})` : "";
  }
  function drawPreview() {
    const frame = $("#frame"), none = $("#none"), box = $("#fit");
    if (!frame) return;
    const item = view.kind === "case" ? current() : null;
    const page = look.page === "case" && !item ? "work" : look.page;
    let html = "", path = "", focus = "";
    if (page === "case" && item.hidden) {
      none.textContent = "This case is hidden. It has no page and is not listed.";
    } else if (page === "case") {
      html = casePage(doc, look.lang, item.id);
      path = `work/${item.slug || "new-case"}.html`;
    } else if (page === "work") {
      html = workPage(doc, look.lang);
      path = "work.html";
      const at = item ? shown(doc).findIndex((other) => other.id === item.id) : -1;
      focus = view.kind === "clients" ? "main > section.band.paper" : (at >= 0 ? `.case-list > li:nth-child(${at + 1})` : "");
    } else {
      html = homePage(doc, look.lang);
      path = "index.html";
      focus = ".cards";
    }
    none.hidden = Boolean(html);
    box.hidden = !html;
    if (!html) { lastKey = ""; return; }
    const key = `${page}|${look.lang}|${look.width}|${view.kind}|${view.id || ""}`;
    let top = null;
    try { if (key === lastKey) top = frame.contentWindow.scrollY; } catch { /* the frame is not ready */ }
    lastKey = key;
    // Links are switched off so a click cannot leave the preview; the menu and the filter still work.
    const helper = `<base href="${attr(new URL(`../${look.lang}/${path}`, location.href).href)}"><script>`
      + `addEventListener("click",function(e){if(e.target.closest&&e.target.closest("a"))e.preventDefault()},true);`
      + `addEventListener("DOMContentLoaded",function(){var y=${JSON.stringify(top)},el=${JSON.stringify(focus)}&&document.querySelector(${JSON.stringify(focus)});`
      + `if(y!==null)scrollTo({top:y,behavior:"instant"});else if(el)el.scrollIntoView({block:"center",behavior:"instant"})})<\/script>`;
    frame.srcdoc = html.replace("<head>", `<head>${helper}`);
  }
  const preview = () => { clearTimeout(timer); timer = setTimeout(drawPreview, 220); };

  // ---- changes
  function changed() {
    flash = "";
    if (!LOCAL) {
      if (same(doc, saved)) localStorage.removeItem(DRAFT);
      else localStorage.setItem(DRAFT, JSON.stringify({ at: new Date().toISOString(), doc }));
    }
    drawList();
    drawBar();
    preview();
  }
  function open(next, pane = "edit") {
    if (next.kind !== view.kind || next.kind !== "case") look.page = { case: "case", home: "home", clients: "work" }[next.kind];
    if (document.body.dataset.pane !== pane || matchMedia("(max-width: 1239px)").matches) scrollTo(0, 0);
    main.scrollTop = 0;
    view = next;
    asking = false;
    document.body.dataset.pane = pane;
    drawList();
    drawForm();
    drawTools();
    drawPreview();
  }
  function redraw(focusAct) {                        // after a button changed the case: keep the keyboard where it was
    drawForm();
    changed();
    clearTimeout(timer);
    drawPreview();
    const again = focusAct && $(`[data-act="${focusAct}"]:not(:disabled)`, main);
    (again || main).focus();
  }
  const slugify = (text) => text.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "");
  function freeSlug(base, item) {
    let slug = base, n = 2;
    while (slug && doc.cases.some((other) => other !== item && other.slug === slug)) slug = `${base}-${n++}`;
    return slug;
  }
  function dropError(field) {
    const where = view.kind === "case" ? `case:${view.id}` : view.kind;
    errors = errors.filter((error) => !(error.where === where && error.field === field));
    const line = $(`[data-e="${field}"]`, main);
    if (line) line.hidden = true;
  }
  function keepPicks() {                             // Home never points at a case that is hidden or gone
    const ids = shown(doc).map((item) => item.id);
    doc.selected = doc.selected.filter((id) => ids.includes(id));
    if (!doc.selected.length && ids.length) doc.selected = [ids[0]];
  }

  main.addEventListener("input", (event) => {
    const field = event.target;
    if (field.dataset.f) {
      const item = current(), [lang, key] = field.dataset.f.split(".");
      item[lang][key] = field.value;
      if (key === "name") {
        $("#title").textContent = nameOf(item);
        if (lang === "en" && isNew(item) && !typedSlug.has(item.id)) {
          item.slug = freeSlug(slugify(field.value), item);
          $("[data-slug]", main).value = item.slug;
        }
      }
      field.removeAttribute("aria-invalid");
      dropError(field.dataset.f);
    } else if ("slug" in field.dataset) {
      const item = current();
      typedSlug.add(item.id);
      item.slug = field.value.trim();
      field.removeAttribute("aria-invalid");
      dropError("slug");
    } else if (field.dataset.c) {
      const [i, lang, key] = field.dataset.c.split(".");
      doc.clients[Number(i)][lang][key] = field.value;
      field.removeAttribute("aria-invalid");
      dropError(field.dataset.c);
    } else return;
    changed();
  });

  main.addEventListener("change", (event) => {
    const field = event.target;
    if (field.dataset.pick) {
      const item = current(), kind = field.dataset.pick, id = Number(field.value), key = `${kind}Text`;
      const before = Object.fromEntries(LANGS.map((lang) => [lang, written(kind, lang, item[kind])]));
      item[kind] = field.checked ? [...item[kind], id] : item[kind].filter((other) => other !== id);
      if (kind === "levels") item.levels.sort((a, b) => a - b);
      LANGS.forEach((lang) => {                       // rewrite the line unless someone worded it by hand
        if (item[lang][key].trim() && item[lang][key] !== before[lang]) return;
        item[lang][key] = written(kind, lang, item[kind]);
        $(`[data-f="${lang}.${key}"]`, main).value = item[lang][key];
        dropError(`${lang}.${key}`);
      });
      dropError(kind);
      changed();
    } else if (field.dataset.home) {
      const picks = [...main.querySelectorAll("[data-home]")].map((select) => Number(select.value)).filter(Boolean);
      doc.selected = picks.filter((id, i) => picks.indexOf(id) === i);
      errors = errors.filter((error) => error.where !== "home");
      redraw();
    }
  });

  async function save() {
    if (busy || !LOCAL || same(doc, saved)) return;
    busy = true;
    flash = "";
    drawBar();
    try {
      const response = await fetch("api/save", { method: "POST", headers: { "Content-Type": "application/json", "X-Admin-Token": TOKEN }, body: JSON.stringify(doc) });
      const answer = await response.json();
      if (answer.ok) {
        saved = answer.state;
        doc = clone(saved);
        errors = [];
        typedSlug.clear();
        flash = `Saved. The site was rebuilt: ${answer.pages} pages.`;
      } else {
        errors = answer.errors;
        flash = "Not saved";
        const first = errors[0].where;
        if (first.startsWith("case:")) view = { kind: "case", id: Number(first.slice(5)) };
        else if (first === "home" || first === "clients") view = { kind: first };
      }
    } catch {
      flash = "Not saved: the admin server did not answer. Is admin.py still running?";
    }
    busy = false;
    asking = false;
    drawList();
    drawForm();
    drawTools();
    drawBar();
    drawPreview();
    if (errors.length) (main.querySelector('[aria-invalid="true"]') || main).focus();
  }

  document.addEventListener("click", (event) => {
    const lookButton = event.target.closest("[data-look]");
    if (lookButton) {
      const [kind, value] = lookButton.dataset.look.split(":");
      look[kind] = value;
      drawTools();
      drawPreview();
      return;
    }
    const button = event.target.closest("[data-act]");
    if (!button) return;
    const act = button.dataset.act, item = view.kind === "case" ? current() : null;
    if (act === "open") open({ kind: "case", id: Number(button.dataset.id) });
    else if (act === "open-home") open({ kind: "home" });
    else if (act === "open-clients") open({ kind: "clients" });
    else if (act === "back") { document.body.dataset.pane = "list"; scrollTo(0, 0); }
    else if (act === "add") {
      const id = Math.max(0, ...doc.cases.map((other) => other.id), ...saved.cases.map((other) => other.id)) + 1;
      const empty = Object.fromEntries(boot.fields.map((key) => [key, ""]));
      doc.cases.push({ id, slug: "", hidden: false, areas: [], levels: [], en: { ...empty }, ar: { ...empty } });
      open({ kind: "case", id });
      changed();
      $('[data-f="en.name"]', main).focus();
    } else if (act === "up" || act === "down") {
      const at = doc.cases.indexOf(item), to = at + (act === "up" ? -1 : 1);
      [doc.cases[at], doc.cases[to]] = [doc.cases[to], doc.cases[at]];
      redraw(act);
    } else if (act === "hide") {
      item.hidden = !item.hidden;
      keepPicks();
      redraw("hide");
    } else if (act === "delete" || act === "delete-no") {
      asking = act === "delete";
      drawForm();
      $(`[data-act="${asking ? "delete-no" : "delete"}"]`, main).focus();
    } else if (act === "delete-yes") {
      const at = doc.cases.indexOf(item);
      doc.cases.splice(at, 1);
      errors = errors.filter((error) => error.where !== `case:${item.id}`);
      keepPicks();
      open({ kind: "case", id: doc.cases[Math.min(at, doc.cases.length - 1)].id });
      changed();
      main.focus();
    } else if (act === "client-add") {
      doc.clients.push({ en: { sector: "", names: "" }, ar: { sector: "", names: "" } });
      redraw();
      $(`[data-c="${doc.clients.length - 1}.en.sector"]`, main).focus();
    } else if (act === "client-remove") {
      doc.clients.splice(Number(button.dataset.i), 1);
      errors = errors.filter((error) => error.where !== "clients");
      redraw("client-add");
    } else if (act === "go") {
      const error = errors[Number(button.dataset.i)];
      if (error.where.startsWith("case:")) open({ kind: "case", id: Number(error.where.slice(5)) });
      else if (error.where === "home" || error.where === "clients") open({ kind: error.where });
      const field = $(`[data-f="${error.field}"], [data-c="${error.field}"]`, main) || (error.field === "slug" && $("[data-slug]", main));
      (field || main).focus();
    } else if (act === "discard") {
      localStorage.removeItem(DRAFT);
      doc = clone(saved);
      errors = [];
      open({ kind: "case", id: doc.cases[0].id }, document.body.dataset.pane);
      drawBar();
    }
  });
  saveButton.addEventListener("click", save);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.matches('textarea[rows="1"]')) event.preventDefault();   // these are one line
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      save();
    }
  });
  addEventListener("beforeunload", (event) => {
    if (LOCAL && !same(doc, saved)) event.preventDefault();
  });
  addEventListener("resize", fit);

  // ---- admin/?selftest: the templates must draw the built pages exactly, byte for byte
  async function selftest() {
    const out = document.createElement("pre");
    out.className = "ad-selftest";
    document.body.append(out);
    const cases = shown(saved), wrong = [];
    let pages = 0;
    for (const lang of LANGS) {
      const jobs = [["index.html", homePage(saved, lang)], ["work.html", workPage(saved, lang)],
        ...cases.map((item) => [`work/${item.slug}.html`, casePage(saved, lang, item.id)])];
      for (const [path, mine] of jobs) {
        const built = await (await fetch(`../${lang}/${path}`, { cache: "no-store" })).text();
        pages += 1;
        if (built === mine) continue;
        let at = 0;
        while (built[at] === mine[at]) at += 1;
        wrong.push(`${lang}/${path} differs at ${at}\n  site:  ${built.slice(Math.max(0, at - 40), at + 60)}\n  admin: ${mine.slice(Math.max(0, at - 40), at + 60)}`);
      }
    }
    for (const item of saved.cases) {                 // informational: lines that were worded by hand
      for (const lang of LANGS) for (const kind of ["areas", "levels"]) {
        if (written(kind, lang, item[kind]) !== item[lang][`${kind}Text`]) wrong.push(`note: case ${item.id} ${lang} ${kind} line is worded by hand`);
      }
    }
    const failed = wrong.filter((line) => !line.startsWith("note:")).length;
    out.textContent = `selftest ${failed ? "FAIL" : "PASS"}: ${pages} pages compared, ${failed} differ\n${wrong.join("\n")}`;
    document.title = `selftest ${failed ? "FAIL" : "PASS"}`;
  }

  drawList();
  drawForm();
  drawTools();
  drawBar();
  drawPreview();
  if (new URLSearchParams(location.search).has("selftest")) selftest();
})();
