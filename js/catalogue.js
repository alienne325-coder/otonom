
async function chargerCatalogue() {
  try {
    const reponse = await fetch("data/catalogue.json");

    if (!reponse.ok) {
      throw new Error("Impossible de charger catalogue.json");
    }

    const catalogue = await reponse.json();

    const themes = await Promise.all(
      catalogue.themes.map(async (theme) => {
        const reponseTheme = await fetch(theme.file);

        if (!reponseTheme.ok) {
          throw new Error(
            `Impossible de charger le thème : ${theme.title || theme.name}`
          );
        }

        const donneesTheme = await reponseTheme.json();
        const themeComplet = {
          ...theme,
          ...donneesTheme
        };

        return {
          ...themeComplet,
          title: themeComplet.title || themeComplet.name || "Sans titre",
          subthemes: (themeComplet.subthemes || []).map((subtheme) => ({
            ...subtheme,
            title: subtheme.title || subtheme.name || "Sans titre",
            illustrations: (subtheme.illustrations || []).map(
              (illustration) => ({
                ...illustration,
                title: illustration.title || illustration.name || "Sans titre"
              })
            )
          }))
        };
      })
    );

    window.OTONOM_DATA = {
      ...catalogue,
      themes
    };

    return window.OTONOM_DATA;

  } catch (erreur) {
    console.error("Erreur de chargement du catalogue :", erreur);

    const message = document.getElementById("catalogueError");

    if (message) {
      message.textContent =
        "Le catalogue n'a pas pu être chargé. Vérifie les fichiers de données.";
      message.hidden = false;
    }

    throw erreur;
  }
}

window.OTONOM_DATA_READY = chargerCatalogue();
