#!/bin/bash
# Builds 売上日報 APK from assets/index.html. Needs: android-sdk-platform-23 aapt dalvik-exchange zipalign apksigner, JDK.
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf build && mkdir -p build/obj
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$JAR" -F build/app.unaligned.apk
javac -source 8 -target 8 -bootclasspath "$JAR" -encoding UTF-8 -nowarn -d build/obj src/jp/uriage/nippo/*.java
dalvik-exchange --dex --min-sdk-version=21 --output=build/classes.dex build/obj
(cd build && aapt add app.unaligned.apk classes.dex >/dev/null)
zipalign -f 4 build/app.unaligned.apk build/app.aligned.apk
[ -f release.jks ] || { echo "release.jks not found. Put your own signing key here (never commit it)."; exit 1; }
apksigner sign --ks release.jks --ks-pass env:URIAGE_KS_PASS --key-pass env:URIAGE_KS_PASS --ks-key-alias uriage --min-sdk-version 21 --out build/uriage-nippo.apk build/app.aligned.apk
apksigner verify --print-certs build/uriage-nippo.apk | head -1
ls -la build/uriage-nippo.apk
