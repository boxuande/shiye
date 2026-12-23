'use strict';

/**
 * 拾页 V1
 * - 不声明 host_permissions，也不注册常驻 content_scripts。
 * - 只有用户点击扩展图标后，activeTab 授权当前页，才会注入提取器。
 * - 侧边栏通过消息请求提取；service worker 只负责注入与转发。
 */

const RESTRICTED_PROTOCOLS = /^(chrome|edge|about|devtools|view-source|chrome-extension|moz-extension|file):/i;
const RESTRICTED_HOSTS = [
  'chromewebstore.google.com',
  'chrome.google.com'
];

chrome.action.onClicked.addListener((tab) => {
  if (!tab || typeof tab.id !== 'number') return;

  // 必须直接发生在点击手势中，否则 sidePanel.open 会被拒绝。
  try {
    if (chrome.sidePanel && chrome.sidePanel.open) {
      chrome.sidePanel.open({ tabId: tab.id }).catch(() => {
        // 面板已经打开时会走到这里，下面仍会通知它刷新。
      });
    }
  } catch (_) {
    // 忽略：部分 Chromium 版本对重复打开面板会同步抛错。
  }

  // 面板尚未加载时消息会失败，面板初始化时还会自行提取一次。
  chrome.runtime.sendMessage({ type: 'SHIYE_REFRESH' }).catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'SHIYE_EXTRACT_ACTIVE_TAB') return false;

  if (sender && sender.id && sender.id !== chrome.runtime.id) {
    sendResponse(failure('forbidden', '无法验证请求来源。', '请重新安装扩展后再试。'));
    return false;
  }

  extractActiveTab()
    .then(sendResponse)
    .catch((error) => {
      sendResponse(normalizeError(error));
    });

  return true;
});

async function extractActiveTab() {
  let tab;

  try {
    [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  } catch (_) {
    return failure(
      'permission',
      '无法读取当前标签页。',
      '请点击浏览器工具栏中的拾页图标重新提取。'
    );
  }

  if (!tab || typeof tab.id !== 'number') {
    return failure('no-tab', '没有找到当前标签页。', '请先打开一篇文章，再点击拾页图标。');
  }

  if (tab.url && isRestrictedUrl(tab.url)) {
    return failure(
      'restricted',
      '这个页面不允许扩展读取。',
      '浏览器设置页、扩展商店和空白页无法提取。请打开一篇普通文章。'
    );
  }

  try {
    // 注入到隔离环境；页面自身的脚本无法直接访问提取结果。
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        if (typeof window.__SHIYE_EXTRACT__ !== 'function') return null;
        return window.__SHIYE_EXTRACT__();
      }
    });

    const payload = results && results[0] ? results[0].result : null;

    if (!payload) {
      return failure(
        'empty',
        '没有收到页面内容。',
        '请刷新文章页，再点击一次拾页图标。'
      );
    }

    if (payload.ok === false) {
      return payload;
    }

    if (!payload.article || !payload.article.bodyMarkdown) {
      return failure(
        'no-content',
        '没有找到可以导出的正文。',
        '如果这是文章页，请先把正文展开，再重新提取。'
      );
    }

    return payload;
  } catch (error) {
    return normalizeError(error);
  }
}

function isRestrictedUrl(url) {
  if (!url) return false;
  if (RESTRICTED_PROTOCOLS.test(url)) return true;

  try {
    const host = new URL(url).hostname;
    return RESTRICTED_HOSTS.some((blocked) => host === blocked || host.endsWith('.' + blocked));
  } catch (_) {
    return true;
  }
}

function normalizeError(error) {
  const raw = error && error.message ? String(error.message) : String(error || '');

  if (/Cannot access|The extensions gallery cannot be scripted|Missing host permission/i.test(raw)) {
    return failure(
      'permission',
      '当前页面还没有授予读取权限。',
      '请点击浏览器工具栏中的拾页图标，从当前文章重新开始。'
    );
  }

  if (/No tab with id|Invalid tab ID|tab was closed/i.test(raw)) {
    return failure('no-tab', '标签页已经关闭或切换了。', '回到文章页，再点击一次拾页图标。');
  }

  if (/activeTab/i.test(raw)) {
    return failure(
      'permission',
      '当前页面的临时权限已失效。',
      '点击浏览器工具栏中的拾页图标，即可对当前文章重新授权。'
    );
  }

  if (/message length|Message length|too large/i.test(raw)) {
    return failure(
      'too-large',
      '这篇内容太长，无法一次性载入侧边栏。',
      '可以尝试在文章页展开后再提取，或换一篇更短的文章。'
    );
  }

  return failure(
    'injection',
    '读取页面时遇到了问题。',
    '请刷新文章页后再试；如果仍然失败，可能是当前站点改了页面结构。'
  );
}

function failure(code, message, hint) {
  return {
    ok: false,
    error: {
      code,
      message,
      hint: hint || ''
    }
  };
}
