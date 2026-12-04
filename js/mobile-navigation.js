
// =====================================
// BARRE DE NAVIGATION DU BAS
// =====================================

window.OTONOM_DATA_READY
  .then((catalogue) => {
    const collectionBar = document.getElementById("collectionBar");

    if (!collectionBar) return;

    // Nettoyer la barre avant de la remplir
    collectionBar.innerHTML = "";

    const currentPage = window.location.pathname;
    const selectedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    const isMobileHome =
      (currentPage.endsWith("/mobile.html") ||
      currentPage.endsWith("/")) &&
      !selectedTheme;

    // ---------------------------------
    // 1. ICÔNE ACCUEIL
    // ---------------------------------

    const homeLink = document.createElement("a");

    homeLink.className = "collection-link home-link";
    homeLink.href = "mobile.html";
    homeLink.setAttribute("aria-label", "Accueil");
    homeLink.title = "Accueil";

    homeLink.innerHTML = `
      <span class="collection-icon" aria-hidden="true">⌂</span>
    `;

    /* homeLink.innerHTML = `
      <span class="collection-icon" aria-hidden="true">⌂</span>
      <span>Accueil</span>
    `; */

    // Accueil actif uniquement sans thème sélectionné
    if (isMobileHome) {
      homeLink.classList.add("active");
    }

    collectionBar.appendChild(homeLink);

    // ---------------------------------
    // 2. COLLECTIONS / THÈMES
    // ---------------------------------

    catalogue.themes.forEach((theme) => {
      const link = document.createElement("a");

      link.className = "collection-link";
      link.href = `mobile.html?theme=${encodeURIComponent(theme.id)}`;
      link.textContent = theme.name;

      // Collection active si son thème est sélectionné
      if (selectedTheme === theme.id) {
        link.classList.add("active");
      }

      link.dataset.themeId = theme.id;

      collectionBar.appendChild(link);
    });
  })
  .catch((error) => {
    console.error(
      "Erreur de chargement des collections :",
      error
    );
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
