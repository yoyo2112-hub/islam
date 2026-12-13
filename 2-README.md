# islam — application Coran et horaires de prière

Page de présentation et de téléchargement de l'application **islam** (القرآن الكريم), plus sa **version web installable (PWA)**.

- Version web : `app/` — ouvrir `index.html` à la racine puis « Ouvrir la version web ».
- APK Android : `downloads/islam.apk` (à déposer ici pour activer le bouton de téléchargement).

## Ce que fait l'application

- Horaires de prière pour 40 villes du Maroc, méthode Habous (Fajr 19°, Icha 17°, Dohr et Maghrib +5 min), calculés sur l'appareil.
- Adhan à l'heure de la prière.
- Coran complet en texte Uthmani, lecture verset par verset avec 7 récitateurs, surlignage du verset en cours, reprise de la dernière position.
- Fonctionne hors connexion pour le texte et les horaires.

## Structure

```
index.html               page de présentation / téléchargement
shots/                   captures d'écran
app/index.html           application web (PWA)
app/app.js               calcul des horaires, lecture du Coran, lecteur audio
app/style.css
app/sw.js                service worker (hors ligne)
app/manifest.webmanifest
app/data/quran.json      texte coranique (6236 versets)
app/data/cities.json     coordonnées des 40 villes
app/audio/adhan.mp3      adhan (CC0)
app/fonts/               police arabe Amiri Quran (SIL OFL)
downloads/islam.apk      APK Android (à déposer)
```

## Sources et licences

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
