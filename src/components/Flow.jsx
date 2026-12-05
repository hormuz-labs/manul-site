import { Children, cloneElement, isValidElement } from "react";

/**
 * A line whose words drift up into place one after another on load. Text is split into
 * words; inline elements (like a brand mark) move as one word. `line` staggers lines.
 */
export function Flow({ as: Tag = "p", line = 0, children, ...rest }) {
  let i = 0;
  const delay = `${line * 120}ms`;
  const word = (content, key) => (
    <span key={key} className="w" style={{ "--i": i++, "--line": delay }}>
      {content}
    </span>
  );
  const walk = (nodes) =>
    Children.toArray(nodes).flatMap((node, n) => {
      if (typeof node === "string" || typeof node === "number") {
        return String(node)
          .split(/(\s+)/)
          .filter(Boolean)
          .map((part, k) => (/^\s+$/.test(part) ? part : word(part, `${n}-${k}`)));
      }
      if (isValidElement(node)) {
        // Brand marks stay whole; other inline elements are split inside.
        if (String(node.props.className ?? "").includes("brand")) return word(node, `${n}-el`);
        return cloneElement(node, { key: `${n}-el` }, walk(node.props.children));
      }
      return node;
    });
  return <Tag {...rest}>{walk(children)}</Tag>;
}
