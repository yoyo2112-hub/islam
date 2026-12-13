#!/bin/sh
# APK "ISLAM" (com.youssef.islam2) : meme code, autre identifiant, pour installer
# les deux versions cote a cote. Memes prerequis et meme signature que build.sh.
set -e
: "${ANDROID_SDK_ROOT:?Definis ANDROID_SDK_ROOT vers ton Android SDK}"
: "${KS:?Definis KS vers ton fichier keystore (.jks)}"
: "${KS_PASS:?Definis KS_PASS avec le mot de passe du keystore}"
BT="$ANDROID_SDK_ROOT/build-tools/34.0.0"
JAR="$ANDROID_SDK_ROOT/platforms/android-35/android.jar"
rm -rf out && mkdir -p out/gen out/cls out/res
"$BT/aapt2" compile --dir res -o out/res
"$BT/aapt2" link -o out/base.apk -I "$JAR" --manifest AndroidManifest_v2.xml --java out/gen -R out/res/*.flat -A assets --min-sdk-version 24 --target-sdk-version 34 --version-code 34 --version-name 1.32
javac -encoding UTF-8 -source 8 -target 8 -cp "$JAR" -d out/cls $(find src out/gen -name '*.java' ! -name 'Tv*.java') -nowarn
"$BT/d8" --min-api 24 --lib "$JAR" --output out $(find out/cls -name '*.class')
cp out/base.apk out/unsigned.apk && (cd out && zip -q unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 out/unsigned.apk out/aligned.apk
"$BT/apksigner" sign --ks "$KS" --ks-pass env:KS_PASS --out out/islam2-v1.32.apk out/aligned.apk
"$BT/apksigner" verify out/islam2-v1.32.apk
ls -la out/*.apk
