// ../_shared/topics.ts
var TOPICS = [
  { key: "computer-science", label: "Computer Science" },
  { key: "data-engineering", label: "Data Engineering" },
  { key: "data-science", label: "Data Science" },
  { key: "gis", label: "GIS" },
  { key: "programming", label: "Programming" },
  { key: "finance-property", label: "Finance & Property" },
  { key: "tools", label: "Tools" }
];
Object.fromEntries(TOPICS.map((t2) => [t2.key, t2.label]));

// ../_shared/notes.ts
function isRealNote(slug) {
  if (!slug) return false;
  if (slug.startsWith("tags/")) return false;
  if (slug === "index" || slug.endsWith("/index")) return false;
  if (slug === "404") return false;
  if (slug === "topics" || slug === "archive" || slug === "source-policy") return false;
  return true;
}

// src/components/styles/noteContents.scss
var noteContents_default = '.note-contents {\n  display: none;\n}\n\n@media (max-width: 1200px) {\n  .note-contents {\n    display: block;\n    position: relative;\n    margin: 1.5rem 0 0;\n    border-block: 1px solid var(--lightgray);\n  }\n}\n.note-contents summary {\n  display: flex;\n  align-items: center;\n  gap: 0.4rem;\n  min-height: 44px;\n  padding-right: 5.5rem;\n  cursor: pointer;\n  list-style: none;\n}\n.note-contents summary::-webkit-details-marker {\n  display: none;\n}\n.note-contents summary::before {\n  content: "";\n  width: 0.4rem;\n  height: 0.4rem;\n  border: solid currentColor;\n  border-width: 0 1.5px 1.5px 0;\n  transform: rotate(-45deg);\n  margin-right: 0.3rem;\n  transition: transform var(--dur-fast, 0.15s) ease;\n}\n.note-contents summary:focus-visible {\n  outline: 2px solid var(--secondary);\n  outline-offset: 2px;\n}\n.note-contents details[open] summary::before {\n  transform: rotate(45deg);\n}\n.note-contents .note-contents-count {\n  font-family: var(--codeFont);\n  font-size: 0.75rem;\n  font-weight: 400;\n  letter-spacing: 0;\n  text-transform: none;\n  color: var(--gray);\n}\n.note-contents ol {\n  list-style: none;\n  margin: 0 0 0.75rem;\n  padding: 0;\n}\n.note-contents li > a {\n  display: block;\n  padding: 3px 0;\n  line-height: 1.5;\n  font-family: var(--headerFont);\n  font-size: 0.8rem;\n  font-weight: 700;\n  color: var(--gray);\n  text-decoration: none;\n}\n.note-contents li > a:hover {\n  color: var(--secondary);\n}\n.note-contents li:not(.depth-0) > a {\n  border-left: 2px solid var(--lightgray);\n  padding-left: 0.7rem;\n}\n.note-contents .note-contents-graph {\n  position: absolute;\n  top: 0;\n  right: 0;\n  height: 44px;\n  display: flex;\n  align-items: center;\n  gap: 0.4rem;\n}\n.note-contents .topic-graph-btn {\n  display: inline-flex;\n  align-items: center;\n  min-height: 1.6rem;\n  padding: 0 0.45rem;\n  border: 1px solid var(--lightgray);\n  border-radius: 4px;\n  background: none;\n  color: var(--gray);\n  font-family: var(--codeFont);\n  font-size: 0.68rem;\n  line-height: 1.6;\n  cursor: pointer;\n}\n.note-contents .topic-graph-btn:hover {\n  color: var(--secondary);\n  border-color: var(--secondary);\n}\n.note-contents .topic-graph-btn:focus-visible {\n  outline: 2px solid var(--secondary);\n  outline-offset: 1px;\n}\n.note-contents .topic-graph-btn svg {\n  width: 0.75rem;\n  height: 1.6em;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.3;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n\n@media (max-width: 800px) {\n  .note-contents .note-contents-graph {\n    display: none;\n  }\n  .note-contents summary {\n    padding-right: 0;\n  }\n}';

// src/components/scripts/noteContents.inline.ts
var noteContents_inline_default = 'document.addEventListener("nav",()=>{let e=document.querySelector(".note-contents");if(!e)return;if(!document.querySelector(".topic-graph .topic-graph-expand")){e.querySelector(".note-contents-graph")?.remove();return}for(let t of e.querySelectorAll("[data-proxy]")){let n=o=>{o.stopPropagation(),document.querySelector(`.topic-graph ${t.dataset.proxy}`)?.click()};t.addEventListener("click",n),window.addCleanup(()=>t.removeEventListener("click",n))}});\n';
var l;
function S(n2) {
  return n2.children;
}
l = { __e: function(n2, l2, u3, t2) {
  for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l3) {
    n2 = l3;
  }
  throw n2;
} }, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);

// ../back-to-top/node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f2 = 0;
function u2(e2, t2, n2, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l.vnode && l.vnode(l2), l2;
}

// src/components/NoteContents.tsx
var NoteContents = ({ fileData }) => {
  const toc = fileData.toc;
  if (!isRealNote(fileData.slug) || !toc || toc.length === 0) return /* @__PURE__ */ u2(S, {});
  return /* @__PURE__ */ u2("div", { class: "note-contents", children: [
    /* @__PURE__ */ u2("details", { children: [
      /* @__PURE__ */ u2("summary", { children: [
        "Contents ",
        /* @__PURE__ */ u2("span", { class: "note-contents-count", children: [
          "(",
          toc.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ u2("ol", { children: toc.map((entry) => /* @__PURE__ */ u2("li", { class: `depth-${entry.depth}`, children: /* @__PURE__ */ u2("a", { href: `#${entry.slug}`, children: entry.text }) })) })
    ] }),
    /* @__PURE__ */ u2("span", { class: "note-contents-graph", children: [
      /* @__PURE__ */ u2("button", { type: "button", class: "topic-graph-btn", "data-proxy": ".topic-graph-expand", "aria-label": "Expand graph", "aria-haspopup": "dialog", title: "\uD655\uB300 \uBCF4\uAE30", children: /* @__PURE__ */ u2("svg", { viewBox: "0 0 12 12", "aria-hidden": "true", children: /* @__PURE__ */ u2("path", { d: "M7.5 1.5h3v3M4.5 10.5h-3v-3M10.5 1.5 7 5M1.5 10.5 5 7" }) }) }),
      /* @__PURE__ */ u2("button", { type: "button", class: "global-graph-icon topic-graph-btn", "aria-label": "Global Graph", title: "Global graph (\u2318G)", children: "\u2318G" })
    ] })
  ] });
};
NoteContents.css = noteContents_default;
NoteContents.afterDOMLoaded = noteContents_inline_default;
var NoteContents_default = (() => NoteContents);

export { NoteContents_default as NoteContents };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map