const noteCount = 24;

const frontPageMap = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
const backPageMap = [5, 3, 1, 11, 9, 7, 17, 15, 13, 23, 21, 19];

const noteValues = Array.from({ length: noteCount }, () => "");

const createNoteCardsMarkup = () =>
  Array.from({ length: noteCount }, (_, index) => {
    const noteNumber = index + 1;

    return `
      <article class="note-card">
        <textarea
          class="note-input"
          data-index="${index}"
          aria-label="Note ${noteNumber}"
          placeholder="Tekst..."
          spellcheck="false"
        ></textarea>
      </article>
    `;
  }).join("");

const createPageMarkup = (title: string, mapping: number[]) => `
  <section class="page-frame">
    <p class="page-caption screen-only">${title}</p>
    <div class="page-sheet">
      <div class="page-grid">
        ${mapping.map((noteIndex) => `<article class="page-cell" data-note-index="${noteIndex}"></article>`).join("")}
      </div>
    </div>
  </section>
`;

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <div class="app-shell">
    <section class="panel screen-only editor-panel" aria-label="Text input slider">
      <div class="panel-header">
        <div>
          <p class="eyebrow">Kartice</p>
          <h2>Ovdje se upisuje tekst</h2>
        </div>
        <div class="slider-controls" aria-label="Slider controls">
          <button type="button" class="slider-button" data-direction="-1" aria-label="Scroll notes left">
            <span aria-hidden="true">&larr;</span>
          </button>
          <button type="button" class="slider-button" data-direction="1" aria-label="Scroll notes right">
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </div>

      <div class="notes-track" aria-live="off">
        ${createNoteCardsMarkup()}
      </div>
    </section>

    <section class="preview-panel" aria-label="Print preview pages">
      <div class="preview-header screen-only">
        <div>
          <p class="eyebrow">Listovi</p>
          <h2>Prikaz kako će izgledati isprintano</h2>
        </div>
      </div>

      <div class="pages">
        ${createPageMarkup("Strana 1", frontPageMap)}
        ${createPageMarkup("Strana 2", backPageMap)}
      </div>
    </section>
  </div>
`;

const noteInputs = Array.from(document.querySelectorAll<HTMLTextAreaElement>(".note-input"));
const previewCells = Array.from(document.querySelectorAll<HTMLElement>(".page-cell"));
const notesTrack = document.querySelector<HTMLElement>(".notes-track");
const sliderButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".slider-button"));
const printButton = document.querySelector<HTMLButtonElement>("#print-button");

const renderPreview = () => {
  previewCells.forEach((cell) => {
    const noteIndex = Number(cell.dataset.noteIndex);
    cell.textContent = noteValues[noteIndex];
  });
};

noteInputs.forEach((input) => {
  input.addEventListener("change", () => {
    const noteIndex = Number(input.dataset.index);
    noteValues[noteIndex] = input.value;
    renderPreview();
  });
});

sliderButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!notesTrack) {
      return;
    }

    const direction = Number(button.dataset.direction);
    const scrollAmount = notesTrack.clientWidth * 0.9;

    notesTrack.scrollBy({
      left: direction * scrollAmount,
      behavior: "smooth",
    });
  });
});

printButton?.addEventListener("click", () => {
  window.print();
});

renderPreview();
