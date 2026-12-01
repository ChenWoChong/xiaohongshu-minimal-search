// ==UserScript==
// @name         小红书极简搜索 / Xiaohongshu Minimal Search
// @namespace    https://github.com/wochong/xiaohongshu-minimal-search
// @version      1.0.18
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
