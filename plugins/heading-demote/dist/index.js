// src/index.ts
var LEVELS = ["h1", "h2", "h3", "h4", "h5", "h6"];
function headings(node, out = []) {
  if (node.type === "element" && node.tagName && LEVELS.includes(node.tagName)) out.push(node);
  for (const child of node.children ?? []) headings(child, out);
  return out;
}
var HeadingDemote = () => ({
  name: "HeadingDemote",
  htmlPlugins() {
    return [
      () => (tree) => {
        const found = headings(tree);
        if (!found.some((h) => h.tagName === "h1")) return;
        for (const h of found) {
          const next = LEVELS.indexOf(h.tagName) + 1;
          if (next < LEVELS.length) h.tagName = LEVELS[next];
        }
      }
    ];
  }
});
var src_default = HeadingDemote;

export { src_default as default };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map