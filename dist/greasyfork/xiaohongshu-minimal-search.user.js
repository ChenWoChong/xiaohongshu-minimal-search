// ==UserScript==
// @name         小红书极简搜索 / Xiaohongshu Minimal Search
// @namespace    https://github.com/wochong/xiaohongshu-minimal-search
// @version      1.0.4
// @description  精简小红书首页推荐与搜索页 AI 区块，只保留搜索框和搜索结果。
// @author       wochong
// @license      MIT
// @match        https://www.xiaohongshu.com/explore*
// @match        https://www.xiaohongshu.com/search_result*
// @match        https://www.xiaohongshu.com/search_result_ai*
// @run-at       document-start
// ==/UserScript==

(() => {
  const homeCss = "#app,\n.feeds-page,\n.main-content,\n#mfContainer,\n.search-area {\n  background: transparent !important;\n}\n\n#mfContainer > :not(.search-area) {\n  display: none !important;\n}\n\n.search-area > :not(.input-box),\n.input-box > :not(.wendian-wrapper.search-input.large) {\n  display: none !important;\n}\n\n.ai-sug-history-container,\n.ai-sug-container,\n.history-section,\n.history-header,\n.history-list,\n.suggestion-section,\n.suggestion-list,\n.suggestion-item {\n  display: none !important;\n}\n\n.channel-container,\n#channel-container,\n.feeds-container,\n.note-item,\n.feeds-loading,\n.tip-container,\n.query-note-wrapper {\n  display: none !important;\n}\n\n.channel-list-content li:has(> a[href*=\"/worldcup26\"]),\n.channel-list-content li:has(> a[href=\"/red_video\"]),\n.channel-list-content a[href^=\"/livelist\"],\n.channel-list-content .popover-container:has(> a[href^=\"/livelist\"]) {\n  display: none !important;\n}\n\n.channel-list-content {\n  justify-content: flex-start !important;\n  gap: 0 !important;\n}\n\n.bottom-channel,\n.bottom-menu-component {\n  margin-top: 0 !important;\n}";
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
