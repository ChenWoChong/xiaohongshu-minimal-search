// ==UserScript==
// @name         小红书极简搜索 / Xiaohongshu Minimal Search
// @namespace    https://github.com/wochong/xiaohongshu-minimal-search
// @version      1.0.20
// @description  精简小红书首页推荐、搜索辅助与多余侧栏，只保留搜索框和搜索结果。
// @author       wochong
// @license      MIT
// @match        https://www.xiaohongshu.com/*
// @run-at       document-start
// ==/UserScript==

(() => {
  const commonCss = ".channel-list-content li:has(> a[href*=\"/worldcup26\"]),\n.channel-list-content li:has(> a[href=\"/red_video\"]),\n.channel-list-content li:has(> a[href^=\"/livelist\"]),\n.channel-list-content li:has(> .popover-container > a[href^=\"/livelist\"]),\n.bottom-channel:has(> a[href^=\"/livelist\"]),\n.bottom-channel:has(> .popover-container > a[href^=\"/livelist\"]),\n.bottom-channel.bottom-menu-component,\n.bottom-channel:has(> .bottom-menu-component:empty),\n.bottom-menu-component:empty {\n  display: none !important;\n}\n\n.channel-list-content {\n  justify-content: flex-start !important;\n  gap: 0 !important;\n}\n\n.bottom-channel,\n.bottom-menu-component {\n  margin-top: 0 !important;\n}\n\n.search-area [placeholder]::placeholder,\n.search-layout [placeholder]::placeholder,\n.search-area-in-header [placeholder]::placeholder,\n.ai-header-container [placeholder]::placeholder,\n.wendian-wrapper.search-input [placeholder]::placeholder,\n.search-area [data-placeholder]:empty::before,\n.search-layout [data-placeholder]:empty::before,\n.search-area-in-header [data-placeholder]:empty::before,\n.ai-header-container [data-placeholder]:empty::before,\n.wendian-wrapper.search-input [data-placeholder]:empty::before {\n  color: transparent !important;\n  opacity: 0 !important;\n}\n\n.search-area-in-header .textarea:placeholder-shown,\n.wendian-wrapper.search-input .textarea:placeholder-shown,\n#search-input:placeholder-shown {\n  color: transparent !important;\n  -webkit-text-fill-color: transparent !important;\n}\n\n.ai-sug-history-container,\n.ai-sug-container,\n.history-section,\n.history-header,\n.history-list,\n.suggestion-section,\n.suggestion-list,\n.suggestion-item,\n.ai-dropdown-panel,\n.ai-sug-history-divider,\n.xhs-ai-chat-recommend,\n.xhs-ai-chat-recommend__item,\n.sug-container-wrapper,\n.sug-container,\n.sug-box,\n.sug-wrapper,\n.sug-item,\n.query-trending,\nbody:has(.search-area) .dropdown-container,\nbody:has(.search-area) .dropdown-items,\nbody:has(.search-layout) .dropdown-container,\nbody:has(.search-layout) .dropdown-items {\n  display: none !important;\n}";
  const homeCss = "#app,\n.feeds-page,\n.main-content,\n#mfContainer,\n.search-area {\n  background: transparent !important;\n}\n\n#mfContainer > :not(.search-area):not(.feeds-content):not(.wendian-home-overlay):not(.skill-overlay-motion-shell),\n.feeds-content > :not(.search-area):not(.feeds-content__feed-layer),\n.feeds-content__feed-layer > :not(.search-area) {\n  display: none !important;\n}\n\n.search-area > :not(.input-box),\n.input-box > :not(.wendian-wrapper.search-input.large) {\n  display: none !important;\n}\n.search-area .wendian-wrapper.search-input.large .ai-sug-history-divider,\n.search-area .wendian-wrapper.search-input.large .ai-dropdown-panel,\n.search-area .wendian-wrapper.search-input.large .xhs-skill-capsule-row {\n  display: none !important;\n}\n\n.search-area .wendian-wrapper.search-input .textarea-container-when-history-visible {\n  border-radius: 28px !important;\n  border-bottom: 0.5px solid var(--separator2) !important;\n}\n.channel-container,\n#channel-container,\n.feeds-container,\n.note-item,\n.feeds-loading,\n.tip-container,\n.query-note-wrapper {\n  display: none !important;\n}";
  const searchCss = "";

  const style = document.createElement("style");
  style.id = "xiaohongshu-minimal-search-style";

  const applyCss = () => {
    let css = commonCss;

    if (location.pathname === "/explore") {
      css += "\n" + homeCss;
    }

    if (location.pathname.startsWith("/search_result")) {
      css += "\n" + searchCss;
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
