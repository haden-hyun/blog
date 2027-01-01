// ../_shared/path.ts
function endsWith(s2, suffix) {
  return s2 === suffix || s2.endsWith("/" + suffix);
}
function trimSuffix(s2, suffix) {
  return endsWith(s2, suffix) ? s2.slice(0, -suffix.length) : s2;
}
function stripSlashes(s2, onlyStripPrefix) {
  if (s2.startsWith("/")) s2 = s2.substring(1);
  if (!onlyStripPrefix && s2.endsWith("/")) s2 = s2.slice(0, -1);
  return s2;
}
function simplifySlug(fp) {
  const res = stripSlashes(trimSuffix(fp, "index"), true);
  return res.length === 0 ? "/" : res;
}
function joinSegments(...args) {
  if (args.length === 0) return "";
  let joined = args.filter((segment) => segment !== "" && segment !== "/").map((segment) => stripSlashes(segment)).join("/");
  const first = args[0];
  const last = args[args.length - 1];
  if (first?.startsWith("/")) joined = "/" + joined;
  if (last?.endsWith("/")) joined = joined + "/";
  return joined;
}
function pathToRoot(slug) {
  const rootPath = slug.split("/").filter((x2) => x2 !== "").slice(0, -1).map(() => "..").join("/");
  return rootPath.length === 0 ? "." : rootPath;
}
function resolveRelative(current, target) {
  return joinSegments(pathToRoot(current), simplifySlug(target));
}

// src/components/styles/footer.scss
var footer_default = '@charset "UTF-8";\n.site-footer {\n  margin: 0;\n  padding: 24px 0 36px;\n  border-top: 1px solid var(--lightgray);\n}\n\n.sf-top {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px 24px;\n}\n\n.sf-brand {\n  font-family: var(--titleFont);\n  font-size: 1.05rem;\n  font-weight: 400;\n  letter-spacing: 0.07em;\n  text-transform: uppercase;\n  color: var(--dark);\n  text-decoration: none;\n}\n@media all and (max-width: 800px) {\n  .sf-brand {\n    display: inline-flex;\n    align-items: center;\n    min-height: 44px;\n  }\n}\n\n.sf-links {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0 22px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  font-size: 13px;\n}\n.sf-links li {\n  margin: 0;\n}\n.sf-links a {\n  display: inline-block;\n  padding: 6px 0;\n  color: var(--darkgray);\n  text-decoration: none;\n}\n.sf-links a:hover {\n  color: var(--secondary);\n  text-decoration: underline;\n  text-underline-offset: 4px;\n}\n@media all and (max-width: 800px) {\n  .sf-links a {\n    padding: 14px 0;\n  }\n}\n\n.sf-ext::after {\n  content: "\u2197";\n  margin-left: 3px;\n  font-size: 0.85em;\n  color: var(--gray);\n}\n\n.sf-bottom {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: space-between;\n  gap: 4px 24px;\n  margin-top: 14px;\n  padding-top: 14px;\n  border-top: 1px dotted var(--lightgray);\n  font-size: 12px;\n  color: var(--gray);\n}\n.sf-bottom .sf-license {\n  color: inherit;\n  text-decoration: underline;\n  text-underline-offset: 3px;\n}\n.sf-bottom .sf-license:hover {\n  color: var(--secondary);\n}';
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

// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f2 = 0;
function u2(e2, t2, n2, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l.vnode && l.vnode(l2), l2;
}

// src/components/Footer.tsx
var Footer_default = ((opts) => {
  const links = opts?.links ?? [];
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  const years = !opts?.since || opts.since >= year ? `${year}` : `${opts.since}\u2013${year}`;
  const copyright = opts?.copyright?.replace("{years}", years);
  const Footer = ({ cfg, fileData, displayClass }) => {
    const slug = fileData.slug ?? "index";
    const abs = slug === "404";
    const home = abs ? "/" : resolveRelative(slug, "index");
    const rss = abs ? "/index.xml" : resolveRelative(slug, "index.xml");
    const policy = opts?.policyHref && (abs ? `/${opts.policyHref}` : resolveRelative(slug, opts.policyHref));
    const brand = cfg.pageTitle ?? "";
    return /* @__PURE__ */ u2("footer", { class: `${displayClass ?? ""} site-footer`, children: [
      /* @__PURE__ */ u2("div", { class: "sf-top", children: [
        /* @__PURE__ */ u2("a", { class: "sf-brand", href: home, children: brand }),
        /* @__PURE__ */ u2("ul", { class: "sf-links", children: [
          links.map((l2) => /* @__PURE__ */ u2("li", { children: /* @__PURE__ */ u2("a", { class: "sf-ext", href: l2.href, rel: "noopener", children: l2.label }) })),
          policy && /* @__PURE__ */ u2("li", { children: /* @__PURE__ */ u2("a", { href: policy, children: "Policy" }) }),
          /* @__PURE__ */ u2("li", { children: /* @__PURE__ */ u2("a", { href: rss, children: "RSS" }) })
        ] })
      ] }),
      (copyright || opts?.built) && /* @__PURE__ */ u2("div", { class: "sf-bottom", children: [
        copyright && /* @__PURE__ */ u2("span", { children: [
          copyright,
          opts?.license && /* @__PURE__ */ u2(S, { children: [
            " \xB7 ",
            /* @__PURE__ */ u2("a", { class: "sf-license", href: opts.license.href, rel: "license noopener", children: opts.license.label })
          ] })
        ] }),
        opts?.built && /* @__PURE__ */ u2("span", { children: opts.built })
      ] })
    ] });
  };
  Footer.css = footer_default;
  return Footer;
});

export { Footer_default as Footer };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map