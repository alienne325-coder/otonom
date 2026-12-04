
const themes = [
  {
    id: "dessins-animes",
    title: "Dessins animés",
    emoji: "🎬",
    color: "#e9e5f1",
    description: "Personnages et univers",

    subthemes: [
      {
        id: "personnages",
        title: "Personnages",
        emoji: "🧸",
        color: "#f2e6df",

        illustrations: [
          { id: "petit-ours", title: "Petit ours", emoji: "🐻" },
          { id: "chat-rigolo", title: "Chat rigolo", emoji: "🐱" },
          { id: "petit-robot", title: "Petit robot", emoji: "🤖" }
        ]
      },
      {
        id: "aventures",
        title: "Aventures",
        emoji: "🚀",
        color: "#e1ebee",

        illustrations: [
          { id: "fusee", title: "La fusée", emoji: "🚀" },
          { id: "planete", title: "La planète", emoji: "🪐" },
          { id: "tresor", title: "Le trésor", emoji: "💎" }
        ]
      }
    ]
  },

  {
    id: "sports",
    title: "Sports",
    emoji: "⚽",
    color: "#e4ecdf",
    description: "Bouge et amuse-toi",

    subthemes: [
      {
        id: "football",
        title: "Football",
        emoji: "⚽",
        color: "#e4ecdf",

        illustrations: [
          { id: "ballon", title: "Ballon de foot", emoji: "⚽" },
          { id: "maillot", title: "Maillot", emoji: "👕" },
          { id: "trophee", title: "Trophée", emoji: "🏆" }
        ]
      },
      {
        id: "tennis",
        title: "Tennis",
        emoji: "🎾",
        color: "#f1edcf",

        illustrations: [
          { id: "raquette", title: "Raquette", emoji: "🎾" },
          { id: "balle", title: "Balle de tennis", emoji: "🟡" },
          { id: "terrain", title: "Terrain", emoji: "🏟️" }
        ]
      }
    ]
  },

  {
    id: "nature",
    title: "Nature",
    emoji: "🌿",
    color: "#e1ece5",
    description: "Animaux et végétaux",

    subthemes: [
      {
        id: "animaux",
        title: "Animaux",
        emoji: "🦊",
        color: "#f2e6d9",

        illustrations: [
          { id: "renard", title: "Renard", emoji: "🦊" },
          { id: "papillon", title: "Papillon", emoji: "🦋" },
          { id: "tortue", title: "Tortue", emoji: "🐢" }
        ]
      },
      {
        id: "fleurs",
        title: "Fleurs",
        emoji: "🌼",
        color: "#f2ebd8",

        illustrations: [
          { id: "marguerite", title: "Marguerite", emoji: "🌼" },
          { id: "tournesol", title: "Tournesol", emoji: "🌻" },
          { id: "tulipe", title: "Tulipe", emoji: "🌷" }
        ]
      }
    ]
  }
];

const grid = document.getElementById("galleryGrid");
const sectionTitle = document.getElementById("sectionTitle");
const eyebrow = document.getElementById("sectionEyebrow");
const count = document.getElementById("itemCount");
const breadcrumbs = document.getElementById("breadcrumbs");
const emptyState = document.getElementById("emptyState");

const dialog = document.getElementById("downloadDialog");
const dialogBackdrop = document.getElementById("dialogBackdrop");
const dialogPreview = document.getElementById("dialogPreview");
const dialogTitle = document.getElementById("dialogTitle");
const dialogDescription = document.getElementById("dialogDescription");

let currentTheme = null;
let currentSubtheme = null;
let selectedIllustration = null;

// Création des cartes
function createCard(item, type) {
  const button = document.createElement("button");
  button.className = "gallery-card";
  button.type = "button";

  const visual = document.createElement("div");
  visual.className = "card-visual";
  visual.style.setProperty("--card-bg", item.color || "#e8ede3");

  if (type === "illustration" && item.image) {
    const image = document.createElement("img");
    image.src = item.image;
    image.alt = item.title;
    image.className = "card-image";
    image.loading = "lazy";
    button.append(image);
  } else {
    const emoji = document.createElement("span");
    emoji.className = "card-emoji";
    emoji.textContent = item.emoji || "✦";
    visual.append(emoji);
    button.append(visual);
  }

  const info = document.createElement("div");
  info.className = "card-info";

  const copy = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = item.title;
  copy.append(heading);

  if (type === "theme" && item.description) {
    const description = document.createElement("p");
    description.textContent = item.description;
    copy.append(description);
  }

  const arrow = document.createElement("span");
  arrow.className = "card-arrow";
  arrow.textContent = "↗";

  info.append(copy, arrow);
  button.append(info);

  button.addEventListener("click", () => {
    if (type === "theme") openTheme(item);
    if (type === "subtheme") openSubtheme(item);
    if (type === "illustration") openDownload(item);
  });

  return button;
}

// Affichage de la grille
function render(items, type) {
  grid.replaceChildren();

  emptyState.hidden = items.length > 0;
  count.textContent = `${items.length} élément(s)`;

  items.forEach(item => {
    grid.append(createCard(item, type));
  });
}

// Fil d'Ariane
function updateBreadcrumbs() {
  breadcrumbs.replaceChildren();

  const home = document.createElement("button");
  home.textContent = "Toutes les collections";
  home.addEventListener("click", showHome);

  breadcrumbs.append(home);

  if (currentTheme) {
    const separator = document.createElement("span");
    separator.className = "separator";
    separator.textContent = "›";
    breadcrumbs.append(separator);

    if (currentSubtheme) {
      const themeButton = document.createElement("button");
      themeButton.textContent = currentTheme.title;
      themeButton.addEventListener("click", () => openTheme(currentTheme));
      breadcrumbs.append(themeButton);

      const separator2 = document.createElement("span");
      separator2.className = "separator";
      separator2.textContent = "›";
      breadcrumbs.append(separator2);
    }

    const current = document.createElement("span");
    current.className = "crumb-current";
    current.textContent = currentSubtheme
      ? currentSubtheme.title
      : currentTheme.title;

    breadcrumbs.append(current);
  }
}

// Page principale des collections
function showHome() {
  currentTheme = null;
  currentSubtheme = null;

  eyebrow.textContent = "À EXPLORER";
  sectionTitle.textContent = "Choisis ton univers";

  updateBreadcrumbs();
  render(themes, "theme");
}

// Sous-thèmes
function openTheme(theme) {
  currentTheme = theme;
  currentSubtheme = null;

  eyebrow.textContent = "UNIVERS";
  sectionTitle.textContent = theme.title;

  updateBreadcrumbs();
  render(theme.subthemes, "subtheme");
}

// Illustrations
function openSubtheme(subtheme) {
  currentSubtheme = subtheme;

  eyebrow.textContent = "COLLECTION";
  sectionTitle.textContent = subtheme.title;

  updateBreadcrumbs();
  render(subtheme.illustrations, "illustration");
}

// Fenêtre de téléchargement
function openDownload(illustration) {
  selectedIllustration = illustration;

  dialogTitle.textContent = illustration.title;
  dialogDescription.textContent =
    `Souhaites-tu télécharger « ${illustration.title} » ?`;

  dialogPreview.replaceChildren();

  if (illustration.image) {
    const image = document.createElement("img");
    image.src = illustration.image;
    image.alt = illustration.title;
    image.style.maxWidth = "100%";
    image.style.maxHeight = "100%";
    dialogPreview.append(image);
  } else {
    dialogPreview.textContent = illustration.emoji || "✦";
  }

  dialogBackdrop.classList.add("visible");
  dialog.showModal();
}

function closeDownload() {
  if (dialog.open) dialog.close();

  dialogBackdrop.classList.remove("visible");
  selectedIllustration = null;
}

// Téléchargement
function downloadIllustration() {
  if (!selectedIllustration) return;

  if (selectedIllustration.image) {
    const link = document.createElement("a");
    link.href = selectedIllustration.image;
    link.download =
      selectedIllustration.filename || `${selectedIllustration.id}.png`;
    document.body.append(link);
    link.click();
    link.remove();
  } else {
    const emoji = selectedIllustration.emoji || "✦";

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="1000" height="1000">
        <rect width="100%" height="100%" fill="#e8ede3"/>
        <text x="50%" y="50%"
              dominant-baseline="middle"
              text-anchor="middle"
              font-size="300">${emoji}</text>
      </svg>`;

    const blob = new Blob([svg], {
      type: "image/svg+xml;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${selectedIllustration.id}.svg`;

    document.body.append(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  closeDownload();
}

// Événements
document.getElementById("closeDialog")
  .addEventListener("click", closeDownload);

document.getElementById("cancelDownload")
  .addEventListener("click", closeDownload);

document.getElementById("confirmDownload")
  .addEventListener("click", downloadIllustration);

dialogBackdrop.addEventListener("click", closeDownload);

// Démarrage
showHome();
