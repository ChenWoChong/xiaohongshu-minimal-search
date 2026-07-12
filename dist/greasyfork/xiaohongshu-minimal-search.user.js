// ==UserScript==
// @name         小红书极简搜索 / Xiaohongshu Minimal Search
// @namespace    https://github.com/wochong/xiaohongshu-minimal-search
// @version      1.0.2
// @description  精简小红书首页推荐与搜索页 AI 区块，只保留搜索框和搜索结果。
// @author       wochong
// @license      MIT
// @match        https://www.xiaohongshu.com/explore*
// @match        https://www.xiaohongshu.com/search_result*
// @match        https://www.xiaohongshu.com/search_result_ai*
// @run-at       document-start
// ==/UserScript==

(() => {
  const homeCss = "#app,\n.feeds-page,\n.main-content,\n#mfContainer,\n.search-area {\n  background: transparent !important;\n}\n\n#mfContainer > :not(.search-area) {\n  display: none !important;\n}\n\n.channel-container,\n#channel-container,\n.feeds-container,\n.note-item,\n.feeds-loading,\n.tip-container,\n.query-note-wrapper {\n  display: none !important;\n}";
  const searchCss = ".search-layout__top,\n.search-layout__middle,\n.ai-chat-section,\n.resizable-divider,\n.query-note-wrapper,\n.filter.ai-chat-filter {\n  display: none !important;\n}";

  const css = location.pathname.startsWith("/search_result") ? searchCss : homeCss;
  const style = document.createElement("style");
  style.id = "xiaohongshu-minimal-search-style";
  style.textContent = css;

  const attachStyle = () => {
    const parent = document.head || document.documentElement;
    if (!parent || document.getElementById(style.id)) {
      return;
    }
    parent.appendChild(style);
  };

  if (document.head || document.documentElement) {
    attachStyle();
    return;
  }

  const observer = new MutationObserver(() => {
    if (!document.head && !document.documentElement) {
      return;
    }
    attachStyle();
    observer.disconnect();
  });

  observer.observe(document, { childList: true, subtree: true });
})();
