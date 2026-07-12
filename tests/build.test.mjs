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
  assert.match(content, /@-moz-document regexp\("\^https:\/\/www\\\\\.xiaohongshu\\\\\.com\/explore/);
  assert.match(content, /@-moz-document regexp\("\^https:\/\/www\\\\\.xiaohongshu\\\\\.com\/search_result/);
});

test("Stylus homepage CSS only hides recommendation content under the search area", () => {
  const content = readFileSync(stylusDist, "utf8");
  const feedOnlyRule = content.match(/#mfContainer > :not\(\.search-area\)\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const hiddenHomeBlocksRule = content.match(/\.channel-container,[\s\S]*?\.query-note-wrapper\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";

  assert.match(feedOnlyRule, /display: none !important;/);
  assert.match(hiddenHomeBlocksRule, /\.feeds-container/);
  assert.match(hiddenHomeBlocksRule, /\.note-item/);
  assert.match(hiddenHomeBlocksRule, /display: none !important;/);
  assert.doesNotMatch(content, /#search-input-in-feeds\s*\{/);
});

test("Search result CSS hides AI and recommendation helper blocks", () => {
  const stylusContent = readFileSync(stylusDist, "utf8");
  const greasyForkContent = readFileSync(greasyForkDist, "utf8");
  const hiddenAiRule = stylusContent.match(/\.search-layout__top,[\s\S]*?\.filter\.ai-chat-filter\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";
  const searchInputRule = stylusContent.match(/#search-input\s*\{[\s\S]*?\n  \}/)?.[0] ?? "";

  assert.match(hiddenAiRule, /\.search-layout__middle/);
  assert.match(hiddenAiRule, /\.query-note-wrapper/);
  assert.match(hiddenAiRule, /display: none !important;/);
  assert.equal(searchInputRule, "");
  assert.match(greasyForkContent, /location\.pathname\.startsWith\("\/search_result"\)/);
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
  assert.match(content, /@match\s+https:\/\/www\.xiaohongshu\.com\/explore\*/);
  assert.match(content, /@match\s+https:\/\/www\.xiaohongshu\.com\/search_result\*/);
  assert.match(content, /@match\s+https:\/\/www\.xiaohongshu\.com\/search_result_ai\*/);
  assert.match(content, /@license\s+MIT/);
});
