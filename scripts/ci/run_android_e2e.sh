#!/usr/bin/env bash
set -euo pipefail

mkdir -p "Test Results/Logs" "Test Results/Screenshots" "Test Results/HTML" "Test Results/Excel" "Test Results/Summary"
adb install -r frontend/android/app/build/outputs/apk/debug/app-debug.apk

appium --allow-insecure=uiautomator2:chromedriver_autodownload > "Test Results/Logs/appium-server.log" 2>&1 &
APPIUM_PID=$!

READY=0
for i in $(seq 1 25); do
  if curl -s http://127.0.0.1:4723/status | grep -q '"ready":true'; then
    echo "Appium server is ready."
    READY=1
    break
  fi
  sleep 2
done

if [ "$READY" -ne 1 ]; then
  echo "ERROR: Appium server failed to start:"
  cat "Test Results/Logs/appium-server.log" || true
  kill "$APPIUM_PID" || true
  exit 1
fi

cd appium-tests
set +e
node suites/runAll.js
TEST_EXIT=$?
set -e
cd ..

adb logcat -d > "Test Results/Logs/adb-logcat.log" || true
kill "$APPIUM_PID" || true
exit "$TEST_EXIT"
