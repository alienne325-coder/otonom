
window.OTONOM_DATA_READY.then((catalogue) => {
  const collectionBar = document.getElementById("collectionBar");

  if (collectionBar) {
    const currentPage = window.location.pathname;
    const selectedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    catalogue.themes.forEach((theme) => {
      const link = document.createElement("a");

      link.className = "collection-link";
      link.href = `mobile.html?theme=${encodeURIComponent(theme.id)}`;
      link.textContent = theme.name;

      const isHomePage =
    currentPage.endsWith("/mobile.html") ||
    currentPage.endsWith("/");

    const isActive = selectedTheme
    ? selectedTheme === theme.id
    : isHomePage && catalogue.themes[0]?.id === theme.id;

      if (isActive && selectedTheme === theme.id) {
        link.classList.add("active");
      }

      collectionBar.appendChild(link);
    });
  }
}).catch((error) => {
  console.error("Erreur de chargement des collections :", error);
});

// Drawer latéral
const openDrawer = document.getElementById("openDrawer");
const closeDrawer = document.getElementById("closeDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");

function showDrawer() {
  if (!drawerBackdrop) return;

  drawerBackdrop.hidden = false;
  document.body.style.overflow = "hidden";

  if (openDrawer) {
    openDrawer.setAttribute("aria-expanded", "true");
  }
}

function hideDrawer() {
  if (!drawerBackdrop) return;

  drawerBackdrop.hidden = true;
  document.body.style.overflow = "";

  if (openDrawer) {
    openDrawer.setAttribute("aria-expanded", "false");
    openDrawer.focus();
  }
}

openDrawer?.addEventListener("click", showDrawer);
closeDrawer?.addEventListener("click", hideDrawer);

drawerBackdrop?.addEventListener("click", (event) => {
  if (event.target === drawerBackdrop) {
    hideDrawer();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && drawerBackdrop &&
      !drawerBackdrop.hidden) {
    hideDrawer();
  }
});
