import { SUPPORT_LINES } from "@/lib/crisis";
import { FORM_ERRORS } from "@/lib/paths";

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="stack">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function FieldError({ code }: { code?: string }) {
  if (!code || !FORM_ERRORS[code]) return null;
  return (
    <p className="error" role="alert">
      {FORM_ERRORS[code]}
    </p>
  );
}

export function SavedNote({ saved }: { saved?: string }) {
  if (saved !== "1") return null;
  return <p className="note">Saved on this desk.</p>;
}

export function SupportOnly() {
  return (
    <div className="support-only">
      {SUPPORT_LINES.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

export function CardFace({ line }: { line: string }) {
  return (
    <article className="card-face">
      <p className="kicker">TRUST_WORD</p>
      <p>{line}</p>
    </article>
  );
}

export function ArticleBody({ content }: { content: string }) {
  const blocks = content.split(/\n\n+/).map((block) => block.trim()).filter(Boolean);
  return (
    <div className="prose">
      {blocks.map((block) => {
        if (block.startsWith("## ")) return <h2 key={block}>{block.slice(3)}</h2>;
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={block}>
              {lines.map((line) => (
                <li key={line}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        }
        return <p key={block}>{block}</p>;
      })}
    </div>
  );
}

export function Empty({ children }: { children: string }) {
  return <p className="lede">{children}</p>;
}
