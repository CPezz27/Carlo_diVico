# Carlo_diVico

Sito personale di Carlo di Vico: una pagina statica, senza dipendenze né build.

**→ [cpezz27.github.io/Carlo_diVico](https://cpezz27.github.io/Carlo_diVico/)**

- `index.html`: testi e struttura
- `style.css`: aspetto; i colori sono le variabili all'inizio del file
- `script.js`: animazione del robot, modello 3D da girare, copia dell'email
- `img/visore-3d.webp`: 24 pose del modello, generate da [TouchlessMedViewer](https://github.com/CPezz27/TouchlessMedViewer)
- `img/anteprima.png`: l'immagine che compare condividendo il link
- `fonts/`: Overpass, licenza SIL Open Font (`OFL.txt`)
- `cv/`: sorgente del CV e script che ne genera il PDF

Per vederlo in locale:

```bash
python3 -m http.server
```

e poi apri http://localhost:8000.

Il CV si rigenera con:

```bash
bash cv/genera-pdf.sh
```

I PDF non sono versionati: si ricavano da `cv/cv.html`.
