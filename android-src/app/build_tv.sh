#!/bin/sh
# APK Android TV (com.youssef.islam, manifeste et ressources dedies).
# La version TV ne contient aucune traduction du Coran (fichiers tr_*.txt ecartes).
# Memes prerequis et meme signature que build.sh.
set -e
: "${ANDROID_SDK_ROOT:?Definis ANDROID_SDK_ROOT vers ton Android SDK}"
: "${KS:?Definis KS vers ton fichier keystore (.jks)}"
: "${KS_PASS:?Definis KS_PASS avec le mot de passe du keystore}"
BT="$ANDROID_SDK_ROOT/build-tools/34.0.0"
JAR="$ANDROID_SDK_ROOT/platforms/android-35/android.jar"
rm -rf assets_tv && cp -r assets assets_tv && rm -f assets_tv/tr_*.txt
rm -rf out_tv && mkdir -p out_tv/gen out_tv/cls out_tv/res
"$BT/aapt2" compile --dir res_tv -o out_tv/res
"$BT/aapt2" link -o out_tv/base.apk -I "$JAR" --manifest AndroidManifest_tv.xml --java out_tv/gen -R out_tv/res/*.flat -A assets_tv --min-sdk-version 24 --target-sdk-version 34 --version-code 4 --version-name 1.1
javac -encoding UTF-8 -source 8 -target 8 -cp "$JAR" -d out_tv/cls $(find src out_tv/gen -name '*.java') -nowarn
"$BT/d8" --min-api 24 --lib "$JAR" --output out_tv $(find out_tv/cls -name '*.class')
cp out_tv/base.apk out_tv/unsigned.apk && (cd out_tv && zip -q unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 out_tv/unsigned.apk out_tv/aligned.apk
"$BT/apksigner" sign --ks "$KS" --ks-pass env:KS_PASS --out out_tv/islam-tv-v1.1.apk out_tv/aligned.apk
"$BT/apksigner" verify out_tv/islam-tv-v1.1.apk
ls -la out_tv/*.apk
