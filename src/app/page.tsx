import { content } from "@/content";

// Temporary T-02/T-03 token + font check; T-06 replaces this page.
export default function Home() {
  return (
    <main>
      <div className="blueprint-grid bg-ink text-paper font-display p-gutter-mobile md:p-gutter">
        <h1 className="text-display-l font-semibold">{content.event.name}</h1>
        <p className="font-body text-body-l font-medium">The quick brown fox jumps over the lazy dog.</p>
        <p className="font-deva text-h2" lang="hi">
          निर्माण
        </p>
      </div>
      <div className="surface-paper blueprint-grid p-gutter-mobile md:p-gutter">
        <p className="font-mono text-mono-s uppercase">
          <span className="text-muted">01 · trigger</span>{" "}
          <span className="text-status-done">done</span>{" "}
          <a className="text-link underline" href="#top">
            link
          </a>
        </p>
      </div>
    </main>
  );
}
