'use strict';

const STATE = {
  article: null,
  markdown: '',
  loading: false,
  requestId: 0,
  toastTimer: 0,
  copyTimer: 0
};

const els = {};

const ERROR_COPY = {
  deferred: {
    title: '第二版见',
    message: '小红书图文笔记将在第二版支持。',
    hint: '第一版先支持公众号、知乎、掘金、CSDN、少数派、36氪和豆瓣。'
  },
  restricted: {
    title: '这个页面无法读取',
    message: '浏览器设置页、扩展商店和空白页不允许扩展读取。',
    hint: '请打开一篇普通文章，再点击工具栏中的拾页图标。'
  },
  unsupported: {
    title: '当前站点暂未收录',
    message: '第一版的提取规则只覆盖七个中文站点。',
    hint: '当前支持公众号、知乎、掘金、CSDN、少数派、36氪和豆瓣。'
  },
  permission: {
    title: '需要重新授权当前页面',
    message: '当前标签页的临时读取权限已经失效。',
    hint: '点击浏览器工具栏中的拾页图标，即可重新提取这篇页面。'
  },
  'no-content': {
    title: '没有找到完整正文',
    message: '正文可能还没有展开，或者这个页面不是文章页。',
    hint: '请在原始页面展开全文，然后点击「再试一次」。'
  },
  'no-tab': {
    title: '没有找到文章页',
    message: '当前窗口里没有可读取的标签页。',
    hint: '先打开一篇文章，再点击拾页图标。'
  },
  'too-large': {
    title: '这篇内容太长了',
    message: '正文超过侧边栏可以一次载入的大小。',
    hint: '可以尝试换一篇更短的文章，或在原文中缩小选取范围后重试。'
  },
  timeout: {
    title: '页面没有及时响应',
    message: '提取请求超时了，可能页面正在加载或已经切换。',
    hint: '刷新文章页后，再点击拾页图标重试。'
  },
  client: {
    title: '侧边栏没有准备好',
    message: '没有连接到扩展后台。',
    hint: '关闭并重新打开侧边栏，或重新加载扩展后再试。'
  },
  injection: {
    title: '读取页面时遇到了问题',
    message: '页面结构可能刚刚发生变化，或者文章还没有加载完成。',
    hint: '刷新文章页后再试；如果一直失败，可以先确认页面正文是否已经出现。'
  },
  default: {
    title: '还没有读到文章',
    message: '打开一篇支持站点的文章，再点击工具栏中的拾页图标。',
    hint: '页面内容只在点击后读取，不会在后台访问网站。'
  }
};

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

function init() {
  cacheElements();
  bindEvents();

  if (globalThis.chrome && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message) => {
      if (message && message.type === 'SHIYE_REFRESH') {
        extractCurrentPage();
      }
    });
  }

  extractCurrentPage();
}

function cacheElements() {
  els.refreshBtn = document.getElementById('refreshBtn');
  els.retryBtn = document.getElementById('retryBtn');
  els.copyBtn = document.getElementById('copyBtn');
  els.copyLabel = document.getElementById('copyLabel');
  els.downloadBtn = document.getElementById('downloadBtn');
  els.viewLoading = document.getElementById('viewLoading');
  els.viewError = document.getElementById('viewError');
  els.viewArticle = document.getElementById('viewArticle');
  els.errorTitle = document.getElementById('errorTitle');
  els.errorMessage = document.getElementById('errorMessage');
  els.errorHint = document.getElementById('errorHint');
  els.articleScroll = document.getElementById('articleScroll');
  els.siteDot = document.getElementById('siteDot');
  els.siteName = document.getElementById('siteName');
  els.qualityNote = document.getElementById('qualityNote');
  els.qualityText = document.getElementById('qualityText');
  els.articleTitle = document.getElementById('articleTitle');
  els.byline = document.getElementById('byline');
  els.engineLabel = document.getElementById('engineLabel');
  els.preview = document.getElementById('preview');
  els.toast = document.getElementById('toast');
}

function bindEvents() {
  els.refreshBtn.addEventListener('click', extractCurrentPage);
  els.retryBtn.addEventListener('click', extractCurrentPage);
  els.copyBtn.addEventListener('click', copyMarkdown);
  els.downloadBtn.addEventListener('click', downloadMarkdown);
}

async function extractCurrentPage() {
  if (STATE.loading) return;

  STATE.loading = true;
  STATE.requestId += 1;
  const requestId = STATE.requestId;

  setRefreshBusy(true);
  showView('loading');

  try {
    const response = await sendRuntimeMessage({ type: 'SHIYE_EXTRACT_ACTIVE_TAB' });

    if (requestId !== STATE.requestId) return;

    if (!response) {
      throw new Error('no-response');
    }

    if (response.ok === false) {
      showError(response.error || { code: 'default' });
      return;
    }

    if (!response.article || !response.article.bodyMarkdown) {
      showError({ code: 'no-content' });
      return;
    }

    STATE.article = response.article;
    STATE.markdown = buildMarkdown(response.article);
    renderArticle(response.article);
    showView('article');
  } catch (error) {
    if (requestId !== STATE.requestId) return;
    showError(toClientError(error));
  } finally {
    if (requestId === STATE.requestId) {
      STATE.loading = false;
      setRefreshBusy(false);
    }
  }
}

function sendRuntimeMessage(payload) {
  return new Promise((resolve, reject) => {
    if (!globalThis.chrome || !chrome.runtime || !chrome.runtime.sendMessage) {
      reject(new Error('no-runtime'));
      return;
    }

    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      reject(new Error('timeout'));
    }, 20000);

    try {
      chrome.runtime.sendMessage(payload, (response) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);

        const lastError = chrome.runtime.lastError;
        if (lastError) {
          reject(new Error(lastError.message || 'runtime-error'));
          return;
        }

        resolve(response);
      });
    } catch (error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    }
  });
}

function toClientError(error) {
  const message = error && error.message ? String(error.message) : '';

  if (message === 'timeout') return { code: 'timeout' };
  if (message === 'no-runtime' || message === 'no-response') return { code: 'client' };

  return {
    code: 'client',
    message: '没有完成提取，请再试一次。',
    hint: '如果问题持续，刷新文章页后点击拾页图标。'
  };
}

function setRefreshBusy(isBusy) {
  els.refreshBtn.disabled = isBusy;
  els.refreshBtn.classList.toggle('is-spinning', isBusy);
  els.refreshBtn.setAttribute('aria-busy', isBusy ? 'true' : 'false');
}

function showView(name) {
  els.viewLoading.hidden = name !== 'loading';
  els.viewError.hidden = name !== 'error';
  els.viewArticle.hidden = name !== 'article';
}

function showError(error) {
  const code = error && error.code ? error.code : 'default';
  const copy = ERROR_COPY[code] || ERROR_COPY.default;

  els.errorTitle.textContent = error && error.title ? error.title : copy.title;
  els.errorMessage.textContent = error && error.message ? error.message : copy.message;
  els.errorHint.textContent = error && error.hint ? error.hint : copy.hint;

  els.articleScroll.scrollTop = 0;
  els.copyBtn.classList.remove('is-success');
  els.copyLabel.textContent = '复制 Markdown';
  els.copyBtn.removeAttribute('aria-label');

  document.title = '拾页 · 网页正文转 Markdown';
  showView('error');
}

function renderArticle(article) {
  const title = article.title || '未命名文章';
  const color = /^#[0-9a-f]{3,8}$/i.test(article.siteColor || '')
    ? article.siteColor
    : '#8A7F70';

  document.documentElement.style.setProperty('--site-color', color);
  els.siteName.textContent = article.siteName || '网页文章';
  els.articleTitle.textContent = title;
  els.articleTitle.setAttribute('title', title);
  document.title = `${title} · 拾页`;

  renderByline(article);
  renderQuality(article);
  renderEngineLabel(article);

  try {
    els.preview.innerHTML = renderMarkdown(article.bodyMarkdown || '');
  } catch (_) {
    els.preview.innerHTML = '<p>正文预览没有生成，但仍然可以复制或下载 Markdown。</p>';
  }

  watchBrokenImages();
  els.articleScroll.scrollTop = 0;
  els.copyBtn.classList.remove('is-success');
  els.copyLabel.textContent = '复制 Markdown';
  els.copyBtn.removeAttribute('aria-label');
}

function renderByline(article) {
  const fragment = document.createDocumentFragment();
  let hasItem = false;

  const addSeparator = () => {
    if (!hasItem) return;
    const dot = document.createElement('span');
    dot.className = 'byline-separator';
    dot.setAttribute('aria-hidden', 'true');
    fragment.appendChild(dot);
  };

  if (article.author) {
    const monogram = document.createElement('span');
    monogram.className = 'author-monogram';
    monogram.setAttribute('aria-hidden', 'true');
    monogram.textContent = Array.from(String(article.author).trim())[0] || '页';

    const author = document.createElement('span');
    author.className = 'byline-author';
    author.textContent = article.author;
    author.title = article.author;

    fragment.appendChild(monogram);
    fragment.appendChild(author);
    hasItem = true;
  }

  if (article.published) {
    addSeparator();
    const time = document.createElement('time');
    time.textContent = article.published;
    fragment.appendChild(time);
    hasItem = true;
  }

  if (Number(article.wordCount) > 0) {
    addSeparator();
    const words = document.createElement('span');
    words.textContent = `${formatNumber(article.wordCount)} 字`;
    fragment.appendChild(words);
    hasItem = true;
  }

  if (!hasItem) {
    const fallback = document.createElement('span');
    fallback.textContent = '正文已提取，可以开始确认';
    fragment.appendChild(fallback);
  }

  els.byline.replaceChildren(fragment);
}

function renderQuality(article) {
  const note = article.qualityNote || '';
  if (article.quality !== 'check' || !note) {
    els.qualityNote.hidden = true;
    els.qualityText.textContent = '';
    return;
  }

  const shortNote = note.includes('展开')
    ? '请确认全文已展开'
    : '建议检查提取完整性';

  els.qualityText.textContent = shortNote;
  els.qualityNote.title = note;
  els.qualityNote.hidden = false;
}

function renderEngineLabel(article) {
  const parts = [];
  if (Number(article.imageCount) > 0) {
    parts.push(`${formatNumber(article.imageCount)} 张图片`);
  }
  parts.push(article.engine === 'site' ? '站点规则' : '通用识别');
  els.engineLabel.textContent = parts.join(' · ');
}

function watchBrokenImages() {
  els.preview.querySelectorAll('img').forEach((image) => {
    const replaceImage = () => {
      if (!image.isConnected) return;
      const alt = image.getAttribute('alt') || '';
      const fallback = document.createElement('span');
      fallback.className = 'image-missing';
      fallback.textContent = alt ? `图片未能加载 · ${alt}` : '图片未能加载';
      image.replaceWith(fallback);
    };

    if (image.complete && image.naturalWidth === 0) {
      replaceImage();
      return;
    }

    image.addEventListener('error', replaceImage, { once: true });
  });
}

function buildMarkdown(article) {
  const title = escapeMarkdownInline(article.title || '未命名文章');
  const meta = [];

  if (article.author) {
    meta.push(`> 作者：${escapeMarkdownInline(article.author)}`);
  }

  if (article.published) {
    meta.push(`> 发布：${escapeMarkdownInline(article.published)}`);
  }

  const sourceUrl = safeHttpUrl(article.sourceUrl);
  if (sourceUrl) {
    const siteName = escapeMarkdownInline(article.siteName || '查看原文');
    meta.push(`> 原文：[${siteName}](${formatMarkdownUrl(sourceUrl)})`);
  }

  const sections = [`# ${title}`];
  if (meta.length) {
    sections.push(meta.map((line, index) => (
      index < meta.length - 1 ? `${line}  ` : line
    )).join('\n'));
  }

  const body = String(article.bodyMarkdown || '').trim();
  if (body) sections.push(body);

  return `${sections.join('\n\n')}\n`;
}

async function copyMarkdown() {
  if (!STATE.markdown) {
    showToast('还没有可复制的正文', true);
    return;
  }

  try {
    await writeClipboard(STATE.markdown);
    setCopySuccess();
    showToast('Markdown 已复制到剪贴板');
  } catch (_) {
    showToast('复制失败，请再试一次', true);
  }
}

async function writeClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (_) {
      // 某些环境里侧边栏没有剪贴板焦点，走下面的兼容路径。
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '-9999px';
  textarea.style.width = '1px';
  textarea.style.height = '1px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    textarea.remove();
  }

  if (!copied) throw new Error('copy-failed');
}

function setCopySuccess() {
  clearTimeout(STATE.copyTimer);
  els.copyBtn.classList.add('is-success');
  els.copyLabel.textContent = '已复制';
  els.copyBtn.setAttribute('aria-label', 'Markdown 已复制');

  STATE.copyTimer = setTimeout(() => {
    els.copyBtn.classList.remove('is-success');
    els.copyLabel.textContent = '复制 Markdown';
    els.copyBtn.removeAttribute('aria-label');
  }, 1800);
}

function downloadMarkdown() {
  if (!STATE.markdown) {
    showToast('还没有可下载的正文', true);
    return;
  }

  const blob = new Blob([STATE.markdown], { type: 'text/markdown;charset=utf-8' });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');

  anchor.href = objectUrl;
  anchor.download = `${safeFilename(STATE.article && STATE.article.title)}.md`;
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
  showToast('Markdown 文件已开始下载');
}

function safeFilename(title) {
  let name = String(title || '拾页文章')
    .replace(/[\\/:*?"<>|\r\n\t]/g, '_')
    .replace(/\s+/g, ' ')
    .replace(/^\.+|\.+$/g, '')
    .trim()
    .slice(0, 80);

  if (!name) name = '拾页文章';
  if (/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(name)) name = '拾页文章';

  return name;
}

function showToast(message, isError = false) {
  clearTimeout(STATE.toastTimer);

  els.toast.textContent = message;
  els.toast.classList.toggle('is-error', Boolean(isError));
  els.toast.classList.add('is-visible');

  STATE.toastTimer = setTimeout(() => {
    els.toast.classList.remove('is-visible');
  }, 2200);
}

function formatNumber(value) {
  const number = Number(value) || 0;
  try {
    return new Intl.NumberFormat('zh-CN').format(number);
  } catch (_) {
    return String(number);
  }
}

function formatMarkdownUrl(value) {
  const url = String(value || '').trim();
  if (/[()\s<>]/.test(url)) {
    return `<${url.replace(/>/g, '%3E')}>`;
  }
  return url;
}

function escapeMarkdownInline(value) {
  return String(value == null ? '' : value)
    .replace(/\\/g, '\\\\')
    .replace(/([`*_[\]<>])/g, '\\$1')
    .replace(/\r?\n/g, ' ');
}

/* ------------------------------------------------------------------ */
/* 轻量 Markdown 预览渲染器：只输出允许的标签，不执行原文里的 HTML。 */
/* ------------------------------------------------------------------ */

function renderMarkdown(markdown) {
  const lines = String(markdown || '').replace(/\r\n?/g, '\n').split('\n');
  return renderMarkdownBlocks(lines).join('\n');
}

function renderMarkdownBlocks(lines) {
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    const fence = line.match(/^\s{0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      const markerChar = fence[1][0];
      const markerLength = fence[1].length;
      const language = String(fence[2] || '').trim().split(/\s+/)[0] || '';
      const code = [];

      i += 1;
      while (i < lines.length) {
        if (isClosingFence(lines[i], markerChar, markerLength)) {
          i += 1;
          break;
        }
        code.push(lines[i]);
        i += 1;
      }

      const languageClass = language
        ? ` class="language-${escapeHtml(language.replace(/[^\w+#.-]/g, ''))}"`
        : '';
      html.push(`<pre><code${languageClass}>${escapeHtml(code.join('\n'))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      html.push('<hr>');
      i += 1;
      continue;
    }

    if (/^\s{0,3}>/.test(line)) {
      const quote = [];
      while (i < lines.length) {
        if (/^\s{0,3}>/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s{0,3}>\s?/, ''));
          i += 1;
          continue;
        }

        if (!lines[i].trim() && i + 1 < lines.length && /^\s{0,3}>/.test(lines[i + 1])) {
          quote.push('');
          i += 1;
          continue;
        }

        break;
      }

      html.push(`<blockquote>${renderMarkdownBlocks(quote).join('')}</blockquote>`);
      continue;
    }

    const listMatch = matchListLine(line);
    if (listMatch) {
      const parsed = parseMarkdownList(lines, i, listMatch.indent, listMatch.ordered);
      html.push(parsed.html);
      i = parsed.i;
      continue;
    }

    if (isTableStart(lines, i)) {
      const parsed = parseMarkdownTable(lines, i);
      html.push(parsed.html);
      i = parsed.i;
      continue;
    }

    const paragraph = [];
    while (i < lines.length) {
      const current = lines[i];
      if (!current.trim()) break;
      if (isMarkdownBlockStart(current)) break;
      if (isTableStart(lines, i)) break;
      paragraph.push(current);
      i += 1;
    }

    if (!paragraph.length) {
      paragraph.push(line);
      i += 1;
    }

    html.push(`<p>${renderInline(paragraph.join('\n'))}</p>`);
  }

  return html;
}

function isClosingFence(line, markerChar, markerLength) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return trimmed.length >= markerLength
    && trimmed.split('').every((char) => char === markerChar);
}

function isMarkdownBlockStart(line) {
  return /^(?:#{1,6}\s|`{3,}|~{3,}|>\s?|-{3,}\s*$|\*{3,}\s*$|_{3,}\s*$)/.test(line)
    || Boolean(matchListLine(line));
}

function matchListLine(line) {
  const match = line.match(/^(\s*)([-+*]|\d{1,9}\.)\s+(.*)$/);
  if (!match) return null;

  return {
    indent: countIndent(match[1]),
    ordered: /^\d/.test(match[2]),
    start: parseInt(match[2], 10) || 1,
    text: match[3]
  };
}

function countIndent(value) {
  return Array.from(String(value || '')).reduce((total, char) => {
    return total + (char === '\t' ? 4 : 1);
  }, 0);
}

function nextNonBlank(lines, start) {
  let index = start;
  while (index < lines.length && !lines[index].trim()) index += 1;
  return index;
}

function parseMarkdownList(lines, start, baseIndent, ordered) {
  const tag = ordered ? 'ol' : 'ul';
  const first = matchListLine(lines[start]);
  const startNumber = first ? first.start : 1;
  let html = `<${tag}${ordered && startNumber !== 1 ? ` start="${startNumber}"` : ''}>`;
  let i = start;

  while (i < lines.length) {
    if (!lines[i].trim()) {
      const nextIndex = nextNonBlank(lines, i);
      const nextItem = nextIndex < lines.length ? matchListLine(lines[nextIndex]) : null;

      if (nextItem && nextItem.indent === baseIndent && nextItem.ordered === ordered) {
        i = nextIndex;
        continue;
      }
      break;
    }

    const item = matchListLine(lines[i]);
    if (!item) break;
    if (item.indent < baseIndent) break;
    if (item.indent > baseIndent) break;
    if (item.ordered !== ordered) break;

    let content = item.text;
    let nestedHtml = '';
    i += 1;

    while (i < lines.length) {
      const next = lines[i];

      if (!next.trim()) {
        const nextIndex = nextNonBlank(lines, i);
        if (nextIndex >= lines.length) {
          i = nextIndex;
          break;
        }

        const nextItem = matchListLine(lines[nextIndex]);
        if (nextItem && nextItem.indent > baseIndent) {
          const parsed = parseMarkdownList(
            lines,
            nextIndex,
            nextItem.indent,
            nextItem.ordered
          );
          nestedHtml += parsed.html;
          i = parsed.i;
          continue;
        }

        if (nextItem && nextItem.indent === baseIndent && nextItem.ordered === ordered) {
          i = nextIndex;
          break;
        }

        if (countIndent(lines[nextIndex]) > baseIndent) {
          content += `\n${lines[nextIndex].trim()}`;
          i = nextIndex + 1;
          continue;
        }

        i = nextIndex;
        break;
      }

      const nextItem = matchListLine(next);
      if (nextItem) {
        if (nextItem.indent > baseIndent) {
          const parsed = parseMarkdownList(
            lines,
            i,
            nextItem.indent,
            nextItem.ordered
          );
          nestedHtml += parsed.html;
          i = parsed.i;
          continue;
        }
        break;
      }

      if (countIndent(next) > baseIndent) {
        content += `\n${next.trim()}`;
        i += 1;
        continue;
      }

      break;
    }

    html += `<li>${renderListItem(content)}${nestedHtml}</li>`;
  }

  html += `</${tag}>`;
  return { html, i };
}

function renderListItem(content) {
  const task = String(content).match(/^\[([ xX])\]\s+([\s\S]*)$/);
  if (!task) return renderInline(content);

  const checked = task[1].toLowerCase() === 'x';
  return `<span class="task"><input type="checkbox" disabled${checked ? ' checked' : ''}> <span>${renderInline(task[2])}</span></span>`;
}

function isTableStart(lines, index) {
  if (index + 1 >= lines.length) return false;

  const header = lines[index] || '';
  const separator = lines[index + 1] || '';

  if (!header.includes('|') || !separator.includes('|')) return false;
  return /^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(separator);
}

function parseMarkdownTable(lines, start) {
  const rows = [];
  let i = start;

  while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
    rows.push(lines[i]);
    i += 1;
  }

  if (rows.length < 2) {
    return { html: `<p>${renderInline(rows.join('\n'))}</p>`, i };
  }

  const header = splitTableRow(rows[0]);
  const body = rows.slice(2).map(splitTableRow);
  const columnCount = Math.max(
    header.length,
    ...body.map((row) => row.length)
  );

  const pad = (row) => {
    const copy = row.slice();
    while (copy.length < columnCount) copy.push('');
    return copy;
  };

  const headerCells = pad(header)
    .map((cell) => `<th>${renderInline(cell)}</th>`)
    .join('');
  const bodyRows = body
    .map((row) => `<tr>${pad(row).map((cell) => `<td>${renderInline(cell)}</td>`).join('')}</tr>`)
    .join('');

  return {
    html: `<div class="table-wrap"><table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table></div>`,
    i
  };
}

function splitTableRow(line) {
  let value = String(line || '').trim();

  if (value.startsWith('|')) value = value.slice(1);
  if (value.endsWith('|') && !value.endsWith('\\|')) value = value.slice(0, -1);

  const cells = [];
  let current = '';

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];

    if (char === '\\' && value[index + 1] === '|') {
      current += '\\|';
      index += 1;
      continue;
    }

    if (char === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function renderInline(raw, allowEmbedded = true) {
  const tokens = [];
  let text = String(raw == null ? '' : raw);

  const hold = (html) => {
    const index = tokens.push(html) - 1;
    return `\u0000${index}\u0000`;
  };

  // 保护 Markdown 反斜杠转义，避免它们被当成强调语法。
  text = text.replace(/\\([\\`*_{}\[\]()#+\-.!|<>])/g, (_, char) => {
    return hold(escapeHtml(char));
  });

  // 行内代码先占位，里面的星号和链接不能被当作语法。
  text = text.replace(/(`+)([\s\S]*?)\1/g, (_, _ticks, code) => {
    return hold(`<code>${escapeHtml(String(code).replace(/\n/g, ' '))}</code>`);
  });

  if (allowEmbedded) {
    text = text.replace(
      /!\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^)\s]+))\s*\)/g,
      (_, alt, angleUrl, plainUrl) => {
        const url = safeHttpUrl(angleUrl || plainUrl);
        if (!url) return escapeHtml(decodeEntities(alt));

        const altText = escapeAttr(decodeEntities(alt));
        return hold(
          `<img src="${escapeAttr(url)}" alt="${altText}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
        );
      }
    );

    text = text.replace(
      /\[([^\]]*)\]\(\s*(?:<([^>]+)>|([^)\s]+))\s*\)/g,
      (_, label, angleUrl, plainUrl) => {
        const url = safeHttpUrl(angleUrl || plainUrl);
        if (!url) return label ? renderInline(label, false) : '';

        const labelHtml = label ? renderInline(label, false) : escapeHtml(url);
        return hold(
          `<a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">${labelHtml}</a>`
        );
      }
    );
  }

  text = decodeEntities(text);
  text = escapeHtml(text);

  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  text = text.replace(/ {2,}\n/g, '<br>');
  text = text.replace(/\n/g, '<br>');

  return text.replace(/\u0000(\d+)\u0000/g, (_, index) => tokens[Number(index)] || '');
}

function safeHttpUrl(raw) {
  if (!raw) return '';

  const value = decodeEntities(String(raw).trim().replace(/^<|>$/g, ''));
  if (!value) return '';

  try {
    const url = new URL(value, location.href);
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.href;
    }
  } catch (_) {
    return '';
  }

  return '';
}

function decodeEntities(value) {
  return String(value == null ? '' : value).replace(
    /&(?:amp|lt|gt|quot|apos|nbsp|#39|#x27|#x2f|#\d+|#x[0-9a-f]+);/gi,
    (entity) => {
      const lower = entity.toLowerCase();

      if (lower === '&amp;') return '&';
      if (lower === '&lt;') return '<';
      if (lower === '&gt;') return '>';
      if (lower === '&quot;') return '"';
      if (lower === '&apos;' || lower === '&#39;' || lower === '&#x27;') return "'";
      if (lower === '&nbsp;') return ' ';
      if (lower === '&#x2f;') return '/';

      const numeric = lower.startsWith('&#x')
        ? parseInt(lower.slice(3, -1), 16)
        : parseInt(lower.slice(2, -1), 10);

      if (Number.isFinite(numeric)) {
        try {
          return String.fromCodePoint(numeric);
        } catch (_) {
          return entity;
        }
      }

      return entity;
    }
  );
}

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (char) => {
    return HTML_ESCAPE_MAP[char] || char;
  });
}

function escapeAttr(value) {
  return escapeHtml(value);
}
