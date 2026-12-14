#!/bin/bash
set -e

SDK=/scratch/work/sdk
BT=$SDK/android-14
PLATFORM=$SDK/android-34/android.jar
JAVA_HOME=$(ls -d $SDK/jdk-17*)
export JAVA_HOME
PATH=$JAVA_HOME/bin:$PATH
export PATH

PROJ=/scratch/work/apk
cd $PROJ
rm -rf build/compiled build/gen build/classes build/*.apk build/*.dex 2>/dev/null || true
mkdir -p build/compiled build/gen build/classes

echo "=== 1. aapt2 compile resources ==="
$BT/aapt2 compile --dir res -o build/compiled/res.zip

echo "=== 2. aapt2 link (base apk with resources + assets) ==="
$BT/aapt2 link \
  -o build/base.apk \
  -I $PLATFORM \
  --manifest AndroidManifest.xml \
  -A build/assets \
  --java build/gen \
  --min-sdk-version 21 \
  --target-sdk-version 34 \
  --version-code 1 \
  --version-name 1.0 \
  build/compiled/res.zip

echo "=== 3. javac ==="
find src build/gen -name "*.java" > build/sources.txt
cat build/sources.txt
$JAVA_HOME/bin/javac -source 8 -target 8 -bootclasspath $PLATFORM \
  -classpath $PLATFORM -d build/classes @build/sources.txt 2>&1 | grep -v "bootstrap class path" || true

echo "=== 4. d8 dex ==="
find build/classes -name "*.class" > build/classes.txt
$JAVA_HOME/bin/java -Xmx512m -cp $BT/lib/d8.jar com.android.tools.r8.D8 --lib $PLATFORM --min-api 21 --output build/ @build/classes.txt

echo "=== 5. add classes.dex into apk ==="
cd build
cp base.apk unaligned.apk
zip -q -j unaligned.apk classes.dex
cd ..

echo "=== 6. zipalign ==="
$BT/zipalign -f -p 4 build/unaligned.apk build/aligned.apk

echo "=== 7. keystore ==="
if [ ! -f build/wormarena.keystore ]; then
  $JAVA_HOME/bin/keytool -genkeypair -v \
    -keystore build/wormarena.keystore \
    -storepass wormarena123 -keypass wormarena123 \
    -alias wormarena -keyalg RSA -keysize 2048 -validity 10950 \
    -dname "CN=Worm Arena, OU=Games, O=Worm Arena, L=Pune, S=Maharashtra, C=IN" 2>&1 | tail -3
fi

echo "=== 8. apksigner ==="
$BT/apksigner sign \
  --ks build/wormarena.keystore \
  --ks-pass pass:wormarena123 \
  --key-pass pass:wormarena123 \
  --ks-key-alias wormarena \
  --out build/WormArena.apk \
  build/aligned.apk

echo "=== 9. verify ==="
$BT/apksigner verify --print-certs build/WormArena.apk | head -5
ls -lh build/WormArena.apk
echo "=== DONE ==="
