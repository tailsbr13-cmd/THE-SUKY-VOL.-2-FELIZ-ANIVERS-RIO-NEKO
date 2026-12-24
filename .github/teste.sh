#!/usr/bin/env bash
# Instala o APK no emulador, abre o jogo e falha se nao instalar ou se fechar sozinho.
mkdir -p teste
R=$(adb install -r TheSuky-Vol2.apk 2>&1); echo "$R"; echo "::notice::Instalacao: $(echo "$R" | tail -1)"
echo "$R" | grep -q Success || exit 1
adb logcat -c; adb shell am start -W -n com.jaden.suky/.MainActivity
sleep 75; adb exec-out screencap -p > teste/tela.png
adb logcat -d > teste/log.txt
grep -E "FATAL EXCEPTION|AndroidRuntime: .*(Error|Exception)" teste/log.txt | head -5 | while read -r l; do echo "::error::$l"; done
grep -i "chromium.*CONSOLE" teste/log.txt | head -8 | while read -r l; do echo "::notice::$l"; done
PID=$(adb shell pidof com.jaden.suky); echo "::notice::Processo do jogo: ${PID:-nenhum}"
[ -n "$PID" ] && ! grep -q "FATAL EXCEPTION" teste/log.txt
