# Proiect Multimedia - Mini Paint

Aplicatie web de desenare vectorială simplificată, realizată utilizând HTML5 Canvas și JavaScript.

## Autor
**Andreea Stanciulescu** (Grupa 1095)

## Descriere
Acest proiect implementează un editor grafic "Mini Paint" care permite utilizatorilor să deseneze forme geometrice de bază, să le editeze ulterior și să exporte rezultatul final. Aplicația oferă o interfață intuitivă pentru manipularea elementelor grafice pe un canvas.

## Funcționalități Principale

### 1. Instrumente de Desenare
- **Elipsă**: Trasează elipse și cercuri.
- **Dreptunghi**: Trasează dreptunghiuri și pătrate.
- **Linie**: Trasează linii drepte.

### 2. Personalizare
- **Culoare Linie**: Selectabil din paleta de culori.
- **Grosime Linie**: Ajustabilă prin slider (1px - 20px).
- **Culoare Fundal**: Posibilitatea de a schimba culoarea de fundal a canvas-ului.

### 3. Editare și Manipulare
- **Lista Figurilor**: Toate formele desenate sunt listate în panoul lateral.
- **Selectare**: Click pe o formă din listă pentru a o selecta.
- **Modificare Proprietăți**: Posibilitatea de a edita coordonatele (X, Y) și dimensiunile (Lățime, Înălțime) ale formei selectate.
- **Ștergere**: Eliminarea formelor individuale sau ștergerea completă a canvas-ului ("Clear").

### 4. Istoric (Undo/Redo)
- Implementare completă a funcționalităților de **Undo** (Anulare) și **Redo** (Refacere) folosind stive, permițând revenirea asupra modificărilor.

### 5. Export
- **Export PNG**: Salvează desenul ca imagine raster.
- **Export SVG**: Generează și descarcă o versiune vectorială a desenului, păstrând calitatea la redimensionare.

## Structura Proiectului
- `1_1095_STANCIULESCU_Andreea.html`: Structura paginii, definirea canvas-ului și a controalelor.
- `1_1095_STANCIULESCU_Andreea.css`: Stilurile pentru interfață (layout, culori, așezare).
- `1_1095_STANCIULESCU_Andreea.js`: Logica aplicației (desenare, gestionarea stării, evenimente mouse, export).

## Mod de Utilizare
1. Deschideți fișierul `1_1095_STANCIULESCU_Andreea.html` într-un browser web modern (Chrome, Firefox, Edge).
2. Selectați un instrument și începeți să desenați pe suprafața albă.
3. Folosiți panoul din stânga pentru a ajusta proprietățile sau panoul din dreapta pentru a edita formele existente.
