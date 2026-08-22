#!/bin/bash
# denetim.sh — Kural 1 denetimi
# "Hiçbir ekran mock-data.js'e doğrudan dokunmaz, her şey api-client.js üzerinden geçer."
# (13-api-sozlesmesi.md §1 Kural, 12-build-plani.md "Kritik kural")
cd "$(dirname "$0")"
echo "═══ KURAL 1 DENETİMİ ═══"
echo
echo "1) mock-data.js'i import eden dosyalar (api-client.js DIŞINDA olmamalı):"
ihlal=$(grep -rln "from ['\"].*mock-data\.js['\"]" --include="*.js" --include="*.html" . | grep -v "^\./js/api-client\.js$")
if [ -z "$ihlal" ]; then echo "   ✅ İHLAL YOK — yalnızca js/api-client.js import ediyor"; else echo "$ihlal" | sed 's/^/   ❌ /'; fi
echo
echo "2) mock-data.js'i import eden dosyaların tam listesi:"
grep -rn "from ['\"].*mock-data\.js['\"]" --include="*.js" . | sed 's/^/   /'
echo
echo "3) HTML dosyalarının yüklediği script'ler (yalnızca js/pages/* olmalı):"
grep -h "<script" *.html | sed 's/^ *//' | sort -u | sed 's/^/   /'
echo
echo "4) Sayfa script'lerinde veri erişimi (hepsi api-client.js üzerinden olmalı):"
for f in js/pages/*.js; do
  kaynaklar=$(grep -o "from '\.\./[a-z-]*\.js'" "$f" | sort -u | tr -d "\n" | sed "s/from //g")
  printf "   %-28s %s\n" "$(basename "$f")" "$kaynaklar"
done
echo
echo "5) sessionStorage/localStorage kullanımı (yalnızca api-client.js'te olmalı — 11 §3 istisnası):"
depo=$(grep -rln "sessionStorage\|localStorage" --include="*.js" . | grep -v "^\./js/api-client\.js$")
if [ -z "$depo" ]; then echo "   ✅ İHLAL YOK — yalnızca js/api-client.js kullanıyor"; else echo "$depo" | sed 's/^/   ❌ /'; fi
