import React from "react";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split content into blocks (paragraphs or lists)
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];
  let listKeyCounter = 0;

  const parseInlineStyles = (text: string): React.ReactNode[] => {
    // Basic regex-based inline parser for **bold** and `code`
    const parts: React.ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
      const boldMatch = remaining.match(/\*\*([\s\S]+?)\*\*/);
      const codeMatch = remaining.match(/`([\s\S]+?)`/);

      if (boldMatch && (!codeMatch || (boldMatch.index ?? 0) < (codeMatch.index ?? 0))) {
        const index = boldMatch.index ?? 0;
        if (index > 0) {
          parts.push(<span key={`txt-${key++}`}>{remaining.substring(0, index)}</span>);
        }
        parts.push(
          <strong key={`bold-${key++}`} className="font-bold text-white shadow-sm">
            {boldMatch[1]}
          </strong>
        );
        remaining = remaining.substring(index + boldMatch[0].length);
      } else if (codeMatch) {
        const index = codeMatch.index ?? 0;
        if (index > 0) {
          parts.push(<span key={`txt-${key++}`}>{remaining.substring(0, index)}</span>);
        }
        parts.push(
          <code key={`code-${key++}`} className="font-mono bg-white/10 text-cyan-300 border border-white/10 rounded px-1.5 py-0.5 text-xs">
            {codeMatch[1]}
          </code>
        );
        remaining = remaining.substring(index + codeMatch[0].length);
      } else {
        parts.push(<span key={`txt-${key++}`}>{remaining}</span>);
        break;
      }
    }
    return parts;
  };

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${listKeyCounter++}`} className="list-disc pl-5 my-3 space-y-1 text-white/90">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("### ")) {
      flushList();
      elements.push(
        <h3 key={`h3-${i}`} className="text-xs font-bold mt-4 mb-2 text-indigo-300 uppercase tracking-widest">
          {parseInlineStyles(line.substring(4))}
        </h3>
      );
    } else if (line.startsWith("## ")) {
      flushList();
      elements.push(
        <h2 key={`h2-${i}`} className="text-base font-bold mt-5 mb-2 text-white border-b border-white/10 pb-1">
          {parseInlineStyles(line.substring(3))}
        </h2>
      );
    } else if (line.startsWith("# ")) {
      flushList();
      elements.push(
        <h1 key={`h1-${i}`} className="text-lg font-extrabold mt-6 mb-3 text-white">
          {parseInlineStyles(line.substring(2))}
        </h1>
      );
    } else if (line.startsWith("* ") || line.startsWith("- ")) {
      currentList.push(
        <li key={`li-${i}`} className="text-sm text-white/90">
          {parseInlineStyles(line.substring(2))}
        </li>
      );
    } else if (/^\d+\.\s/.test(line)) {
      flushList();
      const dotIndex = line.indexOf(".");
      elements.push(
        <div key={`ol-${i}`} className="flex items-start my-3 pl-2">
          <span className="font-bold text-cyan-400 mr-2">{line.substring(0, dotIndex + 1)}</span>
          <span className="text-sm text-white/90 flex-1">{parseInlineStyles(line.substring(dotIndex + 1).trim())}</span>
        </div>
      );
    } else {
      flushList();
      elements.push(
        <p key={`p-${i}`} className="text-sm text-white/90 leading-relaxed my-3">
          {parseInlineStyles(line)}
        </p>
      );
    }
  }

  flushList();

  return <div className="space-y-1">{elements}</div>;
}
