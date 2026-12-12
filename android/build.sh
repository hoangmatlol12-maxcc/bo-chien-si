#!/usr/bin/env bash
# Đóng gói dist-single/index.html thành APK (aapt2 + javac + d8 + apksigner).
# Không cần Android Studio. Tự tải SDK nếu máy chưa có ANDROID_HOME.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
AND="$ROOT/android"
VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0.$VERSION_CODE}"
OUT_APK="${OUT_APK:-$ROOT/BoChienSi.apk}"
KEYSTORE="$AND/signing/bo-chien-si.keystore"
KS_PASS="${KS_PASS:-bochiensi}"

install_sdk() {
  local dest="$ROOT/.android-sdk"
  mkdir -p "$dest/cmdline-tools"
  if [ ! -x "$dest/cmdline-tools/latest/bin/sdkmanager" ]; then
    local zip="/tmp/android-dl/cmdtools.zip"
    if [ ! -f "$zip" ]; then
      mkdir -p /tmp/android-dl
      curl -fL --retry 3 -o "$zip" "https://dl.google.com/android/repository/commandlinetools-linux-17093898_latest.zip"
    fi
    rm -rf "$dest/cmdline-tools/latest"
    unzip -q "$zip" -d "$dest/cmdline-tools"
    mv "$dest/cmdline-tools/cmdline-tools" "$dest/cmdline-tools/latest"
  fi
  mkdir -p "$dest/licenses"
  printf '%s\n' "24333f8a63b6825ea9c5514f83c2829b004d1fee" > "$dest/licenses/android-sdk-license"
  if [ ! -d "$dest/platforms/android-34" ] || [ -z "$(ls -d "$dest"/build-tools/* 2>/dev/null || true)" ]; then
    "$dest/cmdline-tools/latest/bin/sdkmanager" --sdk_root="$dest" "platforms;android-34" "build-tools;34.0.0"
  fi
  echo "$dest"
}

SDK="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
if [ -z "$SDK" ] || [ ! -d "$SDK/platforms" ]; then
  SDK="$(install_sdk)"
fi

BT="$(ls -d "$SDK"/build-tools/* | sort -V | tail -1)"
PLATFORM="$(ls -d "$SDK"/platforms/android-* | grep -E 'android-[0-9]+$' | sort -V | tail -1)"
ANDROID_JAR="$PLATFORM/android.jar"

echo "build-tools: $BT"
echo "platform:    $PLATFORM"
echo "version:     $VERSION_NAME ($VERSION_CODE)"

[ -f "$ROOT/dist-single/index.html" ] || { echo "Chưa có dist-single/index.html – chạy npm run build:single"; exit 1; }
[ -f "$KEYSTORE" ] || { echo "Thiếu keystore $KEYSTORE"; exit 1; }

B="$AND/build"
rm -rf "$B"
mkdir -p "$B/assets" "$B/classes" "$B/dex"
cp "$ROOT/dist-single/index.html" "$B/assets/index.html"

"$BT/aapt2" compile --dir "$AND/app/res" -o "$B/res.zip"
"$BT/aapt2" link -o "$B/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$AND/app/AndroidManifest.xml" \
  -A "$B/assets" \
  --min-sdk-version 24 --target-sdk-version 34 \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  "$B/res.zip"

javac --release 8 -encoding UTF-8 -Xlint:-options \
  -classpath "$ANDROID_JAR" -d "$B/classes" \
  $(find "$AND/app/src" -name '*.java')
"$BT/d8" --release --min-api 24 --lib "$ANDROID_JAR" --output "$B/dex" $(find "$B/classes" -name '*.class')
(cd "$B/dex" && jar uf "$B/base.apk" classes.dex)

"$BT/zipalign" -f 4 "$B/base.apk" "$B/aligned.apk"
"$BT/apksigner" sign \
  --ks "$KEYSTORE" --ks-key-alias bochiensi --ks-pass "pass:$KS_PASS" --key-pass "pass:$KS_PASS" \
  --out "$OUT_APK" "$B/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$OUT_APK" | head -8
ls -lh "$OUT_APK"
