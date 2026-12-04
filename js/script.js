/* OTONOM’BOX — logique de la galerie
   Pour ajouter du contenu, modifie simplement le tableau "themes" ci-dessous.
   Une illustration peut utiliser "emoji" (aperçu provisoire) ou "image" (chemin vers un fichier).
*/

const themes = [
  {
    id: "dessins-animes", title: "Dessins animés", emoji: "🎬", color: "#e9e5f1",
    description: "Personnages et univers",
    subthemes: [
      { id: "personnages", title: "Personnages", emoji: "🧸", color: "#f2e6df",
        illustrations: [
          { id: "petit-ours", title: "Petit ours", emoji: "🐻" },
          { id: "chat-rigolo", title: "Chat rigolo", emoji: "🐱" },
          { id: "petit-robot", title: "Petit robot", emoji: "🤖" }
        ]
      },
      { id: "aventures", title: "Aventures", emoji: "🚀", color: "#e1ebee",
        illustrations: [
          { id: "fusee", title: "La fusée", emoji: "🚀" },
          { id: "planete", title: "La planète", emoji: "🪐" },
          { id: "tresor", title: "Le trésor", emoji: "💎" }
        ]
      }
    ]
  },
  {
    id: "sports", title: "Sports", emoji: "⚽", color: "#e4ecdf",
    description: "Bouge et amuse-toi",
    subthemes: [
      { id: "football", title: "Football", emoji: "⚽", color: "#e4ecdf",
        illustrations: [
          { id: "ballon", title: "Ballon de foot", emoji: "⚽" },
          { id: "maillot", title: "Maillot", emoji: "👕" },
          { id: "trophee", title: "Trophée", emoji: "🏆" }
        ]
      },
      { id: "tennis", title: "Tennis", emoji: "🎾", color: "#f1edcf",
        illustrations: [
          { id: "raquette", title: "Raquette", emoji: "🎾" },
          { id: "balle", title: "Balle de tennis", emoji: "🟡" },
          { id: "terrain", title: "Terrain", emoji: "🏟️" }
        ]
      }
    ]
  },
  {
    id: "nature", title: "Nature", emoji: "🌿", color: "#e1ece5",
    description: "Animaux et végétaux",
    subthemes: [
      { id: "animaux", title: "Animaux", emoji: "🦊", color: "#f2e6d9",
        illustrations: [
          { id: "renard", title: "Renard", emoji: "🦊" },
          { id: "papillon", title: "Papillon", emoji: "🦋" },
          { id: "tortue", title: "Tortue", emoji: "🐢" }
        ]
      },
      { id: "fleurs", title: "Fleurs", emoji: "🌼", color: "#f2ebd8",
        illustrations: [
          { id: "marguerite", title: "Marguerite", emoji: "🌼" },
          { id: "tournesol", title: "Tournesol", emoji: "🌻" },
          { id: "tulipe", title: "Tulipe", emoji: "🌷" }
        ]
      }
    ]
  }
];

const grid = document.querySelector("#galleryGrid");
const title = document.querySelector("#sectionTitle");
const eyebrow = document.querySelector("#sectionEyebrow");
const count = document.querySelector("#itemCount");
const breadcrumbs = document.querySelector("#breadcrumbs");
const emptyState = document.querySelector("#emptyState");
const dialog = document.querySelector("#downloadDialog");
const dialogBackdrop = document.querySelector("#dialogBackdrop");
const dialogPreview = document.querySelector("#dialogPreview");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogDescription = document.querySelector("#dialogDescription");
const confirmDownload = document.querySelector("#confirmDownload");

let selectedIllustration = null;
let currentTheme = null;
let currentSubtheme = null;

function makeCard({ title, emoji, color, description, image, type, data }) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "gallery-card";
  button.setAttribute("aria-label", `${title}${description ? ` — ${description}` : ""}`);

  const visual = document.createElement("div");
  visual.className = "card-visual";
  visual.style.setProperty("--card-bg", color || "#e8ede3");

  if (image) {
    const img = document.createElement("img");
    img.className = "card-image";
    img.src = image;
    img.alt = title;
    img.loading = "lazy";
    visual.replaceWith(img);
    button.append(img);
  } else {
    const icon = document.createElement("span");
    icon.className = "card-emoji";
    icon.textContent = emoji || "✦";
    visual.append(icon);
    button.append(visual);
  }

  const info = document.createElement("div");
  info.className = "card-info";
  const copy = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = title;
  copy.append(heading);
  if (description) {
    const detail = document.createElement("p");
    detail.textContent = description;
    copy.append(detail);
  }
  const arrow = document.createElement("span");
  arrow.className = "card-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  info.append(copy, arrow);
  button.append(info);

  button.addEventListener("click", () => {
    if (type === "theme") openTheme(data);
    if (type === "subtheme") openSubtheme(data);
    if (type === "illustration") openDownload(data);
  });
  return button;
}

function render(items, type) {
  grid.replaceChildren();
  emptyState.hidden = items.length > 0;
  count.textContent = `${items.length} ${items.length > 1 ? "éléments" : "élément"}`;

  items.forEach(item => {
    const card = makeCard({
      title: item.title,
      emoji: item.emoji,
      color: item.color,
      description: type === "theme" ? item.description : "",
      image: type === "illustration" ? item.image : null,
      type,
      data: item
    });
    grid.append(card);
  });
}

function updateBreadcrumbs() {
  breadcrumbs.replaceChildren();
  const home = document.createElement("button");
  home.type = "button";
  home.textContent = "Tous les thèmes";
  home.addEventListener("click", showHome);
  breadcrumbs.append(home);

  if (currentTheme) {
    const sep = document.createElement("span");
    sep.className = "separator";
    sep.textContent = "›";
    breadcrumbs.append(sep);
    if (currentSubtheme) {
      const themeButton = document.createElement("button");
      themeButton.type = "button";
      themeButton.textContent = currentTheme.title;
      themeButton.addEventListener("click", () => openTheme(currentTheme));
      breadcrumbs.append(themeButton);
      const sep2 = document.createElement("span");
      sep2.className = "separator";
      sep2.textContent = "›";
      breadcrumbs.append(sep2);
      const current = document.createElement("span");
      current.className = "crumb-current";
      current.textContent = currentSubtheme.title;
      breadcrumbs.append(current);
    } else {
      const current = document.createElement("span");
      current.className = "crumb-current";
      current.textContent = currentTheme.title;
      breadcrumbs.append(current);
    }
  } else {
    const current = document.createElement("span");
    current.className = "crumb-current";
    current.textContent = "Tous les thèmes";
    breadcrumbs.append(current);
  }
}

function showHome() {
  currentTheme = null;
  currentSubtheme = null;
  eyebrow.textContent = "À EXPLORER";
  title.textContent = "Choisis ton univers";
  updateBreadcrumbs();
  render(themes, "theme");
}

function openTheme(theme) {
  currentTheme = theme;
  currentSubtheme = null;
  eyebrow.textContent = "UNIVERS";
  title.textContent = theme.title;
  updateBreadcrumbs();
  render(theme.subthemes, "subtheme");
}

function openSubtheme(subtheme) {
  currentSubtheme = subtheme;
  eyebrow.textContent = "COLLECTION";
  title.textContent = subtheme.title;
  updateBreadcrumbs();
  render(subtheme.illustrations, "illustration");
}

function openDownload(illustration) {
  selectedIllustration = illustration;
  dialogTitle.textContent = illustration.title;
  dialogDescription.textContent = `Souhaites-tu télécharger « ${illustration.title} » ?`;
  dialogPreview.replaceChildren();

  if (illustration.image) {
    const img = document.createElement("img");
    img.src = illustration.image;
    img.alt = illustration.title;
    img.style.cssText = "max-width:100%;max-height:100%;object-fit:contain;border-radius:12px";
    dialogPreview.append(img);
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

function downloadIllustration() {
  if (!selectedIllustration) return;

  if (selectedIllustration.image) {
    const link = document.createElement("a");
    link.href = selectedIllustration.image;
    link.download = selectedIllustration.filename || `${selectedIllustration.id}.png`;
    link.target = "_blank";
    link.rel = "noopener";
    document.body.append(link);
    link.click();
    link.remove();
  } else {
    // Aperçu provisoire : crée une illustration SVG téléchargeable.
    const emoji = selectedIllustration.emoji || "✦";
    const label = selectedIllustration.title.replace(/[<>&"]/g, "");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
      <rect width="1000" height="1000" rx="70" fill="#e8ede3"/>
      <circle cx="820" cy="170" r="130" fill="#d3b88f" opacity=".45"/>
      <text x="500" y="500" text-anchor="middle" dominant-baseline="middle" font-size="300">${emoji}</text>
      <text x="500" y="850" text-anchor="middle" font-family="Arial,sans-serif" font-size="48" fill="#3e5747">${label}</text>
    </svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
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

document.querySelector("#homeLink").addEventListener("click", event => {
  event.preventDefault();
  showHome();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
document.querySelector("#closeDialog").addEventListener("click", closeDownload);
document.querySelector("#cancelDownload").addEventListener("click", closeDownload);
document.querySelector("#confirmDownload").addEventListener("click", downloadIllustration);
dialogBackdrop.addEventListener("click", closeDownload);
dialog.addEventListener("click", event => {
  if (event.target === dialog) closeDownload();
});

showHome();
