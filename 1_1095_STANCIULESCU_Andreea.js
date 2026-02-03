
console.log("script.js loaded");


const canvas = document.getElementById('paint');
const ctx = canvas.getContext('2d');
const toolSelect = document.getElementById('toolSelect');
const strokeColorInput = document.getElementById('strokeColor');
const lineWidthInput = document.getElementById('lineWidth');
const lineWidthValue = document.getElementById('lineWidthValue');
const bgColorInput = document.getElementById('bgColor');
const clearBtn = document.getElementById('clearBtn');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const exportPngBtn = document.getElementById('exportPngBtn');
const exportSvgBtn = document.getElementById('exportSvgBtn');
const shapeListEl = document.getElementById('shapeList');
const editXInput = document.getElementById('editX');
const editYInput = document.getElementById('editY');
const editWInput = document.getElementById('editW');
const editHInput = document.getElementById('editH');
const applyEditBtn = document.getElementById('applyEditBtn');
const deleteShapeBtn = document.getElementById('deleteShapeBtn');


let shapes = [];
let backgroundColor = '#ffffff';


let history = [];
let redoStack = [];

let isDrawing = false;
let startX = 0;
let startY = 0;
let previewShape = null;

let selectedShapeIndex = null;

// Converteste pozitia mouse-ului din coordonate ecran in coordonate canvas
function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}


// Deseneaza o forma pe canvas in functie de tipul ei (elipsa, dreptunghi sau linie)
function drawShape(shape) {
    ctx.save();
    ctx.strokeStyle = shape.strokeColor;
    ctx.lineWidth = shape.lineWidth;
    ctx.beginPath();

    if (shape.type === 'ellipse') {
        const cx = shape.x + shape.w / 2;
        const cy = shape.y + shape.h / 2;
        const rx = Math.abs(shape.w / 2);
        const ry = Math.abs(shape.h / 2);

        if (typeof ctx.ellipse === "function") {
            ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
    } else if (shape.type === 'rect') {
        ctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
    } else if (shape.type === 'line') {
        ctx.moveTo(shape.x1, shape.y1);
        ctx.lineTo(shape.x2, shape.y2);
        ctx.stroke();
    }

    ctx.restore();
}

// Redeseneaza tot canvas-ul cu fundalul si toate formele salvate plus preview-ul curent
function redraw() {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    shapes.forEach(shape => drawShape(shape));

    if (previewShape) {
        drawShape(previewShape);
    }
}

// Umple campurile editorului cu proprietatile formei selectate
function fillEditorFromShape(shape) {
    if (!shape) {
        editXInput.value = '';
        editYInput.value = '';
        editHInput.value = '';
        editWInput.value = '';


        return;
    }

    if (shape.type === 'line') {

        editXInput.value = shape.x1;
        editYInput.value = shape.y1;
        editWInput.value = shape.x2 - shape.x1;
        editHInput.value = shape.y2 - shape.y1;
    } else {
        editXInput.value = shape.x;
        editYInput.value = shape.y;
        editWInput.value = shape.w;
        editHInput.value = shape.h;
    }
}

// Afiseaza lista de forme in panoul lateral cu optiuni de selectare
function renderShapeList() {
    shapeListEl.innerHTML = '';

    shapes.forEach((shape, index) => {
        const li = document.createElement('li');

        let label = '';
        if (shape.type === 'ellipse') label = 'Elipsă';
        else if (shape.type === 'rect') label = 'Dreptunghi';
        else if (shape.type === 'line') label = 'Linie';

        li.textContent = `${index + 1}. ${label} (${shape.lineWidth}px)`;
        li.dataset.index = index.toString();

        if (index === selectedShapeIndex) {
            li.classList.add('selected');
        }

        li.addEventListener('click', () => {
            selectedShapeIndex = index;
            fillEditorFromShape(shapes[index]);
            renderShapeList();
        });

        shapeListEl.appendChild(li);
    });
}


// Detecteaza cand utilizatorul apasa mouse-ul pe canvas pentru a incepe desenarea
canvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasPos(e);
    isDrawing = true;
    startX = pos.x;
    startY = pos.y;
    previewShape = null;
});

// Urmareste miscarea mouse-ului pentru a afisa preview-ul formei desenate
canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;

    const pos = getCanvasPos(e);
    const tool = toolSelect.value;
    const strokeColor = strokeColorInput.value;
    const lineWidth = parseInt(lineWidthInput.value, 10);

    if (tool === 'ellipse' || tool === 'rect') {
        const x = Math.min(startX, pos.x);
        const y = Math.min(startY, pos.y);
        const w = Math.abs(pos.x - startX);
        const h = Math.abs(pos.y - startY);

        previewShape = {
            type: tool,
            x,
            y,
            w,
            h,
            strokeColor,
            lineWidth
        };
    } else if (tool === 'line') {
        previewShape = {
            type: 'line',
            x1: startX,
            y1: startY,
            x2: pos.x,
            y2: pos.y,
            strokeColor,
            lineWidth
        };
    }

    redraw();
});

// Finalizeaza desenarea formei si o adauga in lista de forme
function finishDrawing() {
    if (!isDrawing) return;

    isDrawing = false;

    if (!previewShape) {
        return;
    }

    if (previewShape.type === 'line') {
        if (previewShape.x1 === previewShape.x2 && previewShape.y1 === previewShape.y2) {
            previewShape = null;
            redraw();
            return;
        }
    } else {
        if (previewShape.w === 0 && previewShape.h === 0) {
            previewShape = null;
            redraw();
            return;
        }
    }

    saveState();
    shapes.push(previewShape);
    previewShape = null;

    redraw();
    renderShapeList();
}

// Finalizeaza desenarea cand utilizatorul elibereaza mouse-ul sau iese din canvas
canvas.addEventListener('mouseup', finishDrawing);
canvas.addEventListener('mouseleave', finishDrawing);


// Actualizeaza valoarea afisata cand utilizatorul schimba grosimea liniei
lineWidthInput.addEventListener('input', () => {
    lineWidthValue.textContent = lineWidthInput.value;
});


// Actualizeaza culoarea de fundal si redeseneaza canvas-ul
function updateBackgroundFromInput() {
    backgroundColor = bgColorInput.value;
    redraw();
}

// Actualizeaza culoarea de fundal cand utilizatorul o schimba
bgColorInput.addEventListener('input', updateBackgroundFromInput);
bgColorInput.addEventListener('change', updateBackgroundFromInput);

// Sterge toate formele de pe canvas cand se apasa butonul de stergere
clearBtn.addEventListener('click', () => {
    saveState();
    shapes = [];
    selectedShapeIndex = null;
    previewShape = null;
    fillEditorFromShape(null);
    renderShapeList();
    redraw();
});

// Exporta desenul curent ca imagine PNG
exportPngBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'desen.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});


// Exporta desenul curent ca fisier SVG vectorial
exportSvgBtn.addEventListener('click', () => {
    const w = canvas.width;
    const h = canvas.height;

    const parts = [];

    parts.push(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    );


    parts.push(
        `<rect x="0" y="0" width="${w}" height="${h}" fill="${backgroundColor}" />`
    );


    shapes.forEach(shape => {
        if (shape.type === 'ellipse') {
            const cx = shape.x + shape.w / 2;
            const cy = shape.y + shape.h / 2;
            const rx = Math.abs(shape.w / 2);
            const ry = Math.abs(shape.h / 2);
            parts.push(
                `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${shape.strokeColor}" stroke-width="${shape.lineWidth}" />`
            );
        } else if (shape.type === 'rect') {
            parts.push(
                `<rect x="${shape.x}" y="${shape.y}" width="${shape.w}" height="${shape.h}" fill="none" stroke="${shape.strokeColor}" stroke-width="${shape.lineWidth}" />`
            );
        } else if (shape.type === 'line') {
            parts.push(
                `<line x1="${shape.x1}" y1="${shape.y1}" x2="${shape.x2}" y2="${shape.y2}" stroke="${shape.strokeColor}" stroke-width="${shape.lineWidth}" />`
            );
        }
    });

    parts.push('</svg>');

    const svgContent = parts.join('');
    const blob = new Blob([svgContent], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'desen.svg';
    a.click();

    URL.revokeObjectURL(url);
});


// Aplica modificarile editate asupra formei selectate
applyEditBtn.addEventListener('click', () => {
    if (selectedShapeIndex === null || shapes[selectedShapeIndex] === undefined) {
        return;
    }

    const shape = shapes[selectedShapeIndex];

    const x = parseFloat(editXInput.value);
    const y = parseFloat(editYInput.value);
    const w = parseFloat(editWInput.value);
    const h = parseFloat(editHInput.value);

    if (Number.isNaN(x) || Number.isNaN(y) || Number.isNaN(w) || Number.isNaN(h)) {
        return;
    }

    saveState();

    if (shape.type === 'line') {
        shape.x1 = x;
        shape.y1 = y;
        shape.x2 = x + w;
        shape.y2 = y + h;
    } else {
        shape.x = x;
        shape.y = y;
        shape.w = w;
        shape.h = h;
    }

    redraw();
    renderShapeList();
});


// Sterge forma selectata din lista si de pe canvas
deleteShapeBtn.addEventListener('click', () => {
    if (selectedShapeIndex === null || shapes[selectedShapeIndex] === undefined) {
        return;
    }

    saveState();
    shapes.splice(selectedShapeIndex, 1);
    selectedShapeIndex = null;
    fillEditorFromShape(null);
    renderShapeList();
    redraw();
});


// pe langa cerintele prezentate in enunt, am implementat si functionalitatea de undo/redo pentru ca mi s a parut forte folositoare in acest context de aplicatie
// am folosit o structura de stiva pentru a putea face undo/redo

// Salveaza starea curenta in istoricul pentru undo/redo
function saveState() {

    history.push(JSON.parse(JSON.stringify(shapes)));
    redoStack = [];
    updateUndoRedoButtons();
}

// Anuleaza ultima actiune si restaureaza starea anterioara
function undo() {
    if (history.length === 0) return;

    redoStack.push(JSON.parse(JSON.stringify(shapes)));

    shapes = history.pop();

    selectedShapeIndex = null;
    fillEditorFromShape(null);
    renderShapeList();
    redraw();
    updateUndoRedoButtons();
}

// Reface ultima actiune anulata
function redo() {
    if (redoStack.length === 0) return;


    history.push(JSON.parse(JSON.stringify(shapes)));

    shapes = redoStack.pop();

    selectedShapeIndex = null;
    fillEditorFromShape(null);
    renderShapeList();
    redraw();
    updateUndoRedoButtons();
}

// Activeaza sau dezactiveaza butoanele de undo/redo in functie de istoricul disponibil
function updateUndoRedoButtons() {
    undoBtn.disabled = history.length === 0;
    redoBtn.disabled = redoStack.length === 0;
}

// Conecteaza butoanele la functiile de undo/redo
undoBtn.addEventListener('click', undo);
redoBtn.addEventListener('click', redo);


backgroundColor = bgColorInput.value;
lineWidthValue.textContent = lineWidthInput.value;
updateUndoRedoButtons();
redraw();
renderShapeList();
