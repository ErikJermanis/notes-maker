const noteCount = 24;

const pageLayouts = {
  duplex: {
    front: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22],
    back: [5, 3, 1, 11, 9, 7, 17, 15, 13, 23, 21, 19],
  },
  regular: {
    front: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    back: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
  },
} as const;

type PreviewMode = keyof typeof pageLayouts;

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

const createPageMarkup = (title: string, mapping: readonly number[]) => `
  <section class="page-frame">
    <p class="page-caption screen-only">${title}</p>
    <div class="page-sheet">
      <div class="page-grid">
        ${mapping.map((noteIndex) => `<article class="page-cell" data-note-index="${noteIndex}"></article>`).join("")}
      </div>
    </div>
  </section>
`;

let previewMode: PreviewMode = "duplex";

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
        <div class="preview-toggle" role="group" aria-label="Preview layout mode">
          <button type="button" class="preview-toggle-button is-active" data-preview-mode="duplex" aria-pressed="true">
            Obostrano
          </button>
          <button type="button" class="preview-toggle-button" data-preview-mode="regular" aria-pressed="false">
            Jednostrano
          </button>
        </div>
      </div>

      <div class="pages"></div>
    </section>
  </div>
`;

const noteInputs = Array.from(document.querySelectorAll<HTMLTextAreaElement>(".note-input"));
const notesTrack = document.querySelector<HTMLElement>(".notes-track");
const sliderButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".slider-button"));
const previewToggleButtons = Array.from(document.querySelectorAll<HTMLButtonElement>(".preview-toggle-button"));
const pages = document.querySelector<HTMLDivElement>(".pages");

const renderPreview = () => {
  const previewCells = Array.from(document.querySelectorAll<HTMLElement>(".page-cell"));

  previewCells.forEach((cell) => {
    const noteIndex = Number(cell.dataset.noteIndex);
    cell.textContent = noteValues[noteIndex];
  });
};

const renderPages = () => {
  if (!pages) {
    return;
  }

  const layout = pageLayouts[previewMode];

  pages.innerHTML = [createPageMarkup("Strana 1", layout.front), createPageMarkup("Strana 2", layout.back)].join("");

  renderPreview();
};

const setPreviewMode = (nextMode: PreviewMode) => {
  if (previewMode === nextMode) {
    return;
  }

  previewMode = nextMode;

  previewToggleButtons.forEach((button) => {
    const isActive = button.dataset.previewMode === previewMode;

    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  renderPages();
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

previewToggleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const nextMode = button.dataset.previewMode as PreviewMode | undefined;

    if (!nextMode) {
      return;
    }

    setPreviewMode(nextMode);
  });
});

renderPages();
