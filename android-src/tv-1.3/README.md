# Sources de l'application Android TV, version 1.3

Ce dossier contient ce qui manque au socle de `android-src/` pour produire l'APK **Android TV
1.3**, celui publie dans la release `v1.3-tv` (8 738 600 octets).

Publie sous **GNU Affero General Public License v3.0** : voir [LICENSE](../../LICENSE).
Copyright (C) 2026 Youssef Youssef.

## Comment on obtient la TV 1.3

La TV 1.3, c'est le socle TV 1.1 deja publie dans `android-src/app/`, plus ces fichiers de
remplacement :

```
src/com/youssef/islam/TvActivity.java        recitateur par defaut Ghamdi, choix memorise,
                                             lecture automatique a l'ouverture
src/com/youssef/islam/TvPrayerActivity.java
src/com/youssef/islam/TvAdhan.java
src/com/youssef/islam/TvAdhanService.java
src/com/youssef/islam/TvStr.java
src/com/youssef/islam/Data.java              reciterPicked() / setReciterPicked()
src/com/youssef/islam/PlayerService.java     un recitateur choisi depuis Android Auto compte
                                             comme le choix de l'utilisateur
AndroidManifest_tv.xml                       versionCode 6, versionName 1.3
build_tv.sh                                  versionCode 6, versionName 1.3, mot de passe
                                             lu dans KS_PASS
res_tv/raw/adhan1..7.ogg                     les 7 adhans de la version TV (enregistrements
                                             longs, absents du socle 1.1)
```

`tv-1.3-code.zip` contient les chemins exacts (`src/com/youssef/islam/...`,
`AndroidManifest_tv.xml`, `build_tv.sh`) et se dezippe a la racine de `android-src/app/`.
Les cinq archives d'adhans contiennent les fichiers `.ogg` a plat et se dezippent dans
`android-src/app/res_tv/raw/`.

```
tv-1.3-code.zip    les 7 fichiers Java, AndroidManifest_tv.xml et build_tv.sh
tv-adhan-a.zip     res_tv/raw/adhan1.ogg, adhan5.ogg
tv-adhan-b.zip     res_tv/raw/adhan2.ogg, adhan7.ogg
tv-adhan-c.zip     res_tv/raw/adhan3.ogg
tv-adhan-d.zip     res_tv/raw/adhan4.ogg
tv-adhan-e.zip     res_tv/raw/adhan6.ogg
```

Les adhans sont repartis en cinq archives parce que l'envoi web de GitHub casse au-dela
d'environ 2 Mo par fichier ; chaque archive reste sous cette limite.

Le patch intermediaire 1.2 n'est pas necessaire : ses fichiers sont tous repris dans le 1.3.

## Compiler

```sh
cd android-src/app
unzip -o src.zip && unzip -o res.zip && unzip -o res_tv.zip
mkdir -p assets && (cd assets && unzip -o ../assets-1.zip && unzip -o ../assets-2.zip)
unzip -o ../tv-1.3/tv-1.3-code.zip
mkdir -p res_tv/raw
(cd res_tv/raw && for z in a b c d e; do unzip -o ../../../tv-1.3/tv-adhan-$z.zip; done)

ANDROID_SDK_ROOT=/chemin/vers/android-sdk \
KS=/chemin/vers/mon.jks \
KS_PASS=motdepasse \
sh build_tv.sh
```

Resultat : `app/out_tv/islam-tv-v1.3.apk`.

Verifie le 13 decembre 2026 depuis un clone du depot, JDK 17 + build-tools 34.0.0 + platform
android-35, avec un keystore jetable : **8 738 600 octets**, exactement la taille de l'APK
publie dans la release `v1.3-tv`, `apksigner verify` OK.

Une fois ces fichiers en place, `sh build.sh` compile toujours le telephone a l'identique :
verifie aussi, `out/islam-v1.32.apk` fait 4 327 574 octets, la taille de la release `v1.33`.

## Signature

Aucun keystore ni mot de passe n'est publie ici. `build_tv.sh` lit le mot de passe dans la
variable d'environnement `KS_PASS` (`apksigner --ks-pass env:KS_PASS`). Une mise a jour de
l'application deja installee doit etre signee avec la meme cle que la version installee.
