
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
    const requestedSubtheme = new URLSearchParams(
      window.location.search
    ).get("subtheme");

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
      link.textContent = theme.title || theme.name || "Sans titre";

      if (selectedTheme === theme.id) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }

      collectionBar.appendChild(link);
    });

    function renderSubthemes(themeId, selectedSubthemeId) {
      collectionBar.querySelectorAll(".subtheme-link").forEach((link) => {
        link.remove();
      });

      const activeTheme = catalogue.themes.find(
        (theme) => theme.id === themeId
      );
      const subthemes = activeTheme && activeTheme.subthemes
        ? activeTheme.subthemes
        : [];
      const subthemeExists = subthemes.some(
        (subtheme) => subtheme.id === selectedSubthemeId
      );
      const activeSubthemeId = subthemeExists
        ? selectedSubthemeId
        : subthemes[0] && subthemes[0].id;

      subthemes.forEach((subtheme) => {
        const link = document.createElement("a");
        link.className = "collection-link subtheme-link";
        link.dataset.subthemeId = subtheme.id;
        link.href =
          `mobile.html?theme=${encodeURIComponent(activeTheme.id)}` +
          `&subtheme=${encodeURIComponent(subtheme.id)}`;
        link.textContent = subtheme.title || subtheme.name || "Sans titre";

        if (activeSubthemeId === subtheme.id) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }

        collectionBar.appendChild(link);
      });
    }

    if (selectedTheme) {
      collectionBar.classList.add("is-browsing-theme");
      renderSubthemes(selectedTheme, requestedSubtheme);
    }

    window.addEventListener("mobile-navigation-change", (event) => {
      const state = event.detail;
      if (!state) return;

      if (state.level === "subthemes" && state.themeId) {
        collectionBar.classList.add("is-browsing-theme");
        homeLink.classList.remove("active");
        homeLink.removeAttribute("aria-current");

        collectionBar.querySelectorAll("[data-theme-id]").forEach((link) => {
          const isActive = link.dataset.themeId === state.themeId;
          link.classList.toggle("active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });

        renderSubthemes(state.themeId, state.subthemeId);
      } else if (state.level === "themes") {
        collectionBar.classList.remove("is-browsing-theme");
        collectionBar.querySelectorAll(".subtheme-link").forEach((link) => {
          link.remove();
        });
        homeLink.classList.toggle("active", !selectedTheme);
        if (!selectedTheme) {
          homeLink.setAttribute("aria-current", "page");
        } else {
          homeLink.removeAttribute("aria-current");
        }

        collectionBar.querySelectorAll("[data-theme-id]").forEach((link) => {
          const isActive = link.dataset.themeId === selectedTheme;
          link.classList.toggle("active", isActive);
          if (isActive) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }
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
