#!/usr/bin/env bash
# Build the personal Android package locally. No Gradle daemon, uploads or deployment.
set -euo pipefail
umask 077
cd "$(dirname "$0")/../.."
root="$PWD"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-$HOME/Android/Sdk}}"
bt="$sdk/build-tools/36.0.0"
platform="$sdk/platforms/android-36/android.jar"
keys="${SHIRE_SIGNING_DIR:-$HOME/Documents/ChatGPT/meal prep/.shire-signing}"
out="$root/mobile/out"
version="${VERSION_CODE:-12}"
[[ "$version" =~ ^[1-9][0-9]{0,8}$ ]] || { echo "Set VERSION_CODE to a positive integer."; exit 2; }
[[ -x "$bt/aapt2" && -f "$platform" ]] || { echo 'Set ANDROID_HOME to an SDK with platform 36 and build-tools 36.0.0.'; exit 2; }
[[ "$keys" = /* && "$keys" != "$root"* ]] || { echo 'Keep the signing directory outside the repository.'; exit 2; }
mkdir -p "$out"
tmp=$(mktemp -d "$out/build.XXXXXXXX")
trap 'rm -rf -- "$tmp"' EXIT
mkdir -p "$tmp/assets/assets" "$tmp/classes"
node scripts/build.js
node scripts/phone-menu.cjs
node scripts/build.js --phone "$tmp/assets/assets/app.bundle.js"
cp mobile/web/{index.html,boot.js} "$tmp/assets/"
cat vendor/*-LICENSE.txt > "$tmp/assets/THIRD_PARTY_NOTICES.txt"
cp assets/{styles.css,shire-day.svg,shire-night.svg} "$tmp/assets/assets/"
"$bt/aapt2" compile --dir mobile/android/res -o "$tmp/res.zip"
"$bt/aapt2" link -I "$platform" --manifest mobile/android/AndroidManifest.xml \
    --version-code "$version" --version-name "1.0.$version" -A "$tmp/assets" \
    -o "$tmp/app.apk" "$tmp/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -bootclasspath "$bt/core-lambda-stubs.jar:$platform" -Xlint:-options \
    -d "$tmp/classes" mobile/android/src/*.java
"$bt/d8" --release --min-api 28 --lib "$platform" --output "$tmp" \
    "$tmp/classes/com/jacobkl/shiretable/home/"*.class
(cd "$tmp"; zip -q app.apk classes.dex)
"$bt/zipalign" -f 4 "$tmp/app.apk" "$tmp/aligned.apk"
if [[ ! -e "$keys/shire.p12" || ! -e "$keys/password" ]]; then
    if [[ "${SHIRE_INITIAL_SIGNING:-}" != yes || -e "$keys" ]]; then
        echo 'Restore your original signing directory. Only on the very first build set SHIRE_INITIAL_SIGNING=yes with a new signing path.'
        exit 2
    fi
    mkdir -m 700 "$keys"
    openssl rand -hex 32 > "$keys/password"
    keytool -genkeypair -alias shire -keystore "$keys/shire.p12" -storetype PKCS12 \
        -storepass:file "$keys/password" -keypass:file "$keys/password" -dname "CN=The Shire Table Home" \
        -keyalg RSA -keysize 3072 -validity 15000
fi
apk="$tmp/The-Shire-Table.apk"
"$bt/apksigner" sign --ks "$keys/shire.p12" --ks-key-alias shire --ks-pass "file:$keys/password" \
    --v4-signing-enabled false --out "$apk" "$tmp/aligned.apk"
"$bt/zipalign" -c 4 "$apk"
"$bt/apksigner" verify --verbose --print-certs "$apk"
mv "$apk" "$out/The-Shire-Table.apk"
echo "Built $out/The-Shire-Table.apk"
