import { ArrowIcon, Button, Field, PixelMark, Tag } from "./components/ui";

const colors = [
  { name: "Canvas", token: "--color-canvas", value: "#101013" },
  { name: "Surface", token: "--color-surface", value: "#1A1A1E" },
  { name: "Ink", token: "--color-ink", value: "#F5F3EF" },
  { name: "Muted", token: "--color-muted", value: "#89888F" },
  { name: "Orange", token: "--color-orange", value: "#F58718" },
  { name: "Vermilion", token: "--color-vermilion", value: "#FF562D" },
  { name: "Signal blue", token: "--color-blue", value: "#0082E6" },
  { name: "Signal pink", token: "--color-pink", value: "#FF92DC" },
];

const principles = [
  {
    index: "01",
    title: "Structure is visible.",
    copy: "Use rules, grids, and clear alignment to make complex information feel direct.",
  },
  {
    index: "02",
    title: "Color carries signal.",
    copy: "Keep the interface neutral, then reserve saturated color for meaning and momentum.",
  },
  {
    index: "03",
    title: "Density stays legible.",
    copy: "Pair compact controls and metadata with generous editorial space and decisive type.",
  },
];

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Project design system home">
        <PixelMark />
        <span>Project / System</span>
      </a>
      <nav className="desktop-nav" aria-label="Design system sections">
        <a href="#foundations">Foundations</a>
        <a href="#components">Components</a>
        <a href="#patterns">Patterns</a>
      </nav>
      <a className="header-cta" href="#handoff">
        Ready for PRD <ArrowIcon />
      </a>
    </header>
  );
}

function DesignSystem() {
  return (
    <div id="top" className="app-shell">
      <Header />

      <main>
        <section className="hero grid-frame">
          <div className="eyebrow">DESIGN SYSTEM / 01</div>
          <div className="hero-layout">
            <div>
              <h1>
                Built for clear,
                <br />
                ambitious products.
              </h1>
              <p className="hero-copy">
                A production-ready visual foundation distilled from the supplied Mistral
                references—sharp, editorial, technical, and unmistakably direct.
              </p>
              <div className="button-row">
                <Button>Explore the system</Button>
                <Button variant="secondary">Read the principles</Button>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="pixel-field">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
              <PixelMark size="large" />
            </div>
          </div>
        </section>

        <section id="foundations" className="section grid-frame">
          <div className="section-heading">
            <div>
              <div className="eyebrow">FOUNDATIONS</div>
              <h2>A small, deliberate vocabulary.</h2>
            </div>
            <p>Neutral surfaces organize the experience. Warm, high-energy accents punctuate it.</p>
          </div>

          <div className="swatch-grid">
            {colors.map((color) => (
              <article className="swatch" key={color.name}>
                <div className="swatch-color" style={{ backgroundColor: `var(${color.token})` }} />
                <div className="swatch-meta">
                  <strong>{color.name}</strong>
                  <span>{color.value}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="type-specimen">
            <div className="specimen-label">
              <span>DISPLAY / 72—96</span>
              <span>ALT MISTRAL–STYLE GROTESK</span>
            </div>
            <p className="display-sample">Intelligence, made useful.</p>
            <div className="body-specimens">
              <h3>Precision without coldness.</h3>
              <p>
                The type system uses a practical neo-grotesk stack with tight display tracking and
                highly readable body copy. Hierarchy comes from scale and placement—not decorative
                excess.
              </p>
            </div>
          </div>
        </section>

        <section id="components" className="section grid-frame">
          <div className="section-heading compact">
            <div>
              <div className="eyebrow">CORE COMPONENTS</div>
              <h2>Quiet until they need attention.</h2>
            </div>
          </div>

          <div className="component-grid">
            <article className="component-panel">
              <div className="panel-label">ACTIONS</div>
              <div className="component-content button-stack">
                <Button>Primary action</Button>
                <Button variant="secondary">Secondary action</Button>
                <Button variant="ghost">Text action</Button>
              </div>
            </article>

            <article className="component-panel">
              <div className="panel-label">FILTERS & LABELS</div>
              <div className="component-content tag-stack">
                <Tag>Company</Tag>
                <Tag active>Research</Tag>
                <Tag>Engineering</Tag>
                <Tag>Product</Tag>
              </div>
            </article>

            <article className="component-panel form-panel">
              <div className="panel-label">FORM CONTROLS</div>
              <div className="component-content form-stack">
                <Field label="Company email" type="email" placeholder="name@company.com" required />
                <Field
                  as="textarea"
                  label="Tell us about your project"
                  placeholder="Share goals, constraints, and timelines."
                />
              </div>
            </article>
          </div>
        </section>

        <section id="patterns" className="section grid-frame">
          <div className="section-heading">
            <div>
              <div className="eyebrow">LAYOUT PRINCIPLES</div>
              <h2>Editorial rhythm. Product rigor.</h2>
            </div>
            <p>
              The system scales from campaign pages to dense application interfaces without losing
              its identity.
            </p>
          </div>

          <div className="principle-grid">
            {principles.map((principle, index) => (
              <article className={`principle principle-${index + 1}`} key={principle.index}>
                <span>{principle.index}</span>
                <h3>{principle.title}</h3>
                <p>{principle.copy}</p>
                <ArrowIcon />
              </article>
            ))}
          </div>
        </section>

        <section id="handoff" className="handoff grid-frame">
          <div className="eyebrow">FOUNDATION COMPLETE</div>
          <h2>Ready for the product brief.</h2>
          <p>
            Tokens, interaction states, accessibility rules, responsive behavior, and implementation
            guidance are documented in the repository.
          </p>
          <Button>Share the PRD</Button>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <div>
            <PixelMark size="large" />
            <p>Reference-led. Product-ready.</p>
          </div>
          <div className="footer-meta">
            <span>Design system v1.0</span>
            <span>WCAG 2.2 AA target</span>
          </div>
        </div>
        <div className="color-bands" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </footer>
    </div>
  );
}

export default DesignSystem;
