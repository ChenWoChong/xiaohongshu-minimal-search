import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");
const stylusDir = path.join(distDir, "stylus");
const greasyForkDir = path.join(distDir, "greasyfork");

const commonSource = await readFile(path.join(srcDir, "common.css"), "utf8");
const homeSource = await readFile(path.join(srcDir, "home.css"), "utf8");
const searchSource = await readFile(path.join(srcDir, "search.css"), "utf8");

const metadata = {
  stylusName: "小红书极简搜索",
  greasyForkName: "小红书极简搜索 / Xiaohongshu Minimal Search",
  namespace: "https://github.com/wochong/xiaohongshu-minimal-search",
  version: "1.0.18",
  stylusDescription: "精简小红书首页与搜索页，只保留搜索框和搜索结果。",
  greasyForkDescription: "精简小红书首页推荐、搜索辅助与多余侧栏，只保留搜索框和搜索结果。",
  author: "wochong",
  license: "MIT"
};

const indentBlock = (content) =>
  content
    .trim()
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");

const stylusContent = `/* ==UserStyle==
@name         ${metadata.stylusName}
@namespace    ${metadata.namespace}
@version      ${metadata.version}
@description  ${metadata.stylusDescription}
@author       ${metadata.author}
==/UserStyle== */

@-moz-document regexp("^https://www\\\\.xiaohongshu\\\\.com(?:/.*)?$") {
${indentBlock(commonSource)}
}

@-moz-document regexp("^https://www\\\\.xiaohongshu\\\\.com/explore(?:\\\\?.*)?$") {
${indentBlock(homeSource)}
}

@-moz-document regexp("^https://www\\\\.xiaohongshu\\\\.com/search_result(?:_ai)?(?:\\\\?.*)?$") {
${indentBlock(searchSource)}
}
`;

const greasyForkContent = `// ==UserScript==
// @name         ${metadata.greasyForkName}
// @namespace    ${metadata.namespace}
// @version      ${metadata.version}
// @description  ${metadata.greasyForkDescription}
// @author       ${metadata.author}
// @license      ${metadata.license}
// @match        https://www.xiaohongshu.com/*
// @run-at       document-start
// ==/UserScript==

(() => {
  const commonCss = ${JSON.stringify(commonSource.trim())};
  const homeCss = ${JSON.stringify(homeSource.trim())};
  const searchCss = ${JSON.stringify(searchSource.trim())};

  const style = document.createElement("style");
  style.id = "xiaohongshu-minimal-search-style";

  const applyCss = () => {
    let css = commonCss;

    if (location.pathname === "/explore") {
      css += "\\n" + homeCss;
    }

    if (location.pathname.startsWith("/search_result")) {
      css += "\\n" + searchCss;
    }

    if (style.textContent !== css) {
      style.textContent = css;
    }
  };

  applyCss();

  const attachStyle = () => {
    const parent = document.head || document.documentElement;
    if (!parent) {
      return false;
    }
    if (!style.isConnected) {
      parent.appendChild(style);
    }
    return true;
  };

  if (document.head || document.documentElement) {
    attachStyle();
  } else {
    const observer = new MutationObserver(() => {
      if (attachStyle()) {
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  }

  const refresh = () => {
    applyCss();
    attachStyle();
  };

  window.addEventListener("popstate", refresh);

  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function (...args) {
      const result = original.apply(this, args);
      refresh();
      return result;
    };
  }
})();
`;

await mkdir(stylusDir, { recursive: true });
await mkdir(greasyForkDir, { recursive: true });

await writeFile(
  path.join(stylusDir, "xiaohongshu-minimal-search.user.css"),
  stylusContent,
  "utf8"
);
await writeFile(
  path.join(greasyForkDir, "xiaohongshu-minimal-search.user.js"),
  greasyForkContent,
  "utf8"
);
