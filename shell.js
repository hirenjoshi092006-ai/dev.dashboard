
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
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
