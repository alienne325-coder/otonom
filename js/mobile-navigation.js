
// =====================================
// BARRE DE NAVIGATION DU BAS
// =====================================

window.OTONOM_DATA_READY
  .then((catalogue) => {
    const collectionBar = document.getElementById("collectionBar");
    if (!collectionBar) return;

    collectionBar.innerHTML = "";

    const currentPage = window.location.pathname;
    const selectedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    const isMobileHome =
      (currentPage.endsWith("/mobile.html") ||
       currentPage.endsWith("/")) &&
      !selectedTheme;

    // ACCUEIL
    const homeLink = document.createElement("a");
    homeLink.className = "collection-link home-link";
    homeLink.href = "mobile.html";
    homeLink.innerHTML = `
      <span class="collection-icon">⌂</span>
      <span>Accueil</span>
    `;

    if (isMobileHome) {
      homeLink.classList.add("active");
    }

    collectionBar.appendChild(homeLink);

    // COLLECTIONS
    catalogue.themes.forEach((theme) => {
      const link = document.createElement("a");

      link.className = "collection-link";
      link.dataset.themeId = theme.id;
      link.href = `mobile.html?theme=${encodeURIComponent(theme.id)}`;
      link.textContent = theme.name;

      if (selectedTheme === theme.id) {
        link.classList.add("active");
      }

      collectionBar.appendChild(link);
    });
  })
  .catch((error) => {
    console.error("Erreur de chargement des collections :", error);
  });



// =====================================
// MENU LATÉRAL (DRAWER)
// =====================================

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
  if (
    event.key === "Escape" &&
    drawerBackdrop &&
    !drawerBackdrop.hidden
  ) {
    hideDrawer();
  }
});
