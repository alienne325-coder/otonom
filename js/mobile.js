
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

let currentItems = [];
let currentIndex = 0;
let navigationStack = [];
let currentLevel = "themes";

const levelNames = {
  themes: "THÈMES",
  subthemes: "SOUS-THÈMES",
  illustrations: "ILLUSTRATIONS"
};

function getImage(item) {
  return item?.image || "";
}

function renderCurrentItem() {
  if (!currentItems.length) return;

  const item = currentItems[currentIndex];

  heroTitle.textContent = item.name || "Sans titre";
  heroDescription.textContent = item.description || "";

  itemCounter.textContent =
    `${String(currentIndex + 1).padStart(2, "0")} / ${String(currentItems.length).padStart(2, "0")}`;

  levelLabel.textContent = levelNames[currentLevel];

  const image = getImage(item);

  if (image) {
    heroImage.src = image;
    heroImage.alt = item.name || "";
    heroImage.style.display = "block";
  } else {
    heroImage.removeAttribute("src");
    heroImage.style.display = "none";
  }

  const hasChildren =
    currentLevel === "themes" ||
    currentLevel === "subthemes";

  enterButton.hidden = !hasChildren;
  enterButton.innerHTML = hasChildren
    ? 'Découvrir <span>→</span>'
    : 'Illustration sélectionnée';

  backButton.hidden = navigationStack.length === 0;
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

function openPicker() {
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

    if (getImage(item)) {
      image.src = getImage(item);
    } else {
      image.style.display = "none";
    }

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
  document.body.style.overflow = "";
}

// Navigation par boutons
document.getElementById("openPicker")
  .addEventListener("click", openPicker);

document.getElementById("closePicker")
  .addEventListener("click", closePicker);

backButton.addEventListener("click", goBack);
enterButton.addEventListener("click", enterCurrentItem);

pickerBackdrop.addEventListener("click", (event) => {
  if (event.target === pickerBackdrop) {
    closePicker();
  }
});

// Navigation au clavier
document.addEventListener("keydown", (event) => {
  if (!pickerBackdrop.hidden) {
    if (event.key === "Escape") closePicker();
    return;
  }

  if (event.key === "ArrowRight") changeItem(1);
  if (event.key === "ArrowLeft") changeItem(-1);
});

// Navigation par balayage tactile
let touchStartX = 0;
let touchStartY = 0;

heroCard.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].screenX;
  touchStartY = event.changedTouches[0].screenY;
}, { passive: true });

heroCard.addEventListener("touchend", (event) => {
  const endX = event.changedTouches[0].screenX;
  const endY = event.changedTouches[0].screenY;

  const deltaX = endX - touchStartX;
  const deltaY = endY - touchStartY;

  if (Math.abs(deltaX) > 55 &&
      Math.abs(deltaX) > Math.abs(deltaY)) {
    changeItem(deltaX < 0 ? 1 : -1);
  }
}, { passive: true });

// Chargement des données

window.OTONOM_DATA_READY
  .then((catalogue) => {
    currentItems = catalogue.themes || [];

    const requestedTheme = new URLSearchParams(
      window.location.search
    ).get("theme");

    if (requestedTheme) {
      const themeIndex = currentItems.findIndex(
        (theme) => theme.id === requestedTheme
      );

      if (themeIndex >= 0) {
        currentIndex = themeIndex;
      }
    }

    currentLevel = "themes";
    currentIndex = 0;

    if (!currentItems.length) {
      heroTitle.textContent = "Aucun thème disponible";
      enterButton.hidden = true;
      return;
    }

    renderCurrentItem();
  })
  .catch((error) => {
    console.error("Erreur du catalogue :", error);
    heroTitle.textContent = "Catalogue indisponible";
  });
