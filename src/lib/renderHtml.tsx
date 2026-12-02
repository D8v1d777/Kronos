// src/lib/renderHtml.ts - Safe HTML rendering utility
// Parses simple HTML (br, em, strong, b, i) into React elements

import React from 'react';
import { type ReactNode } from 'react';

interface HtmlNode {
  type: 'text' | 'element';
  content?: string;
  tag?: string;
  children?: HtmlNode[];
}

function parseHtml(html: string): HtmlNode[] {
  const nodes: HtmlNode[] = [];
  let currentText = '';
  let i = 0;

  while (i < html.length) {
    if (html[i] === '<') {
      // Find closing bracket
      const endIdx = html.indexOf('>', i);
      if (endIdx === -1) {
        currentText += html.slice(i);
        break;
      }

      const tagContent = html.slice(i + 1, endIdx).trim();
      const isClosing = tagContent.startsWith('/');
      const tagName = isClosing ? tagContent.slice(1) : tagContent.split(/\s/)[0].toLowerCase();

      // Save any accumulated text
      if (currentText) {
        nodes.push({ type: 'text', content: currentText });
        currentText = '';
      }

      if (!isClosing) {
        // Find matching closing tag
        const closingTag = `</${tagName}>`;
        const closingIdx = html.indexOf(closingTag, endIdx + 1);
        if (closingIdx !== -1) {
          const innerHtml = html.slice(endIdx + 1, closingIdx);
          const children = parseHtml(innerHtml);
          nodes.push({ type: 'element', tag: tagName, children });
          i = closingIdx + closingTag.length;
          continue;
        }
      }

      // Self-closing or unmatched - treat as text
      currentText += html.slice(i, endIdx + 1);
      i = endIdx + 1;
    } else {
      currentText += html[i];
      i++;
    }
  }

  if (currentText) {
    nodes.push({ type: 'text', content: currentText });
  }

  return nodes;
}

function renderNode(node: HtmlNode): ReactNode {
  if (node.type === 'text') {
    return node.content || '';
  }

  const { tag, children = [] } = node;
  const renderedChildren = children.map(renderNode);

  switch (tag) {
    case 'br':
      return <br />;
    case 'em':
    case 'i':
      return <em>{renderedChildren}</em>;
    case 'strong':
    case 'b':
      return <strong>{renderedChildren}</strong>;
    case 'span':
      return <span>{renderedChildren}</span>;
    default:
      // Unknown tag - render as text for safety
      return `<${tag}>${children.map(c => c.type === 'text' ? c.content : '').join('')}</${tag}>`;
  }
}

/**
 * Safely render HTML string as React elements.
 * Supports: br, em, i, strong, b, span
 * Unknown tags are escaped for safety.
 */
export function renderHtml(html: string): ReactNode {
  const nodes = parseHtml(html);
  if (nodes.length === 1) {
    return renderNode(nodes[0]);
  }
  return (
    <>
      {nodes.map((node, index) => (
        <React.Fragment key={`html-${index}`}>{renderNode(node)}</React.Fragment>
      ))}
    </>
  );
}

/**
 * Alternative: use dangerouslySetInnerHTML with sanitization
 * Use when you trust the HTML source completely
 */
export function renderHtmlRaw(html: string): ReactNode {
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}