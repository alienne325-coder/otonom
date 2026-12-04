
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

let currentItems = [];
let currentIndex = 0;
let navigationStack = [];
let currentLevel = "themes";
let currentImageAvailable = false;
let currentImagePath = "";

const levelNames = {
  themes: "THÈMES",
  subthemes: "SOUS-THÈMES",
  illustrations: "ILLUSTRATIONS"
};

// Image de remplacement autonome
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

function loadPreview(item, imageElement, onResult) {
  const path = getImage(item);

  imageElement.onerror = () => {
    imageElement.onerror = null;
    imageElement.src = fallbackImage;
    onResult(false, path);
  };

  imageElement.onload = () => {
    onResult(true, path);
  };

  if (path) {
    imageElement.src = path;
  } else {
    imageElement.onerror = null;
    imageElement.onload = null;
    imageElement.src = fallbackImage;
    onResult(false, "");
  }
}

function renderCurrentItem() {
  if (!currentItems.length) {
    heroTitle.textContent = "Aucun élément disponible";
    enterButton.hidden = true;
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

  const hasChildren =
    currentLevel === "themes" ||
    currentLevel === "subthemes";

  enterButton.hidden = !hasChildren;
  enterButton.innerHTML = 'Découvrir <span>→</span>';

  heroImage.style.display = "block";

  loadPreview(item, heroImage, (available, path) => {
    // Ne conserve que le résultat correspondant à l'élément actuel.
    if (currentItems[currentIndex] !== item) return;

    currentImageAvailable = available;
    currentImagePath = path;
  });

  // Met à jour la collection active dans la barre du bas.
  if (currentLevel === "themes") {
    document.querySelectorAll(".collection-link").forEach((link) => {
      link.classList.toggle(
        "active",
        link.dataset.themeId === item.id
      );
    });
  }
}

function changeItem(direction) {
  if (!currentItems.length) return;

  currentIndex =
    (currentIndex + direction + currentItems.length) %
    currentItems.length;

  renderCurrentItem();
}

function enterCurrentItem() {
  const item = currentItems[currentIndex];
  if (!item) return;

  let children = [];
  let nextLevel = "";

  if (currentLevel === "themes") {
    children = item.subthemes || [];
    nextLevel = "subthemes";
  } else if (currentLevel === "subthemes") {
    children = item.illustrations || [];
    nextLevel = "illustrations";
  } else {
    return;
  }

  if (!children.length) return;

  navigationStack.push({
    items: currentItems,
    index: currentIndex,
    level: currentLevel
  });

  currentItems = children;
  currentIndex = 0;
  currentLevel = nextLevel;

  renderCurrentItem();
}

function goBack() {
  if (!navigationStack.length) return;

  const previous = navigationStack.pop();

  currentItems = previous.items;
  currentIndex = previous.index;
  currentLevel = previous.level;

  renderCurrentItem();
}

// Grille de sélection
function openPicker() {
  if (!currentItems.length) return;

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
  pickerBackdrop.hidden = true;

  if (imageDialog.hidden) {
    document.body.style.overflow = "";
  }
}

// Dialogue d'aperçu et de téléchargement
function openImageDialog() {
  if (!currentItems.length) return;

  const item = currentItems[currentIndex];

  dialogTitle.textContent = item.name || "Illustration";
  dialogMessage.textContent = "Vérification de l'image…";
  dialogMessage.classList.remove("dialog-error");

  downloadButton.disabled = true;
  downloadButton.textContent = "Vérification…";

  imageDialog.hidden = false;
  document.body.style.overflow = "hidden";

  loadPreview(item, dialogImage, (available, path) => {
    if (currentItems[currentIndex] !== item) return;

    currentImageAvailable = available;
    currentImagePath = path;

    if (available) {
      dialogMessage.textContent = "Image disponible. Tu peux la télécharger.";
      dialogMessage.classList.remove("dialog-error");
      downloadButton.disabled = false;
      downloadButton.textContent = "Télécharger l'image ↓";
    } else {
      dialogMessage.textContent =
        "Cette image est introuvable. Le téléchargement est désactivé.";
      dialogMessage.classList.add("dialog-error");
      downloadButton.disabled = true;
      downloadButton.textContent = "Téléchargement indisponible";
    }
  });
}

function closeImageDialog() {
  imageDialog.hidden = true;

  if (pickerBackdrop.hidden) {
    document.body.style.overflow = "";
  }
}

async function downloadCurrentImage() {
  if (!currentImageAvailable || !currentImagePath) return;

  try {
    const response = await fetch(currentImagePath);

    if (!response.ok) {
      throw new Error("Image introuvable");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download =
      (currentItems[currentIndex].id || "illustration") +
      "." +
      (blob.type.includes("png") ? "png" :
       blob.type.includes("webp") ? "webp" : "jpg");

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

  } catch (error) {
    dialogMessage.textContent =
      "Le téléchargement a échoué. Vérifie que le fichier image existe.";
    dialogMessage.classList.add("dialog-error");
    downloadButton.disabled = true;
    downloadButton.textContent = "Téléchargement indisponible";
  }
}

// Événements
document.getElementById("openPicker")
  ?.addEventListener("click", openPicker);

document.getElementById("closePicker")
  ?.addEventListener("click", closePicker);

backButton?.addEventListener("click", goBack);
enterButton?.addEventListener("click", enterCurrentItem);

pickerBackdrop?.addEventListener("click", (event) => {
  if (event.target === pickerBackdrop) closePicker();
});

document.getElementById("closeImageDialog")
  ?.addEventListener("click", closeImageDialog);

imageDialog?.addEventListener("click", (event) => {
  if (event.target === imageDialog) closeImageDialog();
});

downloadButton?.addEventListener("click", downloadCurrentImage);

// Le bloc image ouvre la boîte de dialogue.
// Pour les thèmes et sous-thèmes, le bouton Découvrir
// reste le moyen d'entrer dans le niveau suivant.
heroCard?.addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  openImageDialog();
});

// Navigation clavier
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

// Navigation tactile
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
    changeItem(deltaX < 0 ? 1 : -1);
  }
}, { passive: true });

// Initialisation du catalogue
async function initializeMobile() {
  try {
    const catalogue = await window.OTONOM_DATA_READY;

    currentItems = catalogue.themes || [];
    currentLevel = "themes";
    currentIndex = 0;

    const requestedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    if (requestedTheme) {
      const index = currentItems.findIndex(
        (theme) => theme.id === requestedTheme
      );

      if (index >= 0) currentIndex = index;
    }

    if (!currentItems.length) {
      heroTitle.textContent = "Aucun thème disponible";
      enterButton.hidden = true;
      return;
    }

    renderCurrentItem();

  } catch (error) {
    console.error("Erreur d'initialisation mobile :", error);
    heroTitle.textContent = "Impossible de charger le catalogue";
    heroDescription.textContent =
      "Vérifie le chargement de catalogue.json et des fichiers de thèmes.";
    enterButton.hidden = true;
  }
}

initializeMobile();
