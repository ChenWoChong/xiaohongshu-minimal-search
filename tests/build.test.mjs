import assert from "node:assert/strict";
import test from "node:test";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const rootDir = path.resolve(import.meta.dirname, "..");
const stylusDist = path.join(rootDir, "dist", "stylus", "xiaohongshu-minimal-search.user.css");
const greasyForkDist = path.join(rootDir, "dist", "greasyfork", "xiaohongshu-minimal-search.user.js");

test("Stylus distribution file exists with UserStyle metadata", () => {
  assert.equal(existsSync(stylusDist), true, "expected Stylus dist file to exist");

  const content = readFileSync(stylusDist, "utf8");
  assert.match(content, /==UserStyle==/);
  assert.match(content, /@name\s+小红书极简搜索/);
  assert.match(content, /@version\s+1\.0\.20/);
  assert.match(content, /@-moz-document regexp\("\^https:\/\/www\\\\\.xiaohongshu\\\\\.com\(\?:\/\.\*\)\?\$"\) \{/);
  assert.match(content, /@-moz-document regexp\("\^https:\/\/www\\\\\.xiaohongshu\\\\\.com\/explore/);
  assert.match(content, /@-moz-document regexp\("\^https:\/\/www\\\\\.xiaohongshu\\\\\.com\/search_result/);
});

test("Common CSS keeps sidebar and search helper blocks hidden across routes", () => {
  const content = readFileSync(stylusDist, "utf8");
  const hiddenSidebarRule = content.match(/\.channel-list-content li:has\(> a\[href\*="\/worldcup26"\]\),[\s\S]*?\.bottom-menu-component:empty\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const compactSidebarRule = content.match(/\.channel-list-content\s*\{[\s\S]*?\n  \}[\s\S]*?\.bottom-menu-component\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const searchPlaceholderRule = content.match(/\.search-area \[placeholder\]::placeholder,[\s\S]*?#search-input:placeholder-shown\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const searchDropdownRule = content.match(/\.ai-sug-history-container,[\s\S]*?body:has\(\.search-layout\) \.dropdown-items\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";

  assert.match(hiddenSidebarRule, /worldcup26/);
  assert.match(hiddenSidebarRule, /red_video/);
  assert.match(hiddenSidebarRule, /\.channel-list-content li:has\(> a\[href\^="\/livelist"\]\)/);
  assert.match(hiddenSidebarRule, /\.channel-list-content li:has\(> \.popover-container > a\[href\^="\/livelist"\]\)/);
  assert.match(hiddenSidebarRule, /\.bottom-channel\.bottom-menu-component/);
  assert.match(hiddenSidebarRule, /\.bottom-menu-component:empty/);
  assert.match(compactSidebarRule, /justify-content: flex-start !important;/);
  assert.match(compactSidebarRule, /margin-top: 0 !important;/);
  assert.match(searchPlaceholderRule, /\[placeholder\]::placeholder/);
  assert.match(searchPlaceholderRule, /\.search-area-in-header \[placeholder\]::placeholder/);
  assert.match(searchPlaceholderRule, /\.wendian-wrapper\.search-input \[placeholder\]::placeholder/);
  assert.match(searchPlaceholderRule, /\[data-placeholder\]:empty::before/);
  assert.match(searchPlaceholderRule, /color: transparent !important;/);
  assert.match(searchPlaceholderRule, /#search-input:placeholder-shown/);
  assert.match(searchPlaceholderRule, /-webkit-text-fill-color: transparent !important;/);
  assert.doesNotMatch(searchPlaceholderRule, /caret-color:\s*rgba\(255, 255, 255/);
  assert.match(searchDropdownRule, /\.ai-sug-history-container/);
  assert.match(searchDropdownRule, /\.ai-dropdown-panel/);
  assert.match(searchDropdownRule, /\.xhs-ai-chat-recommend/);
  assert.match(searchDropdownRule, /\.sug-container-wrapper/);
  assert.match(searchDropdownRule, /\.sug-container/);
  assert.match(searchDropdownRule, /\.sug-box/);
  assert.match(searchDropdownRule, /body:has\(\.search-layout\) \.dropdown-container/);
  assert.match(searchDropdownRule, /display: none !important;/);
});

test("Stylus homepage CSS preserves a search area nested in the feeds content shell", () => {
  const stylusContent = readFileSync(stylusDist, "utf8");
  const feedOnlyRule = stylusContent.match(/#mfContainer > :not\(\.search-area\):not\(\.feeds-content\):not\(\.wendian-home-overlay\):not\(\.skill-overlay-motion-shell\),[\s\S]*?\.feeds-content__feed-layer > :not\(\.search-area\)\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const searchBoxOnlyRule = stylusContent.match(/\.search-area > :not\(\.input-box\),[\s\S]*?\.input-box > :not\(\.wendian-wrapper\.search-input\.large\)\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const focusedHomeSearchRule = stylusContent.match(/\.search-area \.wendian-wrapper\.search-input\.large \.ai-sug-history-divider,[\s\S]*?\.textarea-container-when-history-visible\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const hiddenHomeBlocksRule = stylusContent.match(/\.channel-container,[\s\S]*?\.query-note-wrapper\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";

  assert.match(feedOnlyRule, /display: none !important;/);
  assert.match(feedOnlyRule, /:not\(\.feeds-content\)/);
  assert.match(feedOnlyRule, /:not\(\.wendian-home-overlay\)/);
  assert.match(feedOnlyRule, /:not\(\.skill-overlay-motion-shell\)/);
  assert.match(feedOnlyRule, /\.feeds-content > :not\(\.search-area\):not\(\.feeds-content__feed-layer\)/);
  assert.match(feedOnlyRule, /\.feeds-content__feed-layer > :not\(\.search-area\)/);
  assert.match(searchBoxOnlyRule, /\.search-area > :not\(\.input-box\)/);
  assert.match(searchBoxOnlyRule, /\.input-box > :not\(\.wendian-wrapper\.search-input\.large\)/);
  assert.match(searchBoxOnlyRule, /display: none !important;/);
  assert.match(focusedHomeSearchRule, /\.ai-dropdown-panel/);
  assert.match(focusedHomeSearchRule, /\.xhs-skill-capsule-row/);
  assert.match(focusedHomeSearchRule, /\.textarea-container-when-history-visible/);
  assert.match(focusedHomeSearchRule, /\.search-area \.wendian-wrapper\.search-input \.textarea-container-when-history-visible/);
  assert.match(focusedHomeSearchRule, /border-radius: 28px !important;/);
  assert.match(focusedHomeSearchRule, /border-bottom: 0\.5px solid var\(--separator2\) !important;/);
  assert.match(hiddenHomeBlocksRule, /\.feeds-container/);
  assert.match(hiddenHomeBlocksRule, /\.note-item/);
  assert.match(hiddenHomeBlocksRule, /display: none !important;/);
});

test("Search result CSS keeps result-side controls visible while route injection still works", () => {
  const stylusContent = readFileSync(stylusDist, "utf8");
  const greasyForkContent = readFileSync(greasyForkDist, "utf8");
  const hiddenAiRule = stylusContent.match(/\.search-layout__top,[\s\S]*?\.filter\.ai-chat-filter\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const searchInputRule = stylusContent.match(/#search-input\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";

  assert.equal(hiddenAiRule, "");
  assert.equal(searchInputRule, "");
  assert.match(greasyForkContent, /location\.pathname === "\/explore"/);
  assert.match(greasyForkContent, /location\.pathname\.startsWith\("\/search_result"\)/);
  assert.match(greasyForkContent, /const applyCss = \(\) => \{/);
  assert.match(greasyForkContent, /window\.addEventListener\("popstate", refresh\)/);
  assert.match(greasyForkContent, /\["pushState", "replaceState"\]/);
  assert.match(greasyForkContent, /history\[method\] = function/);
  assert.match(greasyForkContent, /if \(style\.textContent !== css\)/);
});

test("Distribution CSS stays free of local extension-specific overlays", () => {
  const stylusContent = readFileSync(stylusDist, "utf8");
  const greasyForkContent = readFileSync(greasyForkDist, "utf8");
  const forbiddenPatterns = [
    /doubao-ai-translate-image-assistant/,
    /#doubao-ai-assistant/,
    /#youmind-content-root/,
    /plasmo-csui/,
    /doubao-ai-vocabruary-popup-card/,
    /knowledegepie-extension/,
    /#csui-app/,
    /tongyi-web-extension/,
    /\.browser-tip/,
    /\.extension-tips-v2/
  ];

  for (const pattern of forbiddenPatterns) {
    assert.doesNotMatch(stylusContent, pattern);
    assert.doesNotMatch(greasyForkContent, pattern);
  }
});

test("Greasy Fork distribution file exists with UserScript metadata", () => {
  assert.equal(existsSync(greasyForkDist), true, "expected Greasy Fork dist file to exist");

  const content = readFileSync(greasyForkDist, "utf8");
  assert.match(content, /==UserScript==/);
  assert.match(content, /@name\s+小红书极简搜索 \/ Xiaohongshu Minimal Search/);
  assert.match(content, /@version\s+1\.0\.20/);
  assert.match(content, /@match\s+https:\/\/www\.xiaohongshu\.com\/\*/);
  assert.match(content, /@license\s+MIT/);
});

test("Greasy Fork keeps a favorites entry above the profile menu", () => {
  const content = readFileSync(greasyForkDist, "utf8");

  assert.match(content, /data-xiaohongshu-minimal-favorites/);
  assert.match(content, /tab=fav&subTab=note/);
  assert.match(content, /\.channel-list-content/);
  assert.match(content, /profileItem\.before\(item\)/);
  assert.match(content, /new MutationObserver/);
  assert.match(content, /scheduleFavoritesButton/);
  assert.match(content, /addEventListener\("DOMContentLoaded"/);
  assert.match(content, /existingLabel\?\.textContent\.trim\(\) === "收藏"/);
});
