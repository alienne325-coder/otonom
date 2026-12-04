
document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("site-nav");

  if (!container) return;

  try {
    const response = await fetch("components/navbar.html");

    if (!response.ok) {
      throw new Error("Impossible de charger la navigation");
    }

    container.innerHTML = await response.text();

    // Menu mobile
    const menuToggle = document.getElementById("menuToggle");
    const nav = container.querySelector(".main-nav");

    menuToggle?.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", isOpen);
      menuToggle.textContent = isOpen ? "×" : "☰";
    });

    // Navigation
    container.addEventListener("click", (event) => {
      const link = event.target.closest("[data-nav-action]");

      if (!link) return;

      const action = link.dataset.navAction;

      if (action === "home") {
        event.preventDefault();
        if (typeof showHome === "function") showHome();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }

      if (action === "collection") {
        event.preventDefault();
        document.getElementById("collection")
          ?.scrollIntoView({ behavior: "smooth" });
      }

      if (action === "about") {
        event.preventDefault();
        document.getElementById("about")
          ?.scrollIntoView({ behavior: "smooth" });
      }

      nav.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
      if (menuToggle) menuToggle.textContent = "☰";
    });

  } catch (error) {
    console.error("Erreur navigation :", error);
    container.textContent = "Navigation indisponible.";
  }
});
