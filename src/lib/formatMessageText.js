import React from 'react';

const SENDER_COLORS_LIGHT = [
  '#0E7490', // teal-cyan
  '#B45309', // amber-ochre
  '#1D4ED8', // cobalt
  '#BE123C', // rose
  '#0F766E', // pine
  '#C2410C', // terracotta
  '#3F6212', // olive
];

const SENDER_COLORS_DARK = [
  '#53BDEB',
  '#FBBF24',
  '#7DD3FC',
  '#FB7185',
  '#34D399',
  '#FDBA74',
  '#A3E635',
];

export function getSenderColor(name, theme = 'light') {
  if (!name) return theme === 'dark' ? '#34D399' : '#0E7490';
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const palette = theme === 'dark' ? SENDER_COLORS_DARK : SENDER_COLORS_LIGHT;
  return palette[Math.abs(hash) % palette.length];
}

// Tokenizes WhatsApp inline syntax safely into React nodes
const TOKEN_RE =
  /(https?:\/\/[^\s<]+[^\s<.,:;"')\]!?])|(```[\s\S]+?```)|(`[^`\n]+`)|(\*(?=\S)[^\n*]+?(?<=\S)\*)|(_(?=\S)[^\n_]+?(?<=\S)_)|(~(?=\S)[^\n~]+?(?<=\S)~)/g;

export function formatWhatsAppText(text, highlightQuery = '') {
  if (!text) return null;

  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const nodes = [];
    let lastIndex = 0;
    let match;
    TOKEN_RE.lastIndex = 0;

    while ((match = TOKEN_RE.exec(line)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(
          renderHighlightedPlain(
            line.slice(lastIndex, match.index),
            highlightQuery,
            `p-${lineIdx}-${lastIndex}`
          )
        );
      }

      const [full, url, codeBlock, inlineCode, bold, italic, strike] = match;
      const key = `t-${lineIdx}-${match.index}`;

      if (url) {
        nodes.push(
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="wa-link"
          >
            {renderHighlightedPlain(url, highlightQuery, `${key}-u`)}
          </a>
        );
      } else if (codeBlock) {
        nodes.push(
          <code key={key} className="wa-code">
            {codeBlock.slice(3, -3)}
          </code>
        );
      } else if (inlineCode) {
        nodes.push(
          <code key={key} className="wa-code">
            {inlineCode.slice(1, -1)}
          </code>
        );
      } else if (bold) {
        nodes.push(
          <strong key={key}>
            {renderHighlightedPlain(bold.slice(1, -1), highlightQuery, `${key}-b`)}
          </strong>
        );
      } else if (italic) {
        nodes.push(
          <em key={key}>
            {renderHighlightedPlain(italic.slice(1, -1), highlightQuery, `${key}-i`)}
          </em>
        );
      } else if (strike) {
        nodes.push(
          <del key={key}>
            {renderHighlightedPlain(strike.slice(1, -1), highlightQuery, `${key}-s`)}
          </del>
        );
      } else {
        nodes.push(full);
      }

      lastIndex = TOKEN_RE.lastIndex;
    }

    if (lastIndex < line.length) {
      nodes.push(
        renderHighlightedPlain(
          line.slice(lastIndex),
          highlightQuery,
          `p-${lineIdx}-${lastIndex}`
        )
      );
    }

    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {nodes.length > 0 ? nodes : '\u00A0'}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function renderHighlightedPlain(segment, query, keyPrefix) {
  if (!query || !query.trim()) return segment;
  const q = query.trim();
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = segment.split(new RegExp(`(${escaped})`, 'gi'));
  if (parts.length === 1) return segment;

  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={`${keyPrefix}-${idx}`} className="wa-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

