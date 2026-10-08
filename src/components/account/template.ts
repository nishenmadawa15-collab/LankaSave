/**
 * Split a dictionary template such as "I agree to the {terms}." into text and
 * placeholder parts, so placeholders can be rendered as links or other elements.
 */
export type TemplatePart = { text: string } | { key: string };

export function splitTemplate(template: string): TemplatePart[] {
  const parts: TemplatePart[] = [];
  const re = /\{([a-zA-Z0-9_]+)\}/g;
  let last = 0;
  for (let match = re.exec(template); match; match = re.exec(template)) {
    if (match.index > last) parts.push({ text: template.slice(last, match.index) });
    parts.push({ key: match[1] });
    last = match.index + match[0].length;
  }
  if (last < template.length) parts.push({ text: template.slice(last) });
  return parts;
}
