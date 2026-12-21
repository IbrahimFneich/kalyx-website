// Kalyx website: the folding menu, the case filter and the consultation request form. Nothing else needs a script.
(() => {
  // ---- menu on small screens
  const menuButton = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  if (menuButton && nav) {
    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      menuButton.setAttribute("aria-expanded", String(open));
    };
    menuButton.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setOpen(false);
        menuButton.focus();
      }
    });
  }

  // ---- Our work: show the cases of one service area
  const chips = [...document.querySelectorAll(".chip[data-filter]")];
  if (chips.length) {
    const rows = [...document.querySelectorAll(".case-list > li")];
    const empty = document.querySelector(".empty");
    chips.forEach((chip) => chip.addEventListener("click", () => {
      const area = chip.dataset.filter;
      chips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
      let shown = 0;
      rows.forEach((row) => {
        const match = !area || row.dataset.areas.split(" ").includes(area);
        row.hidden = !match;
        shown += match ? 1 : 0;
      });
      if (empty) empty.hidden = shown > 0;
    }));
  }

  // ---- consultation request form
  const form = document.querySelector("form.request");
  if (!form) return;
  const status = form.querySelector(".form-status");
  const submit = form.querySelector("[type=submit]");
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const problem = (control) => {                       // "" when the field is fine, else the message to show
    const field = control.closest(".field");
    const value = control.value.trim();
    if (control.required && !value) return field.dataset.missing;
    if (control.type === "email" && value && !EMAIL.test(value)) return field.dataset.invalid;
    if (control.type === "tel" && value && (value.match(/\d/g) || []).length < 6) return field.dataset.invalid;
    return "";
  };
  const check = (control) => {
    const message = problem(control) || "";
    const error = control.closest(".field").querySelector(".err");
    control.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    error.hidden = !message;
    return !message;
  };
  const say = (kind) => {
    const message = form.querySelector(`[data-status="${kind}"]`).cloneNode(true);
    message.hidden = false;
    message.removeAttribute("data-status");
    status.replaceChildren(message);
  };
  const controls = [...form.querySelectorAll("input, select, textarea")];
  // A field is checked when the form is sent, then again as it is corrected. Never on blur: a message that
  // appears or goes while the pointer is going down on "Send request" moves the button from under it.
  controls.forEach((control) => ["input", "change"].forEach((type) => control.addEventListener(type, () => {
    if (control.getAttribute("aria-invalid") === "true") check(control);
  })));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const invalid = controls.filter((control) => !check(control));
    if (invalid.length) {
      status.replaceChildren();
      invalid[0].focus();
      return;
    }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) {                                   // no inbox is connected yet: say so instead of pretending
      say("note");
      return;
    }
    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = form.dataset.sending;
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      controls.forEach((control) => control.removeAttribute("aria-invalid"));
      say("ok");
    } catch {
      say("bad");
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });
})();
