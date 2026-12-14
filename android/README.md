# Worm Arena – Android APK

Hi folder WebView wrapper aahe jo `frontend/` madhla HTML5 game Android app madhe chalavto.

## Kaya aahe

- `AndroidManifest.xml` – package `com.wormarena.game`, version 1.0, minSdk 21, targetSdk 34, sensorLandscape
- `src/com/wormarena/game/MainActivity.java` – WebView + asset loader
- `res/` – launcher icons ani app name
- `build_apk.sh` – purna build script (aapt2 → javac → d8 → zipalign → apksigner)

## Game offline kase chalta

Game madhe three.js CDN varun yet hota. APK sathi te `frontend/vendor/` madhe local thevle aahe
(`three.min.js`, `GLTFLoader.js`) ani `frontend/index.html` madhe path badalela aahe. Mhanun internet nasatana pan game chalta.

## APK kase banavayche

Garjecha: JDK 17, Android SDK build-tools 34, platform android-34.

```bash
export JAVA_HOME=/path/to/jdk-17
export PATH=$JAVA_HOME/bin:$PATH
# SDK madhe android-14 (build-tools) ani android-34 (platform) asave lagtat
bash android/build_apk.sh
```

Script `android/build/WormArena.apk` banavto.

**Mahatvache:** keystore (`wormarena.keystore`) ani password git madhe thevu naka.
To tumchya javal safe theva – future madhe app update karnyasathi tech keystore lagel.
Har nava build sathi `versionCode` vadhava.

## Multiplayer

Sadhya APK offline mode sathi aahe (local AI). Multiplayer sathi `backend/server.js`
host karun `frontend/src/multiplayer/network.js` madhe `serverUrl` badalava lagel.

## Build details

| Item | Value |
|---|---|
| Package | `com.wormarena.game` |
| Version | 1.0 (versionCode 1) |
| minSdk | 21 (Android 5.0) |
| targetSdk | 34 (Android 14) |
| Orientation | sensorLandscape |
