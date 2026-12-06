
// --------------------------------------------------
// OTONOM’BOX — Navigation mobile
// --------------------------------------------------

const heroCard = document.getElementById("heroCard");
const heroImage = document.getElementById("heroImage");
const heroTitle = document.getElementById("heroTitle");
const heroDescription = document.getElementById("heroDescription");
const itemCounter = document.getElementById("itemCounter");
const levelLabel = document.getElementById("levelLabel");
const enterButton = document.getElementById("enterButton");
const backButton = document.getElementById("backButton");

const pickerBackdrop = document.getElementById("pickerBackdrop");
const pickerGrid = document.getElementById("pickerGrid");
const pickerTitle = document.getElementById("pickerTitle");

const imageDialog = document.getElementById("imageDialog");
const dialogImage = document.getElementById("dialogImage");
const dialogTitle = document.getElementById("dialogTitle");
const dialogMessage = document.getElementById("dialogMessage");
const downloadButton = document.getElementById("downloadImage");
const printButton = document.getElementById("printImage");

let currentItems = [];
let currentIndex = 0;
let navigationStack = [];
let currentLevel = "themes";
let activeThemeId = null;

let dialogImageAvailable = false;
let dialogImagePath = "";
let dialogItem = null;

let heroLoadId = 0;
let dialogLoadId = 0;
let suppressHeroClickUntil = 0;

const levelNames = {
  themes: "THÈMES",
  subthemes: "SOUS-THÈMES",
  illustrations: "ILLUSTRATIONS"
};


// --------------------------------------------------
// Image de remplacement
// --------------------------------------------------

const fallbackImage =
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg"
      width="800" height="1000" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="#e8e5dc"/>
      <circle cx="400" cy="400" r="95" fill="#d2cec2"/>
      <path d="M250 680 L400 500 L550 680"
        fill="none" stroke="#aaa596" stroke-width="18"
        stroke-linecap="round" stroke-linejoin="round"/>
      <text x="400" y="790" text-anchor="middle"
        font-family="Arial" font-size="30" fill="#77756e">
        OTONOM’BOX
      </text>
      <text x="400" y="840" text-anchor="middle"
        font-family="Arial" font-size="22" fill="#929087">
        Image indisponible
      </text>
    </svg>
  `);


function getImage(item) {
  return item && typeof item.image === "string"
    ? item.image.trim()
    : "";
}


// Charge une image et indique si le fichier original existe.
function loadPreview(item, imageElement, onResult) {
  const path = getImage(item);

  imageElement.onload = null;
  imageElement.onerror = null;

  if (!path) {
    imageElement.src = fallbackImage;
    onResult(false, "");
    return;
  }

  imageElement.onload = () => {
    imageElement.onload = null;
    imageElement.onerror = null;
    onResult(true, path);
  };

  imageElement.onerror = () => {
    imageElement.onload = null;
    imageElement.onerror = null;
    imageElement.src = fallbackImage;
    onResult(false, path);
  };

  imageElement.src = path;
}


// --------------------------------------------------
// Affichage de l'élément actuel
// --------------------------------------------------

function renderCurrentItem() {
  if (!currentItems.length) {
    heroTitle.textContent = "Aucun élément disponible";
    heroDescription.textContent = "";
    itemCounter.textContent = "00 / 00";
    enterButton.hidden = true;
    heroImage.src = fallbackImage;
    return;
  }

  const item = currentItems[currentIndex];

  heroTitle.textContent = item.name || "Sans titre";
  heroDescription.textContent = item.description || "";

  itemCounter.textContent =
    `${String(currentIndex + 1).padStart(2, "0")} / ` +
    `${String(currentItems.length).padStart(2, "0")}`;

  levelLabel.textContent = levelNames[currentLevel];
  backButton.hidden = navigationStack.length === 0;

  // Le bouton Découvrir n'existe que pour les thèmes
  // et les sous-thèmes.
  const hasChildren =
    currentLevel === "themes" ||
    currentLevel === "subthemes";

  enterButton.hidden = !hasChildren;
  enterButton.innerHTML = 'Découvrir <span>→</span>';

  // Charge l'image principale.
  const thisLoad = ++heroLoadId;

  heroImage.style.display = "block";

  loadPreview(item, heroImage, () => {
    if (thisLoad !== heroLoadId) return;
    if (currentItems[currentIndex] !== item) return;
  });

  // Met à jour la collection active en bas.
  /* const themeToHighlight =
    currentLevel === "themes"
      ? item.id
      : activeThemeId;

  document.querySelectorAll(".collection-link").forEach((link) => {
    const isActive = link.dataset.themeId === themeToHighlight;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }); */


  // Met à jour la sélection de la barre du bas.
  // La sélection dépend de l'URL, et non de l'image affichée.

  /* const selectedThemeFromUrl = new URLSearchParams(
    window.location.search
  ).get("theme");

  document.querySelectorAll(".collection-link").forEach((link) => {
    const isHomeLink = link.classList.contains("home-link");

    const isActive = selectedThemeFromUrl
      ? !isHomeLink &&
        link.dataset.themeId === selectedThemeFromUrl
      : isHomeLink;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }); */

  const selectedThemeFromUrl = new URLSearchParams(
    window.location.search
  ).get("theme");

  document.querySelectorAll(".collection-link").forEach((link) => {
    const isHomeLink = link.classList.contains("home-link");

    const isActive = selectedThemeFromUrl
      ? !isHomeLink && link.dataset.themeId === selectedThemeFromUrl
      : isHomeLink;

    link.classList.toggle("active", isActive);

    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

}


// --------------------------------------------------
// Navigation entre les éléments d'un même niveau
// --------------------------------------------------

function changeItem(direction) {
  if (!currentItems.length) return;

  currentIndex =
    (currentIndex + direction + currentItems.length) %
    currentItems.length;

  renderCurrentItem();
}


// --------------------------------------------------
// Passage au niveau suivant
// --------------------------------------------------

function enterCurrentItem() {
  const item = currentItems[currentIndex];

  if (!item) return;

  let children = [];
  let nextLevel = "";

  if (currentLevel === "themes") {
    children = item.subthemes || [];
    nextLevel = "subthemes";
    activeThemeId = item.id;

  } else if (currentLevel === "subthemes") {
    children = item.illustrations || [];
    nextLevel = "illustrations";

  } else {
    return;
  }

  if (!children.length) {
    heroDescription.textContent =
      "Aucun élément disponible à ce niveau.";
    return;
  }

  navigationStack.push({
    items: currentItems,
    index: currentIndex,
    level: currentLevel,
    themeId: activeThemeId
  });

  currentItems = children;
  currentIndex = 0;
  currentLevel = nextLevel;

  renderCurrentItem();
}


// --------------------------------------------------
// Retour au niveau précédent
// --------------------------------------------------

function goBack() {
  if (!navigationStack.length) return;

  const previous = navigationStack.pop();

  currentItems = previous.items;
  currentIndex = previous.index;
  currentLevel = previous.level;
  activeThemeId = previous.themeId;

  renderCurrentItem();
}


// --------------------------------------------------
// Grille de sélection
// --------------------------------------------------

function openPicker() {
  if (!currentItems.length || !pickerBackdrop || !pickerGrid) {
    return;
  }

  pickerTitle.textContent =
    currentLevel === "themes"
      ? "Tous les thèmes"
      : currentLevel === "subthemes"
        ? "Tous les sous-thèmes"
        : "Toutes les illustrations";

  pickerGrid.innerHTML = "";

  currentItems.forEach((item, index) => {
    const button = document.createElement("button");
    button.className = "picker-item";
    button.type = "button";

    if (index === currentIndex) {
      button.classList.add("selected");
    }

    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.src = getImage(item) || fallbackImage;

    image.onerror = () => {
      image.onerror = null;
      image.src = fallbackImage;
    };

    const title = document.createElement("span");
    title.textContent = item.name || "Sans titre";

    button.append(image, title);

    button.addEventListener("click", () => {
      currentIndex = index;
      renderCurrentItem();
      closePicker();
    });

    pickerGrid.appendChild(button);
  });

  pickerBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}


function closePicker() {
  if (!pickerBackdrop) return;

  pickerBackdrop.hidden = true;

  if (!imageDialog || imageDialog.hidden) {
    document.body.style.overflow = "";
  }
}


// --------------------------------------------------
// Dialogue : réservé aux illustrations
// --------------------------------------------------

function openImageDialog() {
  // Sécurité : aucun dialogue pour les thèmes
  // ou les sous-thèmes.
  if (currentLevel !== "illustrations") return;
  if (!currentItems.length || !imageDialog || !dialogImage) return;

  const item = currentItems[currentIndex];

  dialogItem = item;
  dialogImageAvailable = false;
  dialogImagePath = "";

  dialogTitle.textContent = item.name || "Illustration";
  dialogMessage.textContent = "Vérification de l'image…";
  dialogMessage.classList.remove("dialog-error");

  downloadButton.disabled = true;
  downloadButton.setAttribute("aria-label", "Vérification de l’image");
  printButton.disabled = true;

  imageDialog.hidden = false;
  document.body.style.overflow = "hidden";

  const thisLoad = ++dialogLoadId;

  loadPreview(item, dialogImage, (available, path) => {
    if (thisLoad !== dialogLoadId) return;
    if (dialogItem !== item) return;
    if (imageDialog.hidden) return;

    dialogImageAvailable = available;
    dialogImagePath = available ? path : "";

    if (available) {
      dialogMessage.textContent =
        "Image disponible. Tu peux la partager ou la télécharger.";

      dialogMessage.classList.remove("dialog-error");

      downloadButton.disabled = false;
      downloadButton.setAttribute("aria-label", "Télécharger l’image");
      printButton.disabled = false;

    } else {
      dialogMessage.textContent =
        "Cette image est introuvable. Le partage et le téléchargement sont désactivés.";

      dialogMessage.classList.add("dialog-error");

      downloadButton.disabled = true;
      downloadButton.setAttribute("aria-label", "Téléchargement indisponible");
      printButton.disabled = true;
    }
  });
}


function closeImageDialog() {
  if (!imageDialog) return;

  imageDialog.hidden = true;

  dialogLoadId++;
  dialogImageAvailable = false;
  dialogImagePath = "";
  dialogItem = null;

  if (dialogImage) {
    dialogImage.onload = null;
    dialogImage.onerror = null;
  }

  if (!pickerBackdrop || pickerBackdrop.hidden) {
    document.body.style.overflow = "";
  }
}


// --------------------------------------------------
// Téléchargement de l'illustration
// --------------------------------------------------

async function printWithThermalApp(image) {
  const imagePath = typeof image === "string"
    ? image
    : image && (image.currentSrc || image.src);

  if (!imagePath) {
    dialogMessage.textContent = "Aucune image à partager.";
    dialogMessage.classList.add("dialog-error");
    return;
  }

  if (
    typeof navigator.share !== "function" ||
    typeof navigator.canShare !== "function" ||
    typeof File !== "function"
  ) {
    dialogMessage.textContent =
      "Le partage de fichiers n’est pas disponible sur ce navigateur. Tu peux télécharger l’image.";
    dialogMessage.classList.add("dialog-error");
    return;
  }

  printButton.disabled = true;
  dialogMessage.textContent =
    "Choisis TinyPrint dans le menu de partage si l’application est proposée.";
  dialogMessage.classList.remove("dialog-error");

  try {
    const response = await fetch(imagePath);

    if (!response.ok) {
      throw new Error("Image introuvable");
    }

    const blob = await response.blob();

    if (!blob.size || !blob.type.startsWith("image/")) {
      throw new Error("Le fichier reçu n’est pas une image valide");
    }

    const extensionByType = {
      "image/gif": "gif",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp"
    };
    const extension = extensionByType[blob.type] || "img";
    const file = new File(
      [blob],
      `${dialogItem && dialogItem.id ? dialogItem.id : "illustration"}.${extension}`,
      { type: blob.type }
    );

    if (!navigator.canShare({ files: [file] })) {
      dialogMessage.textContent =
        "Le partage d’images n’est pas pris en charge ici. Tu peux télécharger l’image.";
      dialogMessage.classList.add("dialog-error");
      return;
    }

    await navigator.share({
      files: [file],
      title: dialogItem && dialogItem.name
        ? dialogItem.name
        : "Illustration"
    });

    dialogMessage.textContent = "Partage terminé.";
  } catch (error) {
    if (error.name === "AbortError") return;

    console.error("Erreur de partage de l’image :", error);
    dialogMessage.textContent =
      "Le partage a échoué. Vérifie que le fichier image existe.";
    dialogMessage.classList.add("dialog-error");
  } finally {
    printButton.disabled = !dialogImageAvailable;
  }
}

async function downloadCurrentImage() {
  if (!dialogImageAvailable || !dialogImagePath || !dialogItem) {
    return;
  }

  const itemToDownload = dialogItem;
  const pathToDownload = dialogImagePath;

  downloadButton.disabled = true;
  downloadButton.setAttribute("aria-label", "Téléchargement en cours");

  try {
    const response = await fetch(pathToDownload);

    if (!response.ok) {
      throw new Error("Image introuvable");
    }

    const blob = await response.blob();

    if (!blob.size) {
      throw new Error("Fichier image vide");
    }

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;

    const extension =
      blob.type.includes("png") ? "png" :
      blob.type.includes("webp") ? "webp" :
      blob.type.includes("gif") ? "gif" :
      blob.type.includes("jpeg") || blob.type.includes("jpg") ? "jpg" :
      pathToDownload.split("?")[0].split(".").pop() || "jpg";

    link.download =
      (itemToDownload.id || "illustration") +
      "." +
      extension;

    document.body.appendChild(link);
    link.click();
    link.remove();

    // Petite temporisation pour les navigateurs mobiles.
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    dialogMessage.textContent = "Téléchargement lancé.";

  } catch (error) {
    console.error("Erreur de téléchargement :", error);

    dialogMessage.textContent =
      "Le téléchargement a échoué. Vérifie que le fichier image existe.";

    dialogMessage.classList.add("dialog-error");

    downloadButton.disabled = true;
    downloadButton.setAttribute("aria-label", "Téléchargement indisponible");
  }
}


// --------------------------------------------------
// Événements des boutons
// --------------------------------------------------

document.getElementById("openPicker")
  ?.addEventListener("click", openPicker);

document.getElementById("closePicker")
  ?.addEventListener("click", closePicker);

backButton?.addEventListener("click", goBack);

// Le bouton Découvrir navigue au niveau suivant.
enterButton?.addEventListener("click", enterCurrentItem);

pickerBackdrop?.addEventListener("click", (event) => {
  if (event.target === pickerBackdrop) {
    closePicker();
  }
});

document.getElementById("closeImageDialog")
  ?.addEventListener("click", closeImageDialog);

imageDialog?.addEventListener("click", (event) => {
  if (event.target === imageDialog) {
    closeImageDialog();
  }
});

downloadButton?.addEventListener("click", downloadCurrentImage);
printButton?.addEventListener("click", () => {
  if (dialogImageAvailable) {
    printWithThermalApp(dialogImage);
  }
});


// --------------------------------------------------
// Clic sur la grande image
// --------------------------------------------------

heroCard?.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;

  // Évite qu'un clic déclenché juste après un balayage
  // ouvre involontairement le dialogue.
  if (Date.now() < suppressHeroClickUntil) return;

  if (currentLevel === "themes" || currentLevel === "subthemes") {
    enterCurrentItem();
    return;
  }

  if (currentLevel === "illustrations") {
    openImageDialog();
  }
});


// --------------------------------------------------
// Navigation clavier
// --------------------------------------------------

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (imageDialog && !imageDialog.hidden) {
      closeImageDialog();
    } else if (pickerBackdrop && !pickerBackdrop.hidden) {
      closePicker();
    }

    return;
  }

  if (imageDialog && !imageDialog.hidden) return;
  if (pickerBackdrop && !pickerBackdrop.hidden) return;

  if (event.key === "ArrowRight") changeItem(1);
  if (event.key === "ArrowLeft") changeItem(-1);
});


// --------------------------------------------------
// Navigation tactile
// --------------------------------------------------

let touchStartX = 0;
let touchStartY = 0;

heroCard?.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].screenX;
  touchStartY = event.changedTouches[0].screenY;
}, { passive: true });

heroCard?.addEventListener("touchend", (event) => {
  const deltaX = event.changedTouches[0].screenX - touchStartX;
  const deltaY = event.changedTouches[0].screenY - touchStartY;

  if (
    Math.abs(deltaX) > 55 &&
    Math.abs(deltaX) > Math.abs(deltaY)
  ) {
    suppressHeroClickUntil = Date.now() + 500;
    changeItem(deltaX < 0 ? 1 : -1);
  }
}, { passive: true });


// --------------------------------------------------
// Initialisation du catalogue
// --------------------------------------------------

async function initializeMobile() {
  try {
    const catalogue = await window.OTONOM_DATA_READY;

    currentItems = catalogue.themes || [];
    currentLevel = "themes";
    currentIndex = 0;
    navigationStack = [];
    activeThemeId = null;

    const requestedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    // Si une collection est sélectionnée dans la barre du bas,
    // on ouvre directement ses sous-thèmes.
    if (requestedTheme) {
      const themeIndex = currentItems.findIndex(
        (theme) => theme.id === requestedTheme
      );

      if (themeIndex >= 0) {
        const selectedTheme = currentItems[themeIndex];

        activeThemeId = selectedTheme.id;

        navigationStack.push({
          items: currentItems,
          index: themeIndex,
          level: "themes",
          themeId: null
        });

        currentItems = selectedTheme.subthemes || [];
        currentIndex = 0;
        currentLevel = "subthemes";
      }
    }

    if (!currentItems.length) {
      heroTitle.textContent = "Aucun élément disponible";
      heroDescription.textContent =
        "Aucun contenu n'a été trouvé à ce niveau.";
      enterButton.hidden = true;
      heroImage.src = fallbackImage;
      return;
    }

    renderCurrentItem();

  } catch (error) {
    console.error("Erreur d'initialisation mobile :", error);

    heroTitle.textContent = "Impossible de charger le catalogue";
    heroDescription.textContent =
      "Vérifie le chargement de catalogue.json et des fichiers de thèmes.";

    enterButton.hidden = true;
    heroImage.src = fallbackImage;
  }
}

initializeMobile();
