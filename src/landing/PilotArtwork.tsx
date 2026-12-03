import { pilotExample } from "./pilotExample";

const stickers = {
  folder: "M2 6h5l2 2h5v6H2Z",
  doc: "M4 2h6l3 3v10H4Zm2 6v1h5V8Zm0 3v1h5v-1Z",
  lock: "M4 7V5h1V3h6v2h1v2h2v7H2V7Zm2 0h4V5H6Zm1 3v2h2v-2Z",
  book: "M2 3h5v1h2V3h5v10H9v1H7v-1H2Zm2 3v1h2V6Zm6 0v1h2V6Z",
  grid: "M2 3h12v11H2Zm2 2v2h3V5Zm5 0v2h3V5Zm-5 4v3h3V9Zm5 0v3h3V9Z",
  check: "M3 3h10v10H3Zm2 5 2 3 4-5h-2L7 8 6 7Z",
  mark: "M2 3h9l3 3v5H7v3H2Zm5 3v2h4V7l-1-1Z",
} as const;

const board = [
  ["grid", 235, 98, -13, "ochre", 60],
  ["doc", 347, 83, 11, "sky", 68],
  ["lock", 505, 91, -12, "ochre", 78],
  ["book", 635, 91, 10, "sky", 72],
  ["folder", 264, 205, 9, "mint", 85],
  ["mark", 429, 180, -10, "coral", 91],
  ["check", 604, 203, -11, "mint", 67],
  ["doc", 215, 321, 15, "sky", 66],
  ["lock", 343, 310, -5, "ochre", 65],
  ["book", 461, 315, 9, "mint", 74],
  ["grid", 607, 321, -9, "coral", 76],
  ["folder", 724, 245, 10, "ochre", 56],
  ["check", 542, 412, 8, "sky", 62],
] as const;

function SourceBoard() {
  return (
    <svg className="pynora-art-board" viewBox="0 0 800 480" aria-hidden="true">
      <path className="pynora-board-frame" d="M158 52H806V492H158Z" />
      <path className="pynora-board-field" d="M170 64H806V492H170Z" />
      {board.map(([glyph, x, y, angle, tone, size]) => (
        <g
          key={`${x}-${y}`}
          data-sticker={tone}
          transform={`translate(${x} ${y}) rotate(${angle} ${size / 2} ${size / 2}) scale(${size / 16})`}
        >
          <path
            className="pynora-sticker-shadow"
            d={stickers[glyph]}
            transform="translate(0.5 0.6)"
          />
          <path className="pynora-sticker-paper" d={stickers[glyph]} />
          <path className="pynora-sticker-shape" d={stickers[glyph]} fillRule="evenodd" />
        </g>
      ))}
    </svg>
  );
}

function CitationPlate() {
  return (
    <>
      <div className="pynora-art-terminal" aria-hidden="true">
        <span className="pynora-art-terminal-label">WORKSPACE / SOURCES</span>
        <div>
          <b>01</b> {pilotExample.document}
        </div>
        {pilotExample.relatedFiles.map(({ name }, index) => (
          <div key={name}>
            <b>0{index + 2}</b> {name}
          </div>
        ))}
        <span className="pynora-art-terminal-rule" />
        <div>
          <b>source</b> {pilotExample.document}
        </div>
        <div>
          <b>page</b> {String(pilotExample.page).padStart(2, "0")}
        </div>
      </div>
      <div className="pynora-art-citation-tile" aria-hidden="true">
        <svg viewBox="0 0 32 32" shapeRendering="crispEdges">
          <path className="art-red" d="M4 13h4V9h16v4h4v6h-4v4h-4v4h-4v-3h-4v-4H8v-3H4Z" />
          <path className="art-orange" d="M4 13h4V9h16v4h4v3H4Zm12 3h8v4h-4v4h-4Z" />
          <path className="art-amber" d="M10 12h4V9h6v3h4v4H8v-2h2Zm17-8h3v3h-3Zm-3 3h3v3h-3Z" />
          <path className="art-paper" d="M16 10h3v3h-3Zm3 3h3v3h-3Z" />
        </svg>
      </div>
    </>
  );
}

function EvaluationPlate() {
  return (
    <div className="pynora-art-evaluation" aria-hidden="true">
      <div className="pynora-art-prompt">
        <span className="pynora-art-mini-icon">+</span>
        <span>Evaluation examples</span>
        <span className="pynora-art-prompt-mark">↗</span>
      </div>
      <ul className="pynora-art-test-list">
        <li>
          <span className="pynora-art-mini-icon">01</span> {pilotExample.question}
        </li>
        <li>
          <span className="pynora-art-mini-icon">02</span> Where is the latest policy?
        </li>
        <li>
          <span className="pynora-art-mini-icon">03</span> Decline if the sources don’t say
        </li>
      </ul>
    </div>
  );
}

function ApiPlate() {
  return (
    <div className="pynora-art-api" aria-hidden="true">
      <div className="pynora-art-api-label">
        <strong>Workspace API</strong>
        <span>CHAT</span>
        <span>SEARCH</span>
      </div>
      <div className="pynora-art-rack">
        {Array.from({ length: 49 }, (_, index) => (
          <span
            key={index}
            data-route={(index * 11 + Math.floor(index / 7)) % 13 < 4 ? "chat" : "search"}
          />
        ))}
      </div>
    </div>
  );
}

const descriptions = {
  library: "Illustration of a green board with pixel stickers representing workspace sources.",
  citation: "Illustration of a cited answer linked to page four of a travel policy.",
  evaluation: "Illustrative test questions for reviewing answers before rollout.",
  api: "Illustration of one workspace connecting to Chat and Search.",
};

export default function PilotArtwork({ variant }: { variant: keyof typeof descriptions }) {
  return (
    <figure className="pynora-feature-art" data-art={variant}>
      <svg className="pynora-art-tiles" viewBox="0 0 800 480" aria-hidden="true">
        <path
          className="pynora-art-tiles-light"
          d="M0 0H160V53H0ZM0 106H53V212H0ZM53 372H159V425H53ZM317 0H370V53H317ZM528 0H634V53H528ZM687 53H793V106H687ZM740 318H800V424H740ZM476 425H582V480H476Z"
        />
        <path
          className="pynora-art-tiles-dark"
          d="M0 53H53V106H0ZM53 159H106V212H53ZM0 265H106V318H0ZM106 318H159V371H106ZM210 0H263V53H210ZM635 0H688V53H635ZM688 371H741V424H688ZM424 424H477V477H424Z"
        />
        <path
          className="pynora-art-routes"
          d="M60 158h53q14 0 14 14v31h50m-126 223h89q15 0 15-15v-29h54m541-211h-61q-14 0-14-14v-27h-62M647 431h-54q-14 0-14-14v-32h-46"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
        <path
          className="pynora-art-crosses"
          d="M54 153h8v8h-8Zm119 46h8v8h-8ZM47 422h8v8h-8Zm158-44h8v8h-8Zm413-252h8v8h-8Zm129 41h8v8h-8ZM533 381h8v8h-8Z"
        />
      </svg>
      {variant === "library" && <SourceBoard />}
      {variant === "citation" && <CitationPlate />}
      {variant === "evaluation" && <EvaluationPlate />}
      {variant === "api" && <ApiPlate />}
      <figcaption className="sr-only">{descriptions[variant]}</figcaption>
    </figure>
  );
}
