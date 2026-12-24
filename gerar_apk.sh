#!/usr/bin/env bash
# Gera o APK assinado (Linux, macOS ou WSL). Precisa de Node 18+, Python 3 e Java 17+.
set -e; cd "$(dirname "$0")"; mkdir -p tools
[ -d node_modules ] || npm install
[ -f tools/apktool.jar ] || curl -L -o tools/apktool.jar https://github.com/iBotPeaches/Apktool/releases/download/v2.11.1/apktool_2.11.1.jar
[ -f tools/signer.jar ] || curl -L -o tools/signer.jar https://github.com/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar
echo "56d59c524fc764263ba8d345754d8daf55b1887818b15cd3b594f555d249e2db  tools/apktool.jar
e1299fd6fcf4da527dd53735b56127e8ea922a321128123b9c32d619bba1d835  tools/signer.jar" | (sha256sum -c - || shasum -a 256 -c -)
python3 build.py
rm -rf apk/assets && cp -r web apk/assets && rm -f apk/assets/jogo-navegador.html
java -jar tools/apktool.jar b apk -o suky-sem-assinatura.apk
# Android 11+ recusa o app se resources.arsc estiver comprimido
unzip -v suky-sem-assinatura.apk | grep resources.arsc | grep -q Stored || { echo "ERRO: resources.arsc comprimido"; exit 1; }
rm -rf saida
# Com suky.jks na pasta, assina com ela. Sem ela, usa a chave de teste padrao do assinador (sempre a mesma).
if [ -f suky.jks ]; then K="--ks suky.jks --ksAlias suky --ksPass ${SUKY_SENHA:?defina a variavel SUKY_SENHA} --ksKeyPass $SUKY_SENHA"; else K=""; fi
java -jar tools/signer.jar -a suky-sem-assinatura.apk -o saida $K
mv saida/*.apk TheSuky-Vol2.apk && rm -rf saida suky-sem-assinatura.apk && echo "Pronto: TheSuky-Vol2.apk"
