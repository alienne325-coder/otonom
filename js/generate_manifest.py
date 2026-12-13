import json
import re
import unicodedata
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent.parent
IMAGES_DIR = ROOT_DIR / "images"
DATA_DIR = ROOT_DIR / "data"
THEMES_DIR = DATA_DIR / "themes"
IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"}


def slugify(value):
    normalized = unicodedata.normalize("NFKD", value)
    ascii_value = normalized.encode("ascii", "ignore").decode("ascii").lower()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_value).strip("-")
    return slug or "illustration"


def readable_name(value):
    return re.sub(r"[-_]+", " ", value).strip().title()


def unique_id(value, used_ids):
    base_id = slugify(value)
    item_id = base_id
    suffix = 2
    while item_id in used_ids:
        item_id = f"{base_id}-{suffix}"
        suffix += 1
    used_ids.add(item_id)
    return item_id


def image_path(file_path):
    return file_path.relative_to(ROOT_DIR).as_posix()


def image_files(directory):
    return sorted(
        (
            path
            for path in directory.rglob("*")
            if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS
        ),
        key=lambda path: path.relative_to(directory).as_posix().casefold(),
    )


def make_illustrations(files):
    used_ids = set()
    illustrations = []
    for file_path in files:
        illustration_id = unique_id(file_path.stem, used_ids)
        illustrations.append(
            {
                "id": illustration_id,
                "title": readable_name(file_path.stem),
                "image": image_path(file_path),
                "filename": file_path.name,
            }
        )
    return illustrations


def make_subtheme(subtheme_id, title, files):
    illustrations = make_illustrations(files)
    if not illustrations:
        return None

    return {
        "id": subtheme_id,
        "title": title,
        "image": illustrations[0]["image"],
        "illustrations": illustrations,
    }


def write_json(file_path, data):
    file_path.parent.mkdir(parents=True, exist_ok=True)
    file_path.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def generate_manifest():
    if not IMAGES_DIR.is_dir():
        raise FileNotFoundError(f"Le dossier images/ est introuvable : {IMAGES_DIR}")

    catalogue_themes = []
    used_theme_ids = set()
    illustration_count = 0

    for theme_dir in sorted(
        (
            path
            for path in IMAGES_DIR.iterdir()
            if path.is_dir() and not path.name.startswith(".")
        ),
        key=lambda path: path.name.casefold(),
    ):
        theme_id = unique_id(theme_dir.name, used_theme_ids)
        subthemes = []

        direct_images = sorted(
            (
                path
                for path in theme_dir.iterdir()
                if path.is_file() and path.suffix.lower() in IMAGE_EXTENSIONS
            ),
            key=lambda path: path.name.casefold(),
        )
        direct_subtheme = make_subtheme(
            "illustrations",
            "Illustrations",
            direct_images,
        )
        if direct_subtheme:
            subthemes.append(direct_subtheme)

        child_dirs = sorted(
            (
                path
                for path in theme_dir.iterdir()
                if path.is_dir() and not path.name.startswith(".")
            ),
            key=lambda path: path.name.casefold(),
        )
        used_subtheme_ids = set()
        if direct_subtheme:
            used_subtheme_ids.add("illustrations")
        for subtheme_dir in child_dirs:
            subtheme_files = image_files(subtheme_dir)
            if not subtheme_files:
                continue
            subtheme_id = unique_id(subtheme_dir.name, used_subtheme_ids)
            subtheme = make_subtheme(
                subtheme_id,
                readable_name(subtheme_dir.name),
                subtheme_files,
            )
            if subtheme:
                subthemes.append(subtheme)

        if not subthemes:
            continue

        first_image = subthemes[0]["image"]
        theme_title = readable_name(theme_dir.name)
        illustration_count += sum(
            len(subtheme["illustrations"]) for subtheme in subthemes
        )
        theme_data = {
            "id": theme_id,
            "title": theme_title,
            "subthemes": subthemes,
        }
        write_json(THEMES_DIR / f"{theme_id}.json", theme_data)
        catalogue_themes.append(
            {
                "id": theme_id,
                "title": theme_title,
                "description": f"Les illustrations autour de {theme_title}.",
                "image": first_image,
                "file": f"data/themes/{theme_id}.json",
            }
        )

    catalogue = {
        "name": "OTONOM’BOX",
        "description": "Catalogue d'illustrations à découvrir et à télécharger",
        "themes": catalogue_themes,
    }
    write_json(DATA_DIR / "catalogue.json", catalogue)
    print(
        f"Catalogue généré : {len(catalogue_themes)} thèmes, "
        f"{illustration_count} illustrations."
    )


if __name__ == "__main__":
    generate_manifest()
