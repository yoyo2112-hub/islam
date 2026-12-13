# Sources Android de l'application islam

Code source complet de l'application Android **islam** (`com.youssef.islam`), de sa variante
**ISLAM** (`com.youssef.islam2`) et de la version **Android TV**.

Publie sous **GNU Affero General Public License v3.0** : voir [LICENSE](../LICENSE) a la racine
du depot. Copyright (C) 2026 Youssef Youssef.

## Contenu

```
app/AndroidManifest.xml        manifeste de l'APK telephone (com.youssef.islam)
app/AndroidManifest_v2.xml     manifeste de la variante ISLAM (com.youssef.islam2)
app/AndroidManifest_tv.xml     manifeste de la version Android TV
app/build.sh                   compilation de l'APK telephone
app/build2.sh                  compilation de la variante ISLAM
app/build_tv.sh                compilation de l'APK Android TV
app/check_manifest.py          controle du manifeste et des composants de l'APK produit
app/mk_adhkar.py               outil de generation des fichiers d'adhkar
app/src.zip                    code Java (33 fichiers, src/com/youssef/islam/)
app/res.zip                    ressources du telephone (icones, 7 adhans .ogg, styles)
app/res_tv.zip                 ressources de la version TV (banniere, styles)
app/assets-1.zip               donnees embarquees : texte coranique, sourates, hadiths,
                               adhkar, duas, police warsh.ttf
app/assets-2.zip               traductions du Coran (tr_*.txt)
tv-1.3/                        sources de l'APK Android TV 1.3 (fichiers de remplacement
                               et 7 adhans TV) — voir tv-1.3/README.md
```

Le code et les ressources sont dans des archives plutot qu'en fichiers separes : elles
contiennent l'arborescence exacte attendue par les scripts. Dezippe-les dans `app/` avant de
compiler (voir ci-dessous).

## Prerequis

- **JDK 17**
- **Android SDK** avec `build-tools;34.0.0` et `platforms;android-35`
  (aapt2, d8, zipalign et apksigner viennent des build-tools)
- un **keystore** pour signer l'APK (voir plus bas)

Installation du SDK si besoin :

```sh
sdkmanager "platforms;android-35" "build-tools;34.0.0"
```

## Compiler l'APK telephone

```sh
cd android-src/app
unzip -o src.zip
unzip -o res.zip
unzip -o res_tv.zip
mkdir -p assets && (cd assets && unzip -o ../assets-1.zip && unzip -o ../assets-2.zip)

ANDROID_SDK_ROOT=/chemin/vers/android-sdk \
KS=/chemin/vers/mon.jks \
KS_PASS=motdepasse \
sh build.sh
```

Resultat : `app/out/islam-v1.32.apk`. Le script enchaine `aapt2 compile`, `aapt2 link`,
`javac`, `d8`, `zipalign`, puis `apksigner sign` et `apksigner verify`.

Verifie le 13 decembre 2026 depuis un clone du depot, avec JDK 17 et build-tools 34.0.0 :
`out/islam-v1.32.apk`, 4 327 574 octets, signature verifiee par `apksigner verify`.

## Compiler la variante ISLAM (com.youssef.islam2)

```sh
sh build2.sh
```

Resultat : `app/out/islam2-v1.32.apk`. Meme code, autre identifiant : les deux versions
peuvent etre installees cote a cote.

## Compiler la version Android TV

```sh
sh build_tv.sh
```

Resultat : `app/out_tv/islam-tv-v1.1.apk`. Ce build utilise `res_tv/`, `AndroidManifest_tv.xml`
et une copie des assets sans les traductions du Coran (`tr_*.txt` ecartes : leurs droits de
redistribution ne sont pas verifies).

## Version Android TV 1.3

L'APK TV publie dans la release `v1.3-tv` n'est pas produit par `app/build_tv.sh` (qui compile
la TV 1.1). Ses sources sont dans [tv-1.3/](tv-1.3/) : sept fichiers Java, `AndroidManifest_tv.xml`,
`build_tv.sh` et les sept adhans TV, a dezipper par-dessus `app/`. Voir tv-1.3/README.md.

## Signature : aucun keystore dans ce depot

Aucun keystore, aucun mot de passe et aucune cle ne sont publies ici, volontairement.

- Android n'accepte pas une mise a jour signee avec une autre cle que la version installee :
  pour mettre a jour une application deja installee, il faut la meme cle que celle qui l'a signee.
- Pour un simple test, cree un keystore jetable :

```sh
keytool -genkeypair -keystore test.jks -alias k -keyalg RSA -keysize 2048 -validity 10000
ANDROID_SDK_ROOT=... KS=test.jks KS_PASS=... sh build.sh
```

- Les scripts lisent le mot de passe dans la variable d'environnement `KS_PASS`
  (`apksigner --ks-pass env:KS_PASS`) : aucun mot de passe n'est ecrit dans le depot.

## Fichiers volontairement absents

- `islam.jks` et tout autre keystore, `keystore.properties`, `local.properties`
- les APK et `.aab` compiles, les dossiers `out/`, `out_tv/`, `assets_tv/`, `.gradle/`, `.idea/`

Ils sont listes dans `.gitignore` : un build local ne doit jamais les faire remonter dans le depot.
