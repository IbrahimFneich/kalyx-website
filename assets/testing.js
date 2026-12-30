// Kalyx website: the Testing switch. Off, the site is as it is. On, anyone can pin a comment to a spot on a page.
// Comments are shared by everyone: one Supabase table with no sign-in, whose rules are in comments.sql. Each comment
// keeps the layout it was written in, Desktop or Phone. With the switch on, every section can also be shown in five
// arrangements: 1 is the site as built, 2 to 6 are in layouts.css (4 and 5 are the bold ones, 6 is the one that moves), and a pick is shared by everyone (the "layouts"
// table, layouts.sql). The Layouts button of the bar lists the layout of every section of every kind of page, to copy
// or to download. When testing ends, take this file's <script> out of the page: all of it goes with it.
(() => {
  if (window.top !== window.self) return;                        // never inside the admin's preview frame
  const script = document.currentScript;
  const ROOT = new URL("../", script.src);                       // the site's top folder, whatever address it is served under
  const API = "https://rglftsypffoezwljvohg.supabase.co/rest/v1/comments";
  const KEY = "sb_publishable_urnlOdfvHOPYAYqvidsOaQ_XgWKMVuH";  // publishable on purpose: the table's rules do the guarding
  const PHONE = "(max-width: 860px)";                            // the site's one-column layout
  const LOOKS = API.replace(/comments$/, "layouts");              // the arrangement picked for each section
  const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
  const LAYOUTS = [1, 2, 3, 4, 5, 6];                            // 1 is the site as built

  const lang = document.documentElement.lang === "ar" ? "ar" : "en";
  const T = {
    en: {
      testing: "Testing", add: "Comment", cancel: "Cancel", comments: "Comments", pin: "Comment",
      hint: "Click the spot you want to comment on", hintTouch: "Tap the spot you want to comment on",
      name: "Your name (optional)", write: "Write a comment", post: "Post", writeReply: "Write a reply", reply: "Reply",
      resolve: "Resolve", reopen: "Reopen", resolved: "Resolved", del: "Delete", delAsk: "Delete this comment?",
      yes: "Yes, delete", no: "Keep it", close: "Close", desktop: "Desktop", phone: "Phone", px: "px",
      thisPage: "This page", allPages: "All pages", all: "All", showResolved: "Show resolved", replies: "Replies",
      empty: "No comments here yet. Press Comment, then click the spot you mean.",
      copy: "Copy all", copied: "Copied", refresh: "Refresh", someone: "Visitor",
      loadErr: "The comments could not be loaded. Check the connection, then press Refresh.",
      saveErr: "This was not saved. Check the connection and try again.",
      lost: "Its spot is not on screen at this width.",
      look: "Layout", lookErr: "Not saved",
      looks: "Layouts", changed: (count, all) => `${count} of ${all} sections changed`, asBuilt: "as built", download: "Download",
      pageHead: "Page heading", footer: "Footer", area: "Service area pages", case: "Case pages", shared: "one design for all of them",
      kinds: { pillars: "The list of areas", caselist: "The list of cases", facts: "The case's details", bigquote: "Large quote" },
      gone: "Not on the site now", reading: "Reading the pages", sheetTitle: "Kalyx website: the layout of every section",
      pagesErr: "The pages could not be read. Check the connection, then press Refresh.",
    },
    ar: {
      testing: "اختبار", add: "تعليق", cancel: "إلغاء", comments: "التعليقات", pin: "تعليق",
      hint: "انقر على الموضع الذي تريد التعليق عليه", hintTouch: "اضغط على الموضع الذي تريد التعليق عليه",
      name: "اسمك (اختياري)", write: "اكتب تعليقًا", post: "نشر", writeReply: "اكتب ردًّا", reply: "ردّ",
      resolve: "تمّ الحل", reopen: "إعادة فتح", resolved: "تمّ حلّه", del: "حذف", delAsk: "حذف هذا التعليق؟",
      yes: "نعم، احذف", no: "إبقاء", close: "إغلاق", desktop: "حاسوب", phone: "هاتف", px: "بكسل",
      thisPage: "هذه الصفحة", allPages: "كل الصفحات", all: "الكل", showResolved: "إظهار ما تمّ حلّه", replies: "الردود",
      empty: "لا توجد تعليقات هنا بعد. اضغط «تعليق» ثم انقر على الموضع المقصود.",
      copy: "نسخ الكل", copied: "تمّ النسخ", refresh: "تحديث", someone: "زائر",
      loadErr: "تعذّر تحميل التعليقات. تحقّق من الاتصال ثم اضغط «تحديث».",
      saveErr: "لم يُحفظ. تحقّق من الاتصال وحاول مجددًا.",
      lost: "موضعه غير ظاهر على هذا العرض.",
      look: "التخطيط", lookErr: "لم يُحفظ",
      looks: "التخطيطات", changed: (count, all) => `الأقسام المعدَّلة: ${count} من ${all}`, asBuilt: "كما في الأصل", download: "تنزيل",
      pageHead: "عنوان الصفحة", footer: "التذييل", area: "صفحات المجالات", case: "صفحات المشاريع", shared: "تصميم واحد لها كلها",
      kinds: { pillars: "قائمة المجالات", caselist: "قائمة المشاريع", facts: "تفاصيل المشروع", bigquote: "اقتباس كبير" },
      gone: "غير موجود في الموقع الآن", reading: "جارٍ قراءة الصفحات", sheetTitle: "موقع كاليكس: تخطيط كل قسم",
      pagesErr: "تعذّرت قراءة الصفحات. تحقّق من الاتصال ثم اضغط «تحديث».",
    },
  }[lang];

  const ICONS = {
    desktop: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    comment: '<path d="M20 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12Z"/><path d="M12.5 9v6M9.5 12h6"/>',
    list: '<path d="M9 7h11M9 12h11M9 17h11M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    looks: '<rect x="3.5" y="4" width="17" height="16" rx="1.5"/><path d="M3.5 9.5h17M10 9.5V20"/>',
  };

  // ---- small tools. Text from the table only ever goes in as text, never as markup: anyone can write to it.
  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === false || value == null) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? "" : value);
    }
    node.append(...kids.flat().filter((kid) => kid != null && kid !== false));
    return node;
  };
  const icon = (name) => {
    const holder = document.createElement("template");
    holder.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${Object.hasOwn(ICONS, name) ? ICONS[name] : ""}</svg>`;   // only the drawings above
    return holder.content.firstChild;
  };
  const kept = (key, value) => {                                 // the browser's own store; private windows may refuse it
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch { /* the switch still works for this page */ }
    return null;
  };
  const between = (value, low, high) => Math.min(high, Math.max(low, value));
  const device = () => (matchMedia(PHONE).matches ? "phone" : "desktop");
  const when = (stamp) => new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en-GB",
    { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(stamp));
  const layout = (item) => `${T[item.device]} · ${item.vw} ${T.px}`;

  const pathOf = (url) => {                                      // "en/work.html": a page's place under the top folder
    const path = url.pathname.slice(ROOT.pathname.length);
    return !path || path.endsWith("/") ? `${path}index.html` : path;
  };
  const page = pathOf(location);

  const send = async (method, query, body, prefer, table = API) => {
    const response = await fetch(table + query, {
      method,
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", ...(prefer && { Prefer: prefer }) },
      body: body && JSON.stringify(body),
    });
    if (!response.ok) throw new Error(String(response.status));
    return response.status === 204 ? null : response.json();
  };

  // ---- where a comment sits: the element it was put on, and how far across and down that element
  const pathTo = (node) => {
    const parts = [];
    for (let at = node; at && at !== document.body && at !== document.documentElement; at = at.parentElement) {
      if (at.id && document.querySelectorAll(`#${CSS.escape(at.id)}`).length === 1) return [`#${CSS.escape(at.id)}`, ...parts].join(" > ");
      const twins = [...at.parentElement.children].filter((child) => child.localName === at.localName);
      parts.unshift(twins.length > 1 ? `${at.localName}:nth-of-type(${twins.indexOf(at) + 1})` : at.localName);
    }
    return ["body", ...parts].join(" > ");
  };
  const describe = (node) => {
    const words = (node.getAttribute("aria-label") || node.getAttribute("alt") || node.innerText || node.textContent || "").replace(/\s+/g, " ").trim();
    return `${node.localName}${words ? ` "${words.slice(0, 80)}"` : ""}`;
  };
  const find = (selector) => {                                   // null when the element is gone or not drawn at this width
    try {
      const node = document.querySelector(selector);
      return node && node.getClientRects().length ? node : null;
    } catch { return null; }
  };

  // ---- the sections of this page. Pages built from one template (the eight areas, the cases) share their picks,
  // and so do the two languages. A section is named by its place on the page and styled by what it holds.
  const templateOf = (path) => {                                 // "en/services/operations.html" is an "area"
    const name = path.replace(/^[a-z]{2}\//, "").replace(/\.html$/, "");
    return name === "index" ? "home" : name.startsWith("services/") ? "area" : name.startsWith("work/") ? "case" : name;
  };
  const TEMPLATE = templateOf(page);
  const KINDS = [                                                // the first mark a section is or holds names its kind
    ["hero", ".hero"], ["cta", ".cta"], ["footer", ".site-footer"], ["areahead", ".area-head"], ["head", ".page-head"],
    ["contact", ".request"], ["caselist", ".case-list"], ["cards", ".cards"], ["pillars", ".pillars"], ["stages", ".stages"],
    ["faq", ".faq"], ["vmv", ".duo"], ["who", ".who"], ["reasons", ".reasons"], ["levels", ".levels"], ["team", ".sub + .figures"],
    ["facts", ".wrap > .facts"], ["figures", ".figures"], ["testimonial", ".testimonial"], ["philosophy", ".split .quote"],
    ["bigquote", ".quote.big"], ["bullets", ".signs, .ticks"],
  ];
  const sectionsOf = (doc, template) => [...doc.querySelectorAll("main > section, .site-footer")].map((node, index) => {
    const foot = node.matches(".site-footer");
    return {
      node, foot, number: index + 1,
      key: `${template}/${foot ? "f" : index}`,
      kind: (KINDS.find(([, mark]) => node.matches(mark) || node.querySelector(mark)) || ["text"])[0],
    };
  });
  const sections = sectionsOf(document, TEMPLATE).map((section) => ({ ...section, toggle: null }));
  const nameOf = ({ node, foot, kind }) => {                     // what a person would call the section
    if (foot) return T.footer;
    if (node.querySelector("h1")) return T.pageHead;             // the page's own title: on an area or a case it changes from page to page
    const head = node.querySelector("h2.ruled, :scope > .wrap > h2");   // the section's own heading, not one of a row inside it
    return head ? head.textContent.replace(/\s+/g, " ").trim() : T.kinds[kind] || kind;
  };
  const valid = (list) => Object.fromEntries(Object.entries(list || {}).filter(([key, look]) => /^[a-z-]{2,24}\/(\d{1,2}|f)$/.test(key) && LAYOUTS.includes(look)));

  // ---- state
  let on = kept("kalyx-testing") === "1";
  let picks = (() => { try { return valid(JSON.parse(kept("kalyx-testing-looks"))); } catch { return {}; } })();   // section key -> its layout; the last known picks show at once
  const saving = new Map();                                      // picks on their way to the table: a refresh must not undo them
  let rows = [];                                                 // every row, hidden ones too: they keep the numbers steady
  let failed = false;                                            // the last load did not work
  let armed = false;                                             // the next click on the page places a comment
  let open = null;                                               // { id } of a comment, or { draft } being written
  let panel = false;                                             // what the side sheet shows: nothing, "comments" or "looks"
  let scope = "page", kind = "all", showResolved = false;
  let site = null, siteFailed = false;                           // every kind of page with its sections, read when the Layouts sheet first opens
  const mine = new Set((() => { try { return JSON.parse(kept("kalyx-testing-mine")) || []; } catch { return []; } })());   // comments written in this browser

  const threads = () => rows.filter((row) => !row.parent_id)
    .map((row, index) => ({ ...row, number: index + 1, replies: rows.filter((reply) => reply.parent_id === row.id && !reply.hidden) }))
    .filter((row) => !row.hidden);
  const shown = (list) => list.filter((item) => (kind === "all" || item.device === kind) && (showResolved || !item.resolved));
  const current = () => (open && open.id ? threads().find((item) => item.id === open.id) : null);

  // ---- the parts on the page
  const layer = el("div", { class: "kt-layer" });
  const outline = el("div", { class: "kt-outline", hidden: true });
  const draftPin = el("span", { class: "kt-pin draft", hidden: true }, icon("comment"));
  const card = el("div", { class: "kt-card", role: "dialog", tabindex: "-1", hidden: true });
  const side = el("aside", { class: "kt-panel", "aria-label": T.comments, hidden: true });
  const hint = el("p", { class: "kt-hint", role: "status", hidden: true });
  const switcher = el("button", { type: "button", role: "switch", onclick: () => turn(!on) },
    el("span", { class: "kt-track" }, el("span", { class: "kt-thumb" })), el("span", { text: T.testing }));
  const adder = el("button", { type: "button", onclick: () => arm(!armed) }, icon("comment"), el("span"));
  const counter = el("span", { class: "kt-count" });
  const lister = el("button", { type: "button", onclick: () => toggle("comments") }, icon("list"), el("span", { text: T.comments }), counter);
  const looksCount = el("span", { class: "kt-count" });
  const looker = el("button", { type: "button", onclick: () => toggle("looks") }, icon("looks"), el("span", { text: T.looks }), looksCount);
  const bar = el("div", { class: "kt-bar" }, switcher, adder, lister, looker);
  const root = el("div", { class: "kt" }, layer, outline, bar, hint, card, side);
  layer.append(draftPin);
  const pins = new Map();
  const looksCss = el("link", { rel: "stylesheet", href: new URL("layouts.css", script.src).href });

  const where = (item, base) => {                                // the comment's spot, measured from the layer's corner
    const node = find(item.selector);
    if (!node) return null;
    const box = node.getBoundingClientRect();
    return { x: box.left + item.fx * box.width - base.left, y: box.top + item.fy * box.height - base.top, high: Boolean(node.closest(".site-header")) };
  };
  const place = () => {
    const base = layer.getBoundingClientRect();
    const spots = [...pins.values(), draftPin].map((pin) => [pin, pin.item ? where(pin.item, base) : null]);
    for (const [pin, spot] of spots) {                           // measure everything first, then move everything
      pin.hidden = !spot;
      if (!spot) continue;
      pin.style.left = `${spot.x}px`;
      pin.style.top = `${spot.y}px`;
      pin.classList.toggle("high", spot.high);
    }
  };
  const placeCard = () => {                                      // beside its pin; a sheet on a phone or when the spot is gone
    if (card.hidden) return;
    const item = open.draft || current();
    const base = layer.getBoundingClientRect();
    const spot = item && where(item, base);
    const loose = !spot || spot.high || device() === "phone";
    card.classList.toggle("loose", loose);
    card.style.left = card.style.top = "";
    if (loose) return;
    const wide = document.documentElement.clientWidth;
    let left = spot.x + 40;
    if (left + card.offsetWidth > wide - base.left - 12) left = spot.x - card.offsetWidth - 14;
    card.style.left = `${Math.max(12 - base.left, left)}px`;
    card.style.top = `${Math.max(8, spot.y - 44)}px`;
  };
  const reveal = (item) => {                                     // bring a comment's spot to where it and its card can be seen
    const spot = where(item, { left: 0, top: 0 });
    if (!spot || spot.high) return;
    const room = device() === "phone" ? innerHeight * 0.3 : innerHeight - card.offsetHeight - 24;
    if (spot.y < 124 || spot.y - 44 > room) scrollBy({ top: spot.y - Math.max(124, innerHeight * 0.3) });
  };

  // ---- layouts
  const allOpen = (node, yes) => node.querySelectorAll("details").forEach((item) => {   // layout 3 of the questions shows every answer
    if (yes && item.dataset.ktName == null) {
      item.dataset.ktName = item.getAttribute("name") || "";      // a shared name lets only one be open
      item.removeAttribute("name");
      item.open = true;
    } else if (!yes && item.dataset.ktName != null) {
      if (item.dataset.ktName) item.setAttribute("name", item.dataset.ktName);
      delete item.dataset.ktName;
      item.open = false;
    }
  });
  // Layout 6 moves. A section and its parts wait out of sight (data-move="wait") and are set in motion ("go") when
  // each one scrolls into view. layouts.css says what waiting looks like, and only where motion is welcome.
  const MOVERS = ".levels li, .pillar-row, .area, .reasons li, .figures li, .cards li, .values li, .duo > div, .who li, .signs li, "
    + ".ticks li, .stages li, .faq details, .case-list li, .facts > div, .field, .details dl > div, .foot > *";
  const watcher = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      watcher.unobserve(entry.target);
      requestAnimationFrame(() => { if (entry.target.dataset.move) entry.target.dataset.move = "go"; });
    }
  });
  const move = (section, yes) => {
    if (!watcher || Boolean(section.moving) === yes) return;
    section.moving = yes;
    for (const node of [section.node, ...section.node.querySelectorAll(MOVERS)]) {
      if (yes) { node.dataset.move = "wait"; watcher.observe(node); } else { watcher.unobserve(node); delete node.dataset.move; }
    }
  };
  const dress = () => {                                          // each section in its picked layout, with its switch; off, the site as built
    if (on && !looksCss.isConnected) {
      looksCss.addEventListener("load", dress, { once: true });   // layout 6 waits for its styles: see move() below
      document.head.append(looksCss);
    }
    for (const section of sections) {
      const look = on ? picks[section.key] || 1 : 1;
      if (on) section.node.dataset.kind = section.kind; else delete section.node.dataset.kind;
      if (look > 1) section.node.dataset.look = look; else delete section.node.dataset.look;
      move(section, look === 6 && Boolean(looksCss.sheet));      // not before the styles are here, or what is in view would arrive unseen
      if (section.kind === "faq") {
        allOpen(section.node, look === 3);
        // layout 4 shows the open answer beside the questions, so one is always open to begin with
        if (look === 4 && !section.node.querySelector("details[open]")) section.node.querySelector("details").open = true;
      }
      if (!on) {
        if (section.toggle) section.toggle.remove();
        section.toggle = null;
        continue;
      }
      if (!section.toggle) {
        section.toggle = el("div", { class: "kt kt-looks", role: "group", "aria-label": T.look },
          el("span", { text: T.look }),
          LAYOUTS.map((number) => el("button", { type: "button", text: String(number), "aria-label": `${T.look} ${number}`, onclick: () => pick(section, number) })),
          el("b", { role: "alert", text: T.lookErr, hidden: true }));
        section.node.append(section.toggle);
      }
      section.toggle.querySelectorAll("button").forEach((button, index) => button.setAttribute("aria-pressed", String(index + 1 === look)));
    }
  };
  const pick = async (section, look) => {
    const before = picks[section.key] || 1;
    if (look === before) return;
    const row = `?key=eq.${encodeURIComponent(section.key)}`;
    picks[section.key] = look;
    saving.set(section.key, look);
    section.toggle.lastChild.hidden = true;
    draw();
    try {
      const changed = await send("PATCH", row, { choice: look }, "return=representation", LOOKS);
      if (!changed.length) {                                     // the first pick for this section makes its row
        await send("POST", "", { key: section.key, choice: look }, "return=representation", LOOKS).catch((error) => {
          if (error.message !== "409") throw error;              // someone made the row a moment ago: change theirs
          return send("PATCH", row, { choice: look }, "return=minimal", LOOKS);
        });
      }
      kept("kalyx-testing-looks", JSON.stringify(picks));
    } catch {
      picks[section.key] = before;
      draw();
      section.toggle.lastChild.hidden = false;                   // "Not saved", beside the switch
    } finally {
      if (saving.get(section.key) === look) saving.delete(section.key);
    }
  };

  // ---- drawing
  const drawBar = () => {
    root.classList.toggle("on", on);
    document.documentElement.classList.toggle("kt-on", on);        // the page moves its own corner button out of the bar's way
    switcher.setAttribute("aria-checked", String(on));
    adder.hidden = lister.hidden = looker.hidden = !on;
    adder.setAttribute("aria-pressed", String(armed));
    adder.lastChild.textContent = armed ? T.cancel : T.add;
    lister.setAttribute("aria-expanded", String(panel === "comments"));
    looker.setAttribute("aria-expanded", String(panel === "looks"));
    looksCount.textContent = String(Object.values(picks).filter((look) => look > 1).length);   // sections off layout 1
    counter.textContent = failed ? "!" : String(threads().filter((item) => item.page === page && !item.resolved).length);
    hint.hidden = !armed;
    hint.textContent = matchMedia("(pointer: coarse)").matches ? T.hintTouch : T.hint;
  };

  const drawPins = () => {
    const list = on ? shown(threads().filter((item) => item.page === page)) : [];
    const live = new Set(list.map((item) => item.id));
    for (const [id, pin] of pins) if (!live.has(id)) { pin.remove(); pins.delete(id); }
    for (const item of list) {
      let pin = pins.get(item.id);
      if (!pin) {
        pin = el("button", { class: "kt-pin", type: "button", onclick: () => show(item.id) });
        pins.set(item.id, pin);
        layer.append(pin);
      }
      pin.item = item;
      pin.dataset.device = item.device;
      pin.toggleAttribute("data-resolved", item.resolved);
      pin.setAttribute("aria-label", `${T.pin} ${item.number}, ${T[item.device]}, ${item.author || T.someone}`);
      pin.setAttribute("aria-expanded", String(Boolean(open && open.id === item.id)));
      pin.replaceChildren(item.resolved ? icon("check") : String(item.number));
    }
    draftPin.item = on && open && open.draft ? open.draft : null;
    draftPin.dataset.device = device();
    place();
  };

  const closer = () => el("button", { class: "kt-x", type: "button", "aria-label": T.close, onclick: () => shut() }, icon("close"));
  const head = (item, number) => el("div", { class: "kt-meta" },
    number && el("span", { class: "kt-num", text: `#${number}` }), icon(item.device), el("span", { text: layout(item) }),
    item.resolved && el("span", { class: "kt-done", text: T.resolved }), closer());
  const said = (item) => [
    el("p", { class: "kt-who" }, el("b", { text: item.author || T.someone, dir: "auto" }), el("time", { datetime: item.created_at, text: when(item.created_at) })),
    el("p", { class: "kt-text", text: item.body, dir: "auto" }),
  ];

  // A box to write in. `more` is what the new row adds to the text and the name; `then` runs with the saved row.
  const writer = (label, button, more, then) => {
    const name = el("input", { class: "kt-field", type: "text", maxlength: "60", autocomplete: "name", placeholder: T.name, "aria-label": T.name, value: kept("kalyx-testing-name") || "" });
    const text = el("textarea", { class: "kt-field", rows: more.parent_id ? "1" : "3", maxlength: "2000", placeholder: label, "aria-label": label, dir: "auto" });
    const error = el("p", { class: "kt-err", role: "alert", text: T.saveErr, hidden: true });
    const go = el("button", { class: "kt-btn", type: "submit", text: button, disabled: true });
    text.addEventListener("input", () => { go.disabled = !text.value.trim(); });
    name.hidden = Boolean(more.parent_id);                       // a reply asks for a name only once it is being written, and only if none is known
    text.addEventListener("focus", () => { name.hidden = Boolean(more.parent_id && kept("kalyx-testing-name")); });
    text.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !go.disabled) form.requestSubmit();
    });
    const form = el("form", { class: "kt-form", onsubmit: async (event) => {
      event.preventDefault();
      if (!text.value.trim() || go.disabled) return;
      go.disabled = true;
      error.hidden = true;
      kept("kalyx-testing-name", name.value.trim());
      try {
        const [row] = await send("POST", "", {
          ...more, lang, device: device(), vw: between(Math.round(innerWidth), 200, 10000), vh: between(Math.round(innerHeight), 200, 10000),
          author: name.value.trim(), body: text.value.trim(),
        }, "return=representation");
        mine.add(row.id);
        kept("kalyx-testing-mine", JSON.stringify([...mine]));
        rows.push(row);
        text.value = "";
        then(row);
      } catch {
        error.hidden = false;                                    // the text stays in the box: nothing typed is lost
        go.disabled = false;
      }
    } }, name, text, error, el("div", { class: "kt-row" },
      !more.parent_id && el("button", { class: "kt-link", type: "button", text: T.cancel, onclick: () => shut() }), go));
    return form;
  };

  const change = async (item, patch, after) => {                 // resolve, reopen or hide one comment
    const error = card.querySelector(".kt-acts + .kt-err");
    try {
      if (!UUID.test(item.id)) throw new Error("id");
      await send("PATCH", `?id=eq.${item.id}`, patch, "return=minimal");
      Object.assign(rows.find((row) => row.id === item.id), patch);
      after();
    } catch { error.hidden = false; }
  };

  const drawCard = (quiet) => {
    const item = current();
    if (open && open.id && !item) open = null;                   // someone else removed it
    card.hidden = !on || !open;
    const key = card.hidden ? "" : open.id || `${open.draft.selector} ${open.draft.fx} ${open.draft.fy}`;
    const same = key !== "" && key === card.dataset.key;
    if (quiet === true && same && card.contains(document.activeElement)) return;   // a background refresh never interrupts typing
    const typed = same ? [...card.querySelectorAll(".kt-field")].map((field) => [field.value, field === document.activeElement]) : [];
    card.dataset.key = key;
    if (card.hidden) return card.replaceChildren();
    if (open.draft) {
      card.setAttribute("aria-label", T.write);
      card.replaceChildren(head({ device: device(), vw: Math.round(innerWidth) }), writer(T.write, T.post, { page, ...open.draft }, (row) => {
        open = { id: row.id };
        draw();
        card.focus({ preventScroll: true });
      }));
    } else {
      const asking = open.asking;
      card.setAttribute("aria-label", `${T.pin} ${item.number}`);
      card.replaceChildren(...[
        head(item, item.number), ...said(item),
        !find(item.selector) && el("p", { class: "kt-note", text: T.lost }),
        ...item.replies.map((reply) => el("div", { class: "kt-reply" }, ...said(reply))),
        writer(T.writeReply, T.reply, { parent_id: item.id, page: item.page, selector: item.selector, fx: item.fx, fy: item.fy, spot: item.spot }, () => draw()),
        el("div", { class: "kt-acts" }, asking
          ? [el("span", { class: "kt-ask", text: T.delAsk }),
            el("button", { class: "kt-link", type: "button", text: T.yes, onclick: () => change(item, { hidden: true }, shut) }),
            el("button", { class: "kt-link", type: "button", text: T.no, onclick: () => { open = { id: item.id }; draw(); } })]
          : [el("button", { class: "kt-link", type: "button", text: item.resolved ? T.reopen : T.resolve, onclick: () => change(item, { resolved: !item.resolved }, item.resolved ? draw : shut) }),
            mine.has(item.id) && el("button", { class: "kt-link", type: "button", text: T.del, onclick: () => { open = { id: item.id, asking: true }; draw(); } })]),
        el("p", { class: "kt-err", role: "alert", text: T.saveErr, hidden: true }),
      ].filter(Boolean));
    }
    const fields = [...card.querySelectorAll(".kt-field")];
    if (fields.length === typed.length) fields.forEach((field, index) => {   // the card was redrawn: what was typed in it stays
      field.value = typed[index][0];
      field.dispatchEvent(new Event("input"));
      if (typed[index][1]) field.focus({ preventScroll: true });
    });
    placeCard();
  };

  const seg = (key, label, count, chosen, pick) => el("button", { class: "kt-seg", type: "button", "data-key": key, "aria-pressed": String(chosen), onclick: () => { pick(); draw(); } },
    el("span", { text: label }), el("i", { text: String(count) }));
  const topOf = (title) => el("header", { class: "kt-top" }, el("h2", { text: title }),
    el("button", { class: "kt-x", type: "button", "data-key": "close", "aria-label": T.close, onclick: closePanel }, icon("close")));
  const copier = (text, off) => {                                // "Copy all", which says "Copied" for a moment
    const copy = el("button", { class: "kt-link", type: "button", "data-key": "copy", text: T.copy, disabled: off, onclick: async () => {
      await copyText(text());
      copy.textContent = T.copied;
      setTimeout(() => { copy.textContent = T.copy; }, 2000);
    } });
    return copy;
  };
  const commentsList = () => {
    const every = threads();
    const visible = (list) => list.filter((item) => showResolved || !item.resolved);
    const scoped = every.filter((item) => scope === "all" || item.page === page);
    const list = shown(scoped);
    const check = el("input", { type: "checkbox", "data-key": "resolved", checked: showResolved, onchange: () => { showResolved = check.checked; draw(); } });
    return [
      topOf(T.comments),
      el("div", { class: "kt-segs" },
        seg("page", T.thisPage, visible(every.filter((item) => item.page === page)).length, scope === "page", () => { scope = "page"; }),
        seg("pages", T.allPages, visible(every).length, scope === "all", () => { scope = "all"; })),
      el("div", { class: "kt-segs" },
        seg("all", T.all, visible(scoped).length, kind === "all", () => { kind = "all"; }),
        seg("desktop", T.desktop, visible(scoped).filter((item) => item.device === "desktop").length, kind === "desktop", () => { kind = "desktop"; }),
        seg("phone", T.phone, visible(scoped).filter((item) => item.device === "phone").length, kind === "phone", () => { kind = "phone"; })),
      el("label", { class: "kt-check" }, check, el("span", { text: T.showResolved })),
      el("div", { class: "kt-scroll" },
        failed && el("p", { class: "kt-err", role: "alert", text: T.loadErr }),
        list.length
          ? el("ol", { class: "kt-list" }, list.map((item) => el("li", {}, el("button", { class: "kt-item", type: "button", "data-key": item.id, "aria-current": open && open.id === item.id ? "true" : false, onclick: () => visit(item) },
            el("span", { class: "kt-mini", "data-device": item.device, "data-resolved": item.resolved, text: String(item.number) }),
            el("span", { class: "kt-line" }, icon(item.device), el("span", { text: layout(item) }), el("time", { datetime: item.created_at, text: when(item.created_at) })),
            el("b", { text: item.author || T.someone, dir: "auto" }),
            el("span", { class: "kt-excerpt", text: item.body, dir: "auto" }),
            el("span", { class: "kt-sub", dir: "auto", text: [item.resolved && T.resolved, item.replies.length && `${T.replies}: ${item.replies.length}`, item.page !== page && item.page].filter(Boolean).join(" · ") })))))
          : !failed && el("p", { class: "kt-empty", text: T.empty })),
      el("footer", { class: "kt-foot" }, copier(report), el("button", { class: "kt-link", type: "button", "data-key": "refresh", text: T.refresh, onclick: load })),
    ];
  };

  // The sheet of layouts: every kind of page, each of its sections, and the layout that section is in.
  const lookOf = (key) => picks[key] || 1;
  const sheetGroups = () => {                                    // the kinds of page, then any pick whose section is on no page now
    const known = new Set(site.flatMap((group) => group.rows.map((row) => row.key)));
    const gone = Object.keys(picks).filter((key) => picks[key] > 1 && !known.has(key)).sort();
    return gone.length ? [...site, { name: T.gone, rows: gone.map((key) => ({ key, name: key, stray: true })) }] : site;
  };
  const changed = () => {                                        // "33 of 45 sections changed"
    const rows = site.flatMap((group) => group.rows);
    return T.changed(rows.filter((row) => lookOf(row.key) > 1).length, rows.length);
  };
  const looksSheet = () => [
    topOf(T.looks),
    site && el("p", { class: "kt-sum", text: changed() }),
    el("div", { class: "kt-scroll" },
      !site && (siteFailed ? el("p", { class: "kt-err", role: "alert", text: T.pagesErr }) : el("p", { class: "kt-empty", role: "status", text: T.reading })),
      site && sheetGroups().map((group) => el("section", { class: "kt-group" },
        el("h3", { text: group.name }),
        group.shared && el("p", { class: "kt-note", text: T.shared }),
        el("ol", {}, group.rows.map((row) => el("li", { "data-key": row.key, "data-layout": lookOf(row.key) },
          el("span", { class: "kt-n", text: row.number || "" }),
          el("span", { class: "kt-name", text: row.name, dir: "auto" }),
          el("b", { text: `${T.look} ${lookOf(row.key)}` }))))))),
    el("footer", { class: "kt-foot" },
      copier(sheetText, !site),
      el("button", { class: "kt-link", type: "button", "data-key": "download", text: T.download, disabled: !site, onclick: () => download(`kalyx-layouts-${stamp().slice(0, 10)}.txt`, sheetText()) }),
      el("button", { class: "kt-link", type: "button", "data-key": "refresh", text: T.refresh, onclick: () => { load(); if (!site) survey(); } })),
  ].filter(Boolean);

  const drawPanel = () => {
    side.hidden = !on || !panel;
    if (side.hidden) return side.replaceChildren();
    const focused = side.contains(document.activeElement) ? document.activeElement.dataset.key : null;
    const scrolled = side.querySelector(".kt-scroll")?.scrollTop || 0;
    side.setAttribute("aria-label", panel === "looks" ? T.looks : T.comments);
    side.replaceChildren(...(panel === "looks" ? looksSheet() : commentsList()));
    side.querySelector(".kt-scroll").scrollTop = scrolled;
    if (focused) side.querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
  };

  const draw = (quiet) => {                                      // quiet: a refresh in the background
    drawBar();
    dress();
    drawPins();
    drawCard(quiet);
    drawPanel();
  };

  // ---- actions
  const load = async () => {
    try {
      // ponytail: one request brings every row, and the service stops at 1000. Page through them if testing ever gets there.
      const [list, looks] = await Promise.all([send("GET", "?select=*&order=num.asc"), send("GET", "?select=key,choice", undefined, undefined, LOOKS)]);
      rows = list.filter((row) => UUID.test(row.id)).map((row) => ({ ...row, device: row.device === "phone" ? "phone" : "desktop" }));
      picks = { ...valid(Object.fromEntries(looks.map((row) => [row.key, row.choice]))), ...Object.fromEntries(saving) };
      kept("kalyx-testing-looks", JSON.stringify(picks));
      failed = false;
    } catch { failed = true; }
    draw(true);
  };
  const toggle = (name) => {                                     // the list of comments and the sheet of layouts take turns in one place
    panel = panel === name ? false : name;
    side.replaceChildren();                                      // so one does not open at the other's scroll position
    draw();
    if (panel === "looks" && !site) survey();
  };
  const closePanel = () => {
    const back = panel === "looks" ? looker : lister;
    panel = false;
    draw();
    back.focus();
  };
  // The kinds of page come from the menu, in its order. A kind that many pages share (the areas, the cases) is read
  // from the first of them that its list page links to. Only this site's own pages are ever asked for.
  const survey = async () => {
    siteFailed = false;
    draw(true);
    const read = async (path) => {
      const response = await fetch(new URL(path, ROOT));
      if (!response.ok) throw new Error(String(response.status));
      return new DOMParser().parseFromString(await response.text(), "text/html");
    };
    const group = (path, name, doc, shared) => ({
      name, shared,
      rows: sectionsOf(doc, templateOf(path)).map((section) => ({ key: section.key, number: section.foot ? "" : section.number, name: nameOf(section) })),
    });
    try {
      const menu = [...document.querySelectorAll(".site-header nav a:not(.lang)")];
      site = (await Promise.all(menu.map(async (link) => {
        const path = pathOf(new URL(link.href)), doc = await read(path);
        const inner = [...doc.querySelectorAll("main a[href]")].map((item) => pathOf(new URL(item.getAttribute("href"), new URL(path, ROOT))))
          .find((linked) => linked.startsWith(path.replace(/\.html$/, "/")));
        return [group(path, link.textContent.trim(), doc), inner && group(inner, T[templateOf(inner)] || templateOf(inner), await read(inner), true)];
      }))).flat().filter(Boolean);
    } catch { siteFailed = true; }
    draw(true);
  };
  const turn = (value) => {
    on = value;
    kept("kalyx-testing", on ? "1" : "0");
    if (!on) { arm(false); open = null; panel = false; }
    draw();
    if (on) load();
  };
  const arm = (value) => {
    armed = on && value;
    if (armed) { open = null; if (device() === "phone") panel = false; }
    document.documentElement.classList.toggle("kt-armed", armed);
    outline.hidden = true;
    draw();
  };
  const shut = () => {
    const back = open && open.id ? pins.get(open.id) : adder;
    open = null;
    draw();
    (back && back.isConnected && !back.hidden ? back : adder).focus({ preventScroll: true });
  };
  const show = (id) => {
    open = { id };
    if (device() === "phone") panel = false;
    draw();
    const item = current();
    if (!item) return;
    reveal(item);
    card.focus({ preventScroll: true });
  };
  const visit = (item) => {                                      // from the list: this page's comment opens, another page's is gone to
    if (item.page === page) return show(item.id);
    const target = new URL(item.page, ROOT);                     // the page name comes from the table: never leave this site on it
    if (target.origin === ROOT.origin && target.pathname.startsWith(ROOT.pathname)) location.href = `${target.href}#kt-${item.id}`;
  };
  const startDraft = (target, x, y) => {
    const anchor = target.ownerSVGElement || target;             // a drawing counts as one thing
    const box = anchor.getBoundingClientRect();
    const section = anchor.closest("[data-look]");               // a comment says which layout it was made on
    open = { draft: {
      selector: pathTo(anchor), spot: `${describe(anchor)}${section ? ` · layout ${section.dataset.look}` : ""}`,
      fx: between((x - box.left) / (box.width || 1), 0, 1), fy: between((y - box.top) / (box.height || 1), 0, 1),
    } };
    arm(false);
    reveal(open.draft);
    card.querySelector("textarea").focus({ preventScroll: true });
  };

  const report = () => {                                         // every comment as plain text, to paste to whoever fixes things
    const every = threads();
    const lines = [`Website comments: ${every.filter((item) => !item.resolved).length} open, ${every.filter((item) => item.resolved).length} resolved`];
    for (const name of [...new Set(every.map((item) => item.page))].sort()) {
      lines.push("", name);
      for (const item of every.filter((one) => one.page === name)) {
        lines.push(`  #${item.number} · ${item.device} · ${item.vw} x ${item.vh} px · ${item.resolved ? "resolved" : "open"} · ${item.author || "visitor"} · ${item.created_at.slice(0, 16).replace("T", " ")} UTC`,
          `    on: ${item.spot}`, ...item.body.split("\n").map((line) => `    ${line}`),
          ...item.replies.map((reply) => `    > ${reply.author || "visitor"} (${reply.device}): ${reply.body.replace(/\n/g, " ")}`));
      }
    }
    return lines.join("\n");
  };
  const stamp = () => new Date().toLocaleString("sv-SE").slice(0, 16);   // "2026-12-30 14:05", by this computer's clock
  const sheetText = () => {                                      // the sheet of layouts as plain text, to paste to whoever makes the picks final
    const lines = [T.sheetTitle, `${stamp()} · ${changed()}`];
    for (const group of sheetGroups()) {
      lines.push("", group.shared ? `${group.name} (${T.shared})` : group.name);
      for (const row of group.rows) {
        const look = lookOf(row.key);
        lines.push(`  ${String(row.number || "").padStart(2)}${row.number ? "." : " "} ${row.name} · ${T.look} ${look}${look === 1 ? `, ${T.asBuilt}` : ""}${row.stray ? "" : `  [${row.key}]`}`);
      }
    }
    return lines.join("\n");
  };
  const download = (name, text) => {
    const link = el("a", { href: URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" })), download: name });
    root.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const box = el("textarea", { class: "sr" });
      box.value = text;
      root.append(box);
      box.select();
      document.execCommand("copy");
      box.remove();
    }
  };

  // ---- listening
  document.addEventListener("click", (event) => {                // while armed, a click on the page places a comment and does nothing else
    if (!armed || event.target.closest(".kt")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    startDraft(event.target, event.clientX, event.clientY);
  }, true);
  document.addEventListener("click", () => {                     // a menu or a filter may have moved things
    if (on) [60, 400].forEach((wait) => setTimeout(place, wait));
  });
  document.addEventListener("mousemove", (event) => {
    if (!armed || event.target.closest(".kt")) return void (outline.hidden = true);
    const box = (event.target.ownerSVGElement || event.target).getBoundingClientRect(), base = layer.getBoundingClientRect();
    Object.assign(outline.style, { left: `${box.left - base.left}px`, top: `${box.top - base.top}px`, width: `${box.width}px`, height: `${box.height}px` });
    outline.hidden = false;
  });
  document.addEventListener("keydown", (event) => {
    if (!on) return;
    if (event.key === "Escape") {
      if (armed) arm(false);
      else if (open) shut();
      else if (panel) closePanel();
      return;
    }
    const field = event.target.closest && event.target.closest("input, textarea, select, [contenteditable]");
    if ((event.key || "").toLowerCase() === "c" && !field && !event.metaKey && !event.ctrlKey && !event.altKey) arm(!armed);
  });
  let queued = false;
  const later = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; place(); });
  };
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", () => { drawBar(); draftPin.dataset.device = device(); place(); placeCard(); });
  addEventListener("load", place);
  new ResizeObserver(later).observe(document.body);
  if (window.visualViewport) {                                   // keep the phone sheet above the on-screen keyboard
    const keys = () => root.style.setProperty("--kt-keys", `${Math.max(0, innerHeight - visualViewport.height - visualViewport.offsetTop)}px`);
    visualViewport.addEventListener("resize", keys);
    visualViewport.addEventListener("scroll", keys);
  }
  setInterval(() => { if (on && !document.hidden) load(); }, 30000);
  document.addEventListener("visibilitychange", () => { if (on && !document.hidden) load(); });

  // ---- start, once the styles are in
  const styles = el("link", { rel: "stylesheet", href: new URL("testing.css", script.src).href });
  styles.addEventListener("load", async () => {
    document.body.append(root);
    const wanted = (location.hash.match(/^#kt-(.+)$/) || [])[1];  // arriving from the list on another page
    if (wanted && UUID.test(wanted)) { on = true; kept("kalyx-testing", "1"); }
    draw();
    if (!on) return;
    await load();
    if (wanted && UUID.test(wanted)) {
      history.replaceState(null, "", location.pathname + location.search);
      show(wanted);
    }
  });
  document.head.append(styles);
})();
