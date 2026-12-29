# Carlo_diVico

Sito personale di Carlo di Vico: una pagina statica, senza dipendenze né build.

- `index.html`: testi e struttura
- `style.css`: aspetto; i colori sono le variabili all'inizio del file
- `script.js`: animazione del robot, modello 3D da girare, copia dell'email
- `img/visore-3d.webp`: 24 pose del modello, generate da [TouchlessMedViewer](https://github.com/CPezz27/TouchlessMedViewer)
- `fonts/`: Overpass, licenza SIL Open Font (`OFL.txt`)

Per vederlo in locale:

```bash
python3 -m http.server
```

e poi apri http://localhost:8000.
