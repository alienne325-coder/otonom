
// Barre des collections et menu latéral OTONOM’BOX

const collectionBar = document.getElementById("collectionBar");

async function initializeMobileNavigation() {
  try {
    if (!window.OTONOM_DATA_READY) {
      throw new Error("Le catalogue n'est pas initialisé.");
    }

    const catalogue = await window.OTONOM_DATA_READY;

    if (!collectionBar) return;

    collectionBar.innerHTML = "";

    const selectedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    catalogue.themes.forEach((theme, index) => {
      const link = document.createElement("a");

      link.className = "collection-link";
      link.href = `mobile.html?theme=${encodeURIComponent(theme.id)}`;
      link.textContent = theme.name;
      link.dataset.themeId = theme.id;

      // Sur l'accueil, la première collection est active.
      // Si un thème est demandé dans l'URL, c'est lui qui est actif.
      const isActive = selectedTheme
        ? selectedTheme === theme.id
        : index === 0;

      if (isActive) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      }

      collectionBar.appendChild(link);
    });
  } catch (error) {
    console.error(
      "Erreur de chargement des collections :",
      error
    );
  }
}

initializeMobileNavigation();


// --------------------------------------------------
// Drawer latéral
// --------------------------------------------------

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
