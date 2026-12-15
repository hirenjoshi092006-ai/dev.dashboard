if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

// Two-state color-scheme toggle (system default vs. literal override)
const themeToggle = document.getElementById("theme-toggle");
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

if (themeToggle && colorSchemeMeta) {
  const darkSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const readStoredScheme = () => {
    try {
      const value = localStorage.getItem("color-scheme");
      return value === "light" || value === "dark" ? value : null;
    } catch {
      return null;
    }
  };

  const applyScheme = (scheme) => {
    colorSchemeMeta.content = scheme ?? "light dark";
  };

  themeToggle.addEventListener("click", () => {
    const system = darkSchemeQuery.matches ? "dark" : "light";
    const current = readStoredScheme() ?? system;
    const target = current === "dark" ? "light" : "dark";

    if (target !== system) {
      try {
        localStorage.setItem("color-scheme", target);
      } catch {}
      applyScheme(target);
    } else {
      try {
        localStorage.removeItem("color-scheme");
      } catch {}
      applyScheme(null);
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
      applyScheme(readStoredScheme());
    }
  });
}

const sidebar = document.getElementById("sidebar");
const nav = document.getElementById("workspace-menu");
const menuButton = sidebar?.querySelector(".menu-button");

if (sidebar && nav && menuButton) {
  const narrowMedia = window.matchMedia("(width < 56rem)");

  const syncShellMode = (isNarrow) => {
    sidebar.classList.toggle("has-popover-nav", isNarrow);
    if (isNarrow) {
      nav.setAttribute("popover", "auto");
    } else {
      nav.removeAttribute("popover");
      menuButton.setAttribute("aria-expanded", "false");
    }
  };

  syncShellMode(narrowMedia.matches);
  narrowMedia.addEventListener("change", (event) => syncShellMode(event.matches));

  nav.addEventListener("toggle", (event) => {
    menuButton.setAttribute("aria-expanded", String(event.newState === "open"));
  });

  nav.addEventListener("click", (event) => {
    if (narrowMedia.matches && event.target.closest("a") && nav.matches(":popover-open")) {
      nav.hidePopover?.();
    }
  });
}

// Accessible form error synchronization & demo submission preview
const contactForm = document.getElementById("demo-contact-form");
if (contactForm) {
  const preview = document.getElementById("contact-preview");
  const previewSummary = document.getElementById("contact-preview-summary");
  const dismissPreview = document.getElementById("dismiss-preview");

  const announcer = document.createElement("div");
  announcer.setAttribute("aria-live", "polite");
  announcer.classList.add("visually-hidden");
  document.body.append(announcer);

  let announceTimer;
  let announcedField;
  const flagged = new WeakSet();
  const announced = new WeakSet();

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
    else el.removeAttribute("aria-describedby");
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    return copy.textContent.replace(/\s+/g, " ").trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : "";
    clearTimeout(announceTimer);
    announcer.textContent = "";
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 500);
  };

  const syncAria = (el, announce = false) => {
    if (!el.matches?.("input, select, textarea")) return;
    const invalid = el.matches(":user-invalid");
    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute("aria-invalid", "true");
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute("aria-invalid") !== "true") {
      el.setAttribute("aria-invalid", "false");
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = "";
      }
    }
  };

  contactForm
    .querySelectorAll("input, select, textarea")
    .forEach((el) => syncAria(el));

  contactForm.addEventListener("blur", (e) => syncAria(e.target, true), true);
  contactForm.addEventListener("input", (e) => {
    if (e.target.hasAttribute("aria-invalid")) syncAria(e.target);
  });
  contactForm.addEventListener("change", (e) => syncAria(e.target, true), true);
  contactForm.addEventListener(
    "invalid",
    (e) => {
      announced.add(e.target);
      syncAria(e.target);
    },
    true
  );

  contactForm.addEventListener("reset", () => {
    if (preview) preview.hidden = true;
    setTimeout(() => {
      [...contactForm.elements].forEach((el) => syncAria(el));
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.checkValidity()) {
      const firstInvalid = contactForm.querySelector(":invalid");
      firstInvalid?.focus();
      return;
    }

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const scope = String(data.get("scope") || "").trim();
    if (preview && previewSummary) {
      previewSummary.textContent = `Prepared "${scope}" inquiry from ${name} (${email}).`;
      preview.hidden = false;
    }
  });

  dismissPreview?.addEventListener("click", () => {
    if (preview) preview.hidden = true;
    contactForm.querySelector('button[type="submit"]')?.focus();
  });
}
