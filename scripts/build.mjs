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
  version: "1.0.20",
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

  const favoritesSelector = "[data-xiaohongshu-minimal-favorites]";

  const ensureFavoritesButton = () => {
    const sidebar = document.querySelector(".channel-list-content");
    if (!sidebar) {
      return;
    }

    const profileLink = sidebar.querySelector('a[href^="/user/profile/"]');
    if (!profileLink) {
      return;
    }

    const profileHref = (profileLink.getAttribute("href") || "").split("?")[0];
    if (!profileHref) {
      return;
    }

    const favoritesHref = profileHref + "?tab=fav&subTab=note";
    const profileItem = profileLink.closest(".popover-container");
    if (!profileItem) {
      return;
    }

    const existing = sidebar.querySelector(favoritesSelector);
    if (existing) {
      const existingLink = existing.querySelector("a");
      const existingLabel = existingLink?.querySelector(".channel");
      if (existingLink && existingLabel?.textContent.trim() === "收藏") {
        if (existingLink.getAttribute("href") !== favoritesHref) {
          existingLink.setAttribute("href", favoritesHref);
        }
        if (existing.nextElementSibling !== profileItem) {
          profileItem.before(existing);
        }
        return;
      }
      existing.removeAttribute("data-xiaohongshu-minimal-favorites");
    }

    const template = sidebar.querySelector('a[href^="/notification"]')?.closest(".popover-container");
    if (!template || template === profileItem) {
      return;
    }

    const item = template.cloneNode(true);
    item.setAttribute("data-xiaohongshu-minimal-favorites", "");
    item.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));

    const link = item.querySelector("a");
    if (!link) {
      return;
    }

    link.removeAttribute("aria-current");
    link.classList.remove("active", "router-link-exact-active");
    link.setAttribute("title", "收藏");
    link.setAttribute("href", favoritesHref);

    const icon = link.querySelector("svg");
    if (icon) {
      icon.setAttribute("viewBox", "0 0 24 24");
      icon.setAttribute(
        "style",
        "fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round;"
      );
      icon.innerHTML =
        '<path d="M7 3.5h10A1.5 1.5 0 0 1 18.5 5v16l-6.5-4.2L5.5 21V5A1.5 1.5 0 0 1 7 3.5Z"></path>';
    }

    const label = link.querySelector(".channel");
    if (label) {
      label.textContent = "收藏";
    }

    profileItem.before(item);
  };

  let favoritesTimer = 0;
  let favoritesBootstrapped = false;
  const scheduleFavoritesButton = (delay = 250) => {
    if (!favoritesBootstrapped || favoritesTimer) {
      return;
    }
    favoritesTimer = setTimeout(() => {
      favoritesTimer = 0;
      ensureFavoritesButton();
    }, delay);
  };

  const favoritesObserver = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) {
          continue;
        }
        if (
          node.matches(".channel-list-content, .channel-list-content *") ||
          node.querySelector?.(".channel-list-content")
        ) {
          scheduleFavoritesButton();
          return;
        }
      }
      for (const node of mutation.removedNodes) {
        if (node.nodeType !== 1) {
          continue;
        }
        if (
          node.matches(favoritesSelector + ", .channel-list-content") ||
          node.querySelector?.(favoritesSelector)
        ) {
          scheduleFavoritesButton();
          return;
        }
      }
    }
  });

  const startFavoritesObserver = () => {
    if (!document.documentElement) {
      return false;
    }
    favoritesObserver.observe(document.documentElement, { childList: true, subtree: true });
    return true;
  };

  if (!startFavoritesObserver()) {
    const bootstrap = new MutationObserver(() => {
      if (startFavoritesObserver()) {
        bootstrap.disconnect();
      }
    });
    bootstrap.observe(document, { childList: true, subtree: true });
  }

  const bootstrapFavoritesButton = () => {
    favoritesBootstrapped = true;
    scheduleFavoritesButton(800);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapFavoritesButton, { once: true });
  } else {
    bootstrapFavoritesButton();
  }

  const refresh = () => {
    applyCss();
    attachStyle();
    scheduleFavoritesButton();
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
