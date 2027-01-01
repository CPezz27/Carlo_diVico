#!/usr/bin/env bash
# Genera il PDF del CV da cv/cv.html e controlla che stia in due pagine.
#
#   bash cv/genera-pdf.sh                  -> cv/cv.pdf        (versione pubblica)
#   bash cv/genera-pdf.sh cv-completo.html -> cv/cv-completo.pdf (resta sul tuo computer)
#
# Serve Chrome o Chromium. Su macOS di solito e' gia' installato.

set -euo pipefail
cd "$(dirname "$0")"

sorgente="${1:-cv.html}"
uscita="${sorgente%.html}.pdf"

[ -f "$sorgente" ] || { echo "Non trovo $sorgente"; exit 1; }

# Primo eseguibile disponibile fra questi.
for c in \
  "${CHROME:-}" \
  /opt/pw-browsers/chromium \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  google-chrome chromium chromium-browser
do
  [ -n "$c" ] && command -v "$c" >/dev/null 2>&1 && { chrome="$c"; break; }
  [ -n "$c" ] && [ -x "$c" ] && { chrome="$c"; break; }
done

if [ -z "${chrome:-}" ]; then
  echo "Non trovo Chrome o Chromium."
  echo "Indica tu il percorso:  CHROME='/percorso/di/chrome' bash cv/genera-pdf.sh"
  exit 1
fi

"$chrome" --headless --no-sandbox --disable-gpu \
  --print-to-pdf="$uscita" --no-pdf-header-footer \
  "file://$PWD/$sorgente" 2>/dev/null

echo "Fatto: cv/$uscita"

# Due pagine e' il massimo che il corso ammette; una sola e' un'avvertenza.
if command -v pdfinfo >/dev/null 2>&1; then
  pagine=$(pdfinfo "$uscita" | awk '/^Pages:/{print $2}')
  formato=$(pdfinfo "$uscita" | awk -F'  +' '/^Page size:/{print $2}')
  echo "Pagine: $pagine   Formato: $formato"
  if   [ "$pagine" -gt 2 ]; then echo "TROPPO LUNGO: taglia finche' non sta in due pagine."
  elif [ "$pagine" -lt 2 ]; then echo "Una pagina sola: il corso lo segna come avvertenza."
  else echo "Due pagine: giusto."
  fi
else
  echo "(installa poppler-utils per il conteggio automatico delle pagine)"
fi
