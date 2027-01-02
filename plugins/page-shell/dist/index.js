// src/components/styles/skipLink.scss
var skipLink_default = ".skip-link {\n  position: absolute;\n  left: 1rem;\n  top: -100px;\n  z-index: 100;\n  padding: 0.5rem 0.75rem;\n  background: var(--light);\n  color: var(--secondary);\n  border: 1px solid var(--secondary);\n  border-radius: 4px;\n  font-family: var(--headerFont);\n  font-size: 0.875rem;\n  font-weight: 700;\n}\n.skip-link:focus {\n  top: 0.5rem;\n}\n\nmain#main:focus {\n  outline: none;\n}";

// src/components/scripts/skipLink.inline.ts
var skipLink_inline_default = 'document.addEventListener("nav",()=>{let e=document.querySelector(".skip-link");if(!e)return;let r=d=>{let t=document.getElementById("main")??document.querySelector("#quartz-body > .center");t&&(d.preventDefault(),t.hasAttribute("tabindex")||(t.tabIndex=-1),t.focus())};e.addEventListener("click",r),window.addCleanup(()=>e.removeEventListener("click",r))});var n=null;function i(e){document.documentElement.setAttribute("saved-theme",e),document.dispatchEvent(new CustomEvent("themechange",{detail:{theme:e}}))}window.addEventListener("beforeprint",()=>{document.documentElement.getAttribute("saved-theme")==="dark"&&(n="dark",i("light"))});window.addEventListener("afterprint",()=>{n&&i(n),n=null});\n';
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

// src/components/SkipLink.tsx
var SkipLink = (_props) => /* @__PURE__ */ u2("a", { class: "skip-link", href: "#main", children: "Skip to content" });
SkipLink.css = skipLink_default;
SkipLink.afterDOMLoaded = skipLink_inline_default;
var SkipLink_default = (() => SkipLink);

// src/components/SiteTitle.tsx
function rootOf(slug) {
  if (slug === "404") return "/";
  const depth = slug.split("/").length - 1;
  return depth === 0 ? "." : Array(depth).fill("..").join("/");
}
var SiteTitle = ({ fileData, cfg, displayClass }) => {
  const title = cfg?.pageTitle ?? "";
  return /* @__PURE__ */ u2("div", { class: [displayClass, "page-title"].filter(Boolean).join(" "), children: /* @__PURE__ */ u2("a", { href: rootOf(String(fileData.slug ?? "index")), children: title }) });
};
SiteTitle.css = `
.page-title {
  margin: 0;
  font-family: var(--titleFont);
}
`;
var SiteTitle_default = (() => SiteTitle);

// src/components/PageShell.tsx
var SkipLink2 = SkipLink_default();
var SiteTitle2 = SiteTitle_default();
var PageShell = (props) => /* @__PURE__ */ u2(S, { children: [
  SkipLink2(props),
  SiteTitle2(props)
] });
PageShell.css = `${SkipLink2.css ?? ""}
${SiteTitle2.css ?? ""}`;
PageShell.afterDOMLoaded = SkipLink2.afterDOMLoaded;
var PageShell_default = (() => PageShell);

// src/frames/index.tsx
var MainFrame = {
  name: "main",
  render(props) {
    const { componentData, header, beforeBody, pageBody, afterBody, left, right, footer } = props;
    const topbar = props.topbar ?? [];
    const one = (C2) => C2(componentData);
    const all = (list) => list.map(one);
    return /* @__PURE__ */ u2(S, { children: [
      /* @__PURE__ */ u2("div", { class: "topbar", children: all(topbar) }),
      /* @__PURE__ */ u2("div", { class: "left sidebar", children: all(left) }),
      /* @__PURE__ */ u2("main", { class: "center", id: "main", tabindex: -1, children: [
        /* @__PURE__ */ u2("div", { class: "page-header", children: [
          header.length > 0 && /* @__PURE__ */ u2("header", { children: all(header) }),
          /* @__PURE__ */ u2("div", { class: "popover-hint", children: all(beforeBody) })
        ] }),
        one(pageBody),
        /* @__PURE__ */ u2("hr", {}),
        /* @__PURE__ */ u2("div", { class: "page-footer", children: all(afterBody) })
      ] }),
      /* @__PURE__ */ u2("div", { class: "right sidebar", children: all(right) }),
      one(footer)
    ] });
  }
};
var NotFoundFrame = {
  name: "notfound",
  render(props) {
    const { componentData, pageBody, footer } = props;
    const topbar = props.topbar ?? [];
    const one = (C2) => C2(componentData);
    return /* @__PURE__ */ u2(S, { children: [
      /* @__PURE__ */ u2("div", { class: "topbar", children: topbar.map(one) }),
      /* @__PURE__ */ u2("main", { class: "center minimal", id: "main", tabindex: -1, children: one(pageBody) }),
      one(footer)
    ] });
  }
};

export { MainFrame, NotFoundFrame, PageShell_default as PageShell };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map