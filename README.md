# islam — application Coran et horaires de prière

Page de présentation et de téléchargement de l'application **islam** (القرآن الكريم), plus sa **version web installable (PWA)**.

**Licence : GNU Affero General Public License v3.0 (AGPL-3.0)**
Copyright (C) 2026 Youssef Youssef

Ce projet est un logiciel libre : vous pouvez le redistribuer et le modifier selon les termes de la licence AGPL-3.0. Si vous rendez une version modifiée accessible à d'autres personnes, y compris comme service en ligne, vous devez leur fournir le code source correspondant sous la même licence. Le texte complet et inchangé de la licence est dans le fichier [LICENSE](LICENSE).

Les contenus tiers (texte coranique, récitations, adhan, police) gardent leurs propres conditions : voir « Sources et licences des contenus tiers » plus bas.

- Version web : `app/` — ouvrir `index.html` à la racine puis « Ouvrir la version web ».
- APK Android : publiés dans les releases du dépôt (version téléphone et version Android TV).

## Ce que fait l'application

- Horaires de prière pour 40 villes du Maroc, méthode Habous (Fajr 19°, Icha 17°, Dohr et Maghrib +5 min), calculés sur l'appareil.
- Adhan à l'heure de la prière.
- Coran complet en texte Uthmani, lecture verset par verset avec 18 récitateurs, surlignage du verset en cours, reprise de la dernière position.
- Fonctionne hors connexion pour le texte et les horaires.
- Interface en arabe, français ou anglais, avec détection de la langue de l'appareil et sélecteur manuel.

## Structure

```
LICENSE                  texte complet de la licence AGPL-3.0
android-src/             sources Android (manifestes, scripts de build, code Java,
                         ressources et donnees embarquees) — voir android-src/README.md
android-src/             sources Android (manifestes, scripts de build, code Java,
                         ressources et donnees embarquees) — voir android-src/README.md
index.html               page de présentation / téléchargement
shots/                   captures d'écran
app/index.html           application web (PWA)
app/app.js               calcul des horaires, lecture du Coran, lecteur audio, traductions
app/style.css
app/sw.js                service worker (hors ligne)
app/manifest.webmanifest
app/data/quran.json      texte coranique (6236 versets)
app/data/cities.json     coordonnées des 40 villes
app/audio/adhan.mp3      adhan (CC0)
app/fonts/               police arabe Amiri Quran (SIL OFL)
```

## Licence

Le code de ce dépôt — page de présentation, application web, service worker, styles, scripts — est publié sous **GNU Affero General Public License v3.0**. Texte complet et non modifié : [LICENSE](LICENSE).

    islam — application de lecture du Coran et des horaires de prière
    Copyright (C) 2026 Youssef Youssef

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

Les sources de l'application Android distribuee en APK sont dans [android-src/](android-src/), avec un README qui explique comment compiler.

Les sources de l'application Android distribuee en APK (telephone, variante ISLAM et Android TV) sont dans [android-src/](android-src/), avec un README qui explique comment compiler.

L'AGPL-3.0 est une licence copyleft : toute version modifiée mise à disposition, y compris utilisée comme service accessible par réseau, doit être accompagnée de son code source complet sous la même licence.

## Sources et licences des contenus tiers

- Texte coranique : édition Uthmani, via l'API api.alquran.cloud.
- Récitations : everyayah.com (un fichier MP3 par verset).
- Adhan : « The Adhan — Muslim Call to Prayer » (Aaqib Azeez), CC0, Wikimedia Commons.
- Police Amiri Quran : SIL Open Font License.
- Horaires : calcul astronomique local (position du soleil), paramètres de la méthode Habous du Maroc.

## Développement local

```bash
python3 -m http.server 8000
# puis http://localhost:8000/
```

Aucune compilation : ce sont des fichiers statiques.
