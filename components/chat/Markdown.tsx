import { Fragment } from "react";

function renderInline(text: string, keyPrefix: string) {
  // Negrito **texto**
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${keyPrefix}-b-${i}`} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={`${keyPrefix}-t-${i}`}>{part}</Fragment>;
  });
}

/**
 * Renderizador leve de markdown para as respostas do CFO de IA.
 * Suporta títulos (#, ##, ###), listas (-, *, 1.) e negrito (**).
 */
export function Markdown({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let listBuffer: string[] = [];
  let listType: "ul" | "ol" | null = null;

  function flushList() {
    if (listBuffer.length === 0) return;
    const items = listBuffer.map((item, i) => (
      <li key={`li-${blocks.length}-${i}`} className="ml-1">
        {renderInline(item, `li-${blocks.length}-${i}`)}
      </li>
    ));
    if (listType === "ol") {
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className="my-2 list-decimal space-y-1 pl-5 text-sm"
        >
          {items}
        </ol>
      );
    } else {
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className="my-2 list-disc space-y-1 pl-5 text-sm"
        >
          {items}
        </ul>
      );
    }
    listBuffer = [];
    listType = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    if (!line.trim()) {
      flushList();
      continue;
    }

    const h3 = line.match(/^###\s+(.*)$/);
    const h2 = line.match(/^##\s+(.*)$/);
    const h1 = line.match(/^#\s+(.*)$/);
    const ol = line.match(/^\d+[.)]\s+(.*)$/);
    const ul = line.match(/^[-*]\s+(.*)$/);

    if (h1 || h2 || h3) {
      flushList();
      const text = (h1?.[1] || h2?.[1] || h3?.[1]) ?? "";
      blocks.push(
        <h4
          key={`h-${blocks.length}`}
          className="mt-4 text-sm font-semibold text-primary first:mt-0"
        >
          {renderInline(text, `h-${blocks.length}`)}
        </h4>
      );
      continue;
    }

    if (ol) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listBuffer.push(ol[1]);
      continue;
    }

    if (ul) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listBuffer.push(ul[1]);
      continue;
    }

    flushList();
    blocks.push(
      <p key={`p-${blocks.length}`} className="my-2 text-sm leading-relaxed">
        {renderInline(line, `p-${blocks.length}`)}
      </p>
    );
  }

  flushList();
  return <div className="space-y-0.5">{blocks}</div>;
}
