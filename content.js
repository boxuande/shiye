(() => {
  'use strict';

  if (typeof window.__SHIYE_EXTRACT__ === 'function') return;

  const EXTRACTOR_VERSION = 1;

  /**
   * 站点规则表 —— 核心资产
   * hosts: 命中域名（包含子域名）
   * content: 正文候选选择器，按优先级排列
   * remove: 正文区域中需要剔除的节点
   * imageAttrs: 图片真实地址属性，按优先级排列
   *
   * title / author / published 是各站的元数据补充选择器。
   */
  const SITE_RULES = [
    {
      id: 'wechat',
      name: '微信公众号',
      hosts: ['mp.weixin.qq.com'],
      color: '#2AAE67',
      content: ['#js_content'],
      remove: [
        '.js_ad_link',
        '.rich_media_tool',
        '.rich_media_area_extra',
        '.rich_media_meta_list',
        '.qr_code_pc',
        '.reward_area',
        '.reward_qrcode',
        '.js_pc_qr_code',
        '.js_share_content',
        '.js_underline_content',
        '.js_sponsor_ad_area',
        '.js_article_ad',
        '.mpda_bottom_container',
        '.js_bottom_ad',
        '.js_mp_ad_area',
        '.weui-ad',
        '.js_uneditable',
        '.js_img_loading',
        '.js_loading',
        '.js_audio_area',
        '.js_video_area',
        '.js_expand',
        '.js_more',
        '.js_full_text',
        '.js_read_more',
        'mp-common-profile',
        'mp-common-videosnap',
        'mp-common-mpaudio',
        'mp-common-miniprogram',
        'mp-common-product'
      ],
      imageAttrs: ['data-src', 'src'],
      title: ['#activity-name'],
      author: ['#js_author_name', '#js_name', '.rich_media_meta_nickname'],
      published: ['#publish_time']
    },
    {
      id: 'zhihu',
      name: '知乎',
      hosts: ['zhihu.com'],
      color: '#1772F6',
      content: ['.Post-RichText', '.RichText.ztext', '.Post-RichTextContainer', '.RichText'],
      remove: [
        '.ContentItem-actions',
        '.ContentItem-meta',
        '.Post-Sub',
        '.Post-Author',
        '.Post-topics',
        '.Post-Recommendation',
        '.Reward',
        '.Reward-Button',
        '.RichContent-actions',
        '.Comments',
        '.CommentList',
        '.Recommendations',
        '.Advert',
        '.Advertisement',
        '.KfeCollection-ArticleBottom',
        '.KfeCollection-AnswerBottom',
        '.RichText-copy',
        '.RichText-video',
        '.VideoCard',
        '.Modal',
        '.Notification',
        '.PostIndex-Header',
        '.QuestionHeader',
        '.QuestionHeader-footer',
        '.Post-Sub',
        '.ContentItem-time'
      ],
      imageAttrs: ['data-original', 'data-actualsrc', 'src'],
      title: ['.Post-Title', 'h1.QuestionHeader-title', '.QuestionHeader-title', 'h1'],
      author: [
        '.AuthorInfo-name .UserLink-link',
        '.AuthorInfo-name',
        '.AuthorInfo-content .UserLink-link',
        '.UserLink-link'
      ],
      published: ['.ContentItem-time', '.Post-Time', 'time[datetime]']
    },
    {
      id: 'juejin',
      name: '掘金',
      hosts: ['juejin.cn'],
      color: '#1E80FF',
      content: ['.article-viewer.markdown-body', '.markdown-body', '.article-content'],
      remove: [
        '.article-end',
        '.article-catalog',
        '.catalog-block',
        '.article-suspended-panel',
        '.follow',
        '.article-footer',
        '.post-actions',
        '.comment-box',
        '.comments',
        '.recommend-box',
        '.extension',
        '.ad',
        '.advert',
        '.copy-code',
        '.hljs-button',
        '.anchor',
        '.toc',
        '.sidebar',
        '.article-sidebar',
        '.author-block',
        '.article-bar',
        '.article-header',
        '.article-title',
        '.author-info-block',
        '.meta-box',
        '.article-item',
        '.related',
        '.code-block-extension',
        '.code-block-extension-header'
      ],
      imageAttrs: ['data-src', 'data-original', 'src'],
      title: ['.article-title', 'h1'],
      author: ['.author-name .name', '.author-name', '.username .name', '.author-info-block .name'],
      published: ['.meta-box time', '.meta-box .time', 'time[datetime]']
    },
    {
      id: 'csdn',
      name: 'CSDN',
      hosts: ['csdn.net'],
      color: '#FC5531',
      content: ['#content_views', '.blog-content-box', '.article-content'],
      remove: [
        '.hide-article-box',
        '.recommend-box',
        '.recommend-nps-box',
        '.template-box',
        '.csdn-side-toolbar',
        '.article-footer',
        '.article-info-box',
        '.blog-footer',
        '.more-toolbox',
        '.comment-box',
        '.article-copyright',
        '.passport-login-container',
        '.btn-readmore',
        '.readmore-btn',
        '.hljs-button',
        '.copy-code',
        '.pre-numbering',
        '.code-toolbar',
        '.article-header-box',
        '.article-bar-top',
        '.article-title-box',
        '.article-tag-box',
        '.tag-box',
        '.toolbox',
        '#treeSkill',
        '.insert-baidu-box',
        '.blog-extension-box',
        '.sort-box',
        '.recommend-item-box',
        '.recommend-list-box'
      ],
      imageAttrs: ['data-src', 'data-original', 'src'],
      title: ['h1.title-article', '#articleContentId', '.article-title-box h1', 'h1'],
      author: [
        '.simple-author-profile',
        'a.follow-nickName',
        '.profile-intro-name-boxTop .name',
        '.profile-intro-name-boxTop a',
        '.user-profile-head-name a',
        '.profile-intro-name'
      ],
      published: [
        '.blog-postTime',
        '.simple-meta-entry.blog-postTime',
        '.blog-timer',
        '.article-info-box .time',
        'time[datetime]'
      ]
    },
    {
      id: 'sspai',
      name: '少数派',
      hosts: ['sspai.com'],
      color: '#D1493B',
      content: ['.article-body', '.article__main__content', '.wangEditor-txt'],
      remove: [
        '.comment__footer__wrapper',
        '.emoji__reaction__list',
        '.btns__wrapper',
        '.article__bar',
        '.article__footer',
        '.article__directory',
        '.article__share',
        '.article__charge',
        '.article__authors',
        '.post__comments',
        '.article__header',
        '.article-header-author',
        '.ss__portrait',
        '.author-type',
        '.el-popover',
        '.article__share__popover',
        '.recommend',
        '.related',
        '.ad',
        '.advert',
        '.article__bar__wrapper',
        '.comp__ArticleStickyBar',
        '.article__charge__card',
        '.article__footer__copyright',
        '.article__footer__editor',
        '.article__footer__tags',
        '.article__section__wrapper > .article__header',
        '.post__body__extend__item > .comment__footer__wrapper'
      ],
      imageAttrs: ['data-original', 'src'],
      title: ['#article-title', '.article__header__title', 'h1'],
      author: [
        '.ss__user__nickname',
        '.article__header__author .ss__user__nickname',
        '.article__header__author .nickname',
        '.article__header__author',
        '.article-header-author .nickname'
      ],
      published: ['.article__header__date', '.article__header__meta', 'time[datetime]']
    },
    {
      id: '36kr',
      name: '36氪',
      hosts: ['36kr.com'],
      color: '#3155D9',
      content: [
        '.articleDetailContent',
        '.article-content',
        '.common-text',
        '#J_articleContent',
        '.article-body',
        '.kr-newsflash-detail .newsflash-item'
      ],
      remove: [
        '.article-footer',
        '.article-related',
        '.related',
        '.recommend',
        '.ad',
        '.advert',
        '.comments',
        '.comment',
        '.share',
        '.article-tags',
        '.article-tag',
        '.author-info',
        '.statement',
        '.article-copyright',
        '.open-app',
        '.download',
        '.qr-code',
        '.article-share',
        '.article-actions',
        '.articleDetailContent .article-footer',
        '.articleDetailContent .article-header',
        '.articleDetailContent .article-title',
        '.articleDetailContent .author',
        '.articleDetailContent .time',
        '.related-article',
        '.recommend-article',
        '.newsflash-item .item-title',
        '.newsflash-item .item-other',
        '.newsflash-item .article-link-icon',
        '.newsflash-item .share-code',
        '.newsflash-detail-next',
        '.kr-newsflash-detaile-date',
        '.kr-newsflash-detail .item-other'
      ],
      imageAttrs: ['data-src', 'data-original', 'src'],
      title: ['h1.article-title', '.article-title', '.articleDetailTitle', '.newsflash-item .item-title', 'h1'],
      author: ['.author-name', '.article-author', '.articleDetailContent .author', '.author'],
      published: [
        '.item-time',
        '.article-title-icon .item-time',
        '.article-time',
        '.newsflash-item .item-other .time',
        '.articleDetailContent time',
        '.time',
        'time[datetime]'
      ]
    },
    {
      id: 'douban',
      name: '豆瓣',
      hosts: ['douban.com'],
      color: '#2E963D',
      content: [
        '#link-report .note-content',
        '.note-content',
        '#link-report .review-content',
        '.review-content',
        '#link-report',
        '.article'
      ],
      remove: [
        '.note-actions',
        '.note-footer',
        '.review-share',
        '.copyright',
        '.ad',
        '.advert',
        '.comment',
        '.comments',
        '.rating',
        '.subject',
        '.note-meta',
        '.review-meta',
        '.note-header',
        '.review-header',
        '.aside',
        '.side',
        '.recommend',
        '.related',
        '.note-navigation',
        '.note-status',
        '.note-opt',
        '.note-edit',
        '.review-panel',
        '.review-toolbar',
        '.review-report',
        '.review-helpfulness',
        '.review-author',
        '.review-title',
        '.note-author',
        '.note-title'
      ],
      imageAttrs: ['data-original', 'data-src', 'src'],
      title: ['h1 .title', '.note-title', '.review-title', '#db-article-title', 'h1'],
      author: ['#note-author', '.note-author', '.review-author', '.author a', '.author'],
      published: ['.pubtime', '.create-time', '.review-meta time', 'time[datetime]']
    }
  ];

  const DEFERRED_SITES = [
    {
      name: '小红书',
      hosts: ['xiaohongshu.com', 'xhslink.com'],
      message: '小红书图文笔记在第二版支持，第一版暂不抓取。'
    }
  ];

  const GENERIC_CONTENT_SELECTORS = [
    'article',
    '[role="main"] article',
    'main article',
    '.article-content',
    '.article__content',
    '.post-content',
    '.entry-content',
    '.rich_media_content',
    '#js_content',
    '#content_views',
    '.markdown-body',
    '.article-body',
    '.articleDetailContent',
    '.common-text',
    '.note-content',
    '.review-content',
    '#link-report',
    '#content',
    '.content',
    'main',
    '[role="main"]'
  ];

  const BASE_REMOVE = [
    'script',
    'style',
    'noscript',
    'template',
    'iframe',
    'canvas',
    'svg',
    'form',
    'button',
    'input',
    'textarea',
    'select',
    'option',
    'audio',
    'video',
    'source',
    'track',
    'link',
    'meta',
    '[hidden]',
    '[aria-hidden="true"]',
    '[style*="display: none"]',
    '[style*="display:none"]',
    '[style*="visibility: hidden"]',
    '[style*="visibility:hidden"]'
  ];

  const GENERIC_NOISE = [
    'nav',
    'aside',
    'footer',
    '[role="navigation"]',
    '[role="complementary"]',
    '[class*="advert"]',
    '[id*="advert"]',
    '[class*="recommend"]',
    '[class*="related"]',
    '[class*="reward"]',
    '[class*="qrcode"]',
    '[class*="qr-code"]',
    '[class*="social-share"]',
    '[class*="share-box"]'
  ];

  const IMAGE_ATTRS = [
    'data-src',
    'data-original',
    'data-actualsrc',
    'data-lazy-src',
    'data-lazyload',
    'data-original-src',
    'src'
  ];

  const INLINE_TAGS = new Set([
    'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'data', 'del',
    'dfn', 'em', 'i', 'img', 'ins', 'kbd', 'mark', 'picture', 'q', 's',
    'samp', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'wbr'
  ]);

  const CONTAINER_TAGS = new Set([
    'div', 'section', 'article', 'main', 'header', 'footer', 'aside', 'nav',
    'address', 'center', 'details', 'summary', 'fieldset', 'figure'
  ]);

  const SKIP_TAGS = new Set([
    'script', 'style', 'noscript', 'template', 'iframe', 'canvas', 'svg',
    'form', 'button', 'input', 'textarea', 'select', 'option', 'audio',
    'video', 'source', 'track', 'link', 'meta'
  ]);

  const BLOCK_SELECTOR = [
    'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'blockquote',
    'pre', 'table', 'figure', 'hr', 'dl'
  ].join(',');

  function extractPage() {
    try {
      if (!/^https?:$/i.test(location.protocol)) {
        return fail(
          'restricted',
          '这个页面不允许扩展读取。',
          '请打开一篇普通的网页文章。'
        );
      }

      const deferred = findDeferred(location.hostname);
      if (deferred) {
        return fail(
          'deferred',
          deferred.message,
          '第一版支持公众号、知乎、掘金、CSDN、少数派、36氪和豆瓣。'
        );
      }

      const rule = findSiteRule(location.hostname);
      if (!rule) {
        return fail(
          'unsupported',
          '当前站点不在首批支持范围内。',
          '第一版支持公众号、知乎、掘金、CSDN、少数派、36氪和豆瓣。'
        );
      }

      const metadata = readDocumentMetadata();
      const selection = selectContent(rule);

      if (!selection) {
        return fail(
          'no-content',
          '没有找到适合导出的正文。',
          '如果这是文章页，请先展开正文，再点击拾页图标重试。'
        );
      }

      const root = selection.node.cloneNode(true);
      cleanRoot(root, rule);
      const imageUrls = normalizeImages(root, rule);

      const title = readTitle(rule, metadata);
      const author = readAuthor(rule, metadata);
      const published = readPublished(rule, metadata);
      const siteName = rule.name;

      let bodyMarkdown = renderBlocks(root).join('\n\n');
      bodyMarkdown = normalizeMarkdown(bodyMarkdown);
      bodyMarkdown = stripLeadingTitle(bodyMarkdown, title);

      const bodyText = cleanText(root.textContent || '').replace(/\s+/g, ' ').trim();
      const imageCount = imageUrls.length;

      if (!bodyMarkdown || (bodyText.length < 12 && imageCount === 0)) {
        return fail(
          'no-content',
          '正文区域是空的，可能还没有展开全文。',
          '请刷新页面、展开正文后再试一次。'
        );
      }

      const wordCount = countWords(bodyText);
      const quality = getQuality(bodyText, wordCount, imageCount);

      return {
        ok: true,
        article: {
          title,
          author,
          published,
          siteName,
          siteColor: rule.color,
          sourceUrl: readSourceUrl(),
          sourceDomain: location.hostname.replace(/^www\./i, ''),
          bodyMarkdown,
          excerpt: bodyText.slice(0, 110),
          wordCount,
          imageCount,
          quality: quality.level,
          qualityNote: quality.note,
          engine: selection.isSite ? 'site' : 'generic',
          supported: true,
          extractedAt: new Date().toISOString(),
          extractorVersion: EXTRACTOR_VERSION
        }
      };
    } catch (_) {
      return fail(
        'extract',
        '提取正文时出现了意外问题。',
        '请刷新文章页后重试；若持续失败，可能是站点页面结构发生了变化。'
      );
    }
  }

  function findSiteRule(hostname) {
    const host = String(hostname || '').toLowerCase();
    return SITE_RULES.find((rule) =>
      rule.hosts.some((domain) => host === domain || host.endsWith('.' + domain))
    ) || null;
  }

  function findDeferred(hostname) {
    const host = String(hostname || '').toLowerCase();
    return DEFERRED_SITES.find((site) =>
      site.hosts.some((domain) => host === domain || host.endsWith('.' + domain))
    ) || null;
  }

  function readDocumentMetadata() {
    const jsonLd = readJsonLd();

    return {
      metaTitle: metaContent(
        'meta[property="og:title"]',
        'meta[name="twitter:title"]',
        'meta[name="title"]'
      ),
      metaAuthor: metaContent(
        'meta[name="author"]',
        'meta[property="article:author"]',
        'meta[name="twitter:creator"]'
      ),
      metaPublished: metaContent(
        'meta[property="article:published_time"]',
        'meta[property="og:article:published_time"]',
        'meta[name="publishdate"]',
        'meta[name="pubdate"]',
        'meta[name="date"]',
        'meta[itemprop="datePublished"]'
      ),
      metaSiteName: metaContent(
        'meta[property="og:site_name"]',
        'meta[name="application-name"]'
      ),
      canonical: readCanonical(),
      jsonLd
    };
  }

  function metaContent(...selectors) {
    for (const selector of selectors) {
      const node = document.querySelector(selector);
      if (!node) continue;
      const value = node.getAttribute('content') || node.getAttribute('value') || '';
      if (value.trim()) return cleanText(value);
    }
    return '';
  }

  function readJsonLd() {
    const nodes = [];

    document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
      const raw = (script.textContent || '').trim();
      if (!raw || raw.length > 500000) return;
      try {
        collectJsonLd(JSON.parse(raw), nodes);
      } catch (_) {
        // 站点偶尔会输出损坏的 JSON-LD，忽略即可。
      }
    });

    const article = nodes.find((node) => isArticleJsonLd(node))
      || nodes.find((node) => node && (node.headline || node.datePublished) && node.author)
      || null;

    if (!article) return {};

    return {
      title: cleanText(article.headline || article.name || ''),
      author: cleanAuthor(personNames(article.author)),
      published: cleanText(article.datePublished || article.dateCreated || ''),
      siteName: cleanText(
        article.publisher && article.publisher.name ? article.publisher.name : ''
      )
    };
  }

  function collectJsonLd(value, output) {
    if (!value) return;
    if (Array.isArray(value)) {
      value.forEach((item) => collectJsonLd(item, output));
      return;
    }
    if (typeof value !== 'object') return;

    output.push(value);

    if (value['@graph']) collectJsonLd(value['@graph'], output);
    if (value.mainEntity) collectJsonLd(value.mainEntity, output);
  }

  function isArticleJsonLd(node) {
    const rawType = node && node['@type'];
    const types = Array.isArray(rawType) ? rawType.join(' ') : String(rawType || '');
    const type = types.toLowerCase();

    if (/article|newsarticle|blogposting|socialmediaposting|techarticle|scholarlyarticle|liveblogposting|review/.test(type)) {
      return true;
    }

    return Boolean(node && node.headline && node.datePublished && node.author);
  }

  function personNames(value) {
    if (!value) return '';
    if (typeof value === 'string') return cleanText(value);
    if (Array.isArray(value)) {
      return value.map(personNames).filter(Boolean).join(' / ');
    }
    if (typeof value === 'object') {
      return cleanText(value.name || value.alternateName || '');
    }
    return '';
  }

  function readCanonical() {
    const node = document.querySelector('link[rel="canonical"]');
    if (!node) return '';

    const href = node.getAttribute('href') || '';
    if (!href) return '';

    try {
      const url = new URL(href, location.href);
      if (!/^https?:$/i.test(url.protocol)) return '';
      if (url.hostname !== location.hostname) return '';
      return url.href;
    } catch (_) {
      return '';
    }
  }

  function readSourceUrl() {
    const canonical = readCanonical();
    return canonical || location.href;
  }

  function readTitle(rule, metadata) {
    let title = firstTextValue(rule.title)
      || metadata.metaTitle
      || metadata.jsonLd.title
      || document.title
      || '';

    title = cleanTitle(title);
    return title || '未命名文章';
  }

  function readAuthor(rule, metadata) {
    let author = firstTextValue(rule.author)
      || metadata.metaAuthor
      || metadata.jsonLd.author
      || '';

    if (/^https?:\/\//i.test(author)) author = '';
    return cleanAuthor(author);
  }

  function readPublished(rule, metadata) {
    const siteValue = firstTimeValue(rule.published);
    const preciseMeta = metadata.metaPublished || metadata.jsonLd.published || '';
    let raw = siteValue || preciseMeta || genericTimeValue();

    if (siteValue && isRelativeDate(siteValue) && preciseMeta) {
      raw = preciseMeta;
    }

    return formatPublished(raw);
  }

  function firstTextValue(selectors) {
    for (const selector of selectors || []) {
      let nodes;
      try {
        nodes = document.querySelectorAll(selector);
      } catch (_) {
        continue;
      }
      for (const node of nodes) {
        const text = cleanText(node.textContent || '');
        if (text) return text;
      }
    }
    return '';
  }

  function firstTimeValue(selectors) {
    for (const selector of selectors || []) {
      let nodes;
      try {
        nodes = document.querySelectorAll(selector);
      } catch (_) {
        continue;
      }
      for (const node of nodes) {
        const datetime = node.getAttribute('datetime')
          || node.getAttribute('data-time')
          || node.getAttribute('content');
        const text = cleanText(node.textContent || '');
        if (datetime || text) {
          return cleanText(datetime || text);
        }
      }
    }
    return '';
  }

  function genericTimeValue() {
    const node = document.querySelector(
      'article time[datetime], main time[datetime], [role="main"] time[datetime], time[datetime]'
    );
    if (!node) return '';
    return cleanText(node.getAttribute('datetime') || node.textContent || '');
  }

  function isRelativeDate(value) {
    return /刚刚|分钟前|小时前|天前|昨天|前天|周前|月前|上周|上个月/.test(value);
  }

  function cleanTitle(value) {
    let title = cleanText(value);

    title = title.replace(/^【(?:原创|置顶|独家|首发)】\s*/i, '');

    const suffixes = [
      '知乎', '掘金', 'CSDN博客', 'CSDN', '少数派', '36氪', '豆瓣',
      '微信公众号', '微信公众平台'
    ];

    for (const suffix of suffixes) {
      const safe = escapeRegExp(suffix);
      title = title
        .replace(new RegExp(`\\s*[-_|·｜]\\s*${safe}\\s*$`, 'i'), '')
        .replace(new RegExp(`\\s*[|｜]\\s*${safe}\\s*$`, 'i'), '');
    }

    title = title
      .replace(/\s*\(豆瓣\)\s*$/i, '')
      .replace(/\s*[-_|·｜]\s*$/, '')
      .trim();

    return title.slice(0, 240);
  }

  function cleanAuthor(value) {
    let author = cleanText(value);

    author = author
      .replace(/^(?:作者|撰文|文|投稿|来源)\s*[：:]\s*/i, '')
      .replace(/^(?:作者|撰文|文|投稿)\s+/i, '')
      .replace(/^@\s*/, '')
      .replace(/[\s·・|｜]+(?:关注|已关注)\s*$/, '')
      .trim();

    return author.slice(0, 80);
  }

  function formatPublished(value) {
    let raw = cleanText(value);

    if (!raw) return '';

    raw = raw
      .replace(/^(?:发布时间|发布于|发表于|更新于|编辑于|发布日期|时间)\s*[：:]?\s*/i, '')
      .replace(/^[·•|]\s*/, '')
      .trim();

    const chinese = raw.match(
      /^(\d{4})\s*[年/.]\s*(\d{1,2})\s*[月/.]\s*(\d{1,2})\s*日?(?:\s*(\d{1,2}):(\d{2}))?/
    );
    if (chinese) {
      return joinDateTime(chinese[1], chinese[2], chinese[3], chinese[4], chinese[5]);
    }

    if (/^\d{4}-\d{1,2}-\d{1,2}(?:[T\s]\d{1,2}:\d{2})?/.test(raw)) {
      const dateAndTime = raw.match(
        /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{2}))?/
      );

      if (dateAndTime) {
        const hasTimezone = /Z$|[+-]\d{2}:?\d{2}$/i.test(raw);
        if (hasTimezone) {
          const date = new Date(raw);
          if (!Number.isNaN(date.getTime())) {
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
          }
        }
        return joinDateTime(
          dateAndTime[1],
          dateAndTime[2],
          dateAndTime[3],
          dateAndTime[4],
          dateAndTime[5]
        );
      }
    }

    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime()) && /^\w{3},?\s+\d{1,2}\s+\w{3}\s+\d{4}/i.test(raw)) {
      return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
    }

    return raw.slice(0, 40);
  }

  function joinDateTime(year, month, day, hour, minute) {
    const date = `${year}-${pad(month)}-${pad(day)}`;
    if (!hour || !minute) return date;
    return `${date} ${pad(hour)}:${pad(minute)}`;
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function cleanText(value) {
    return String(value == null ? '' : value)
      .replace(/\u00a0/g, ' ')
      .replace(/[\u200b\u200c\u200d\ufeff\u0000]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function selectContent(rule) {
    const siteCandidates = [];
    const genericCandidates = [];

    (rule.content || []).forEach((selector, index) => {
      for (const node of safeQueryAll(selector)) {
        siteCandidates.push({
          node,
          selector,
          isSite: true,
          priority: index
        });
      }
    });

    for (const selector of GENERIC_CONTENT_SELECTORS) {
      for (const node of safeQueryAll(selector)) {
        genericCandidates.push({
          node,
          selector,
          isSite: false,
          priority: 99
        });
      }
    }

    const uniqueSite = pruneNestedSiteCandidates(dedupeCandidates(siteCandidates));
    const uniqueGeneric = dedupeCandidates(genericCandidates)
      .filter((candidate) => !uniqueSite.some((site) => site.node === candidate.node));

    const bestSite = pickBestCandidate(uniqueSite);
    const bestGeneric = pickBestCandidate(uniqueGeneric);

    if (bestSite && bestSite.textLength >= 40) {
      if (!bestGeneric) return bestSite;
      if (bestSite.textLength >= 120 || bestSite.imageCount > 0) return bestSite;
      if (bestGeneric.score > bestSite.score * 1.6) return bestGeneric;
      return bestSite;
    }

    return bestGeneric || bestSite;
  }

  function safeQueryAll(selector) {
    try {
      return Array.from(document.querySelectorAll(selector));
    } catch (_) {
      return [];
    }
  }

  function dedupeCandidates(candidates) {
    const seen = new Set();
    const output = [];
    for (const candidate of candidates) {
      if (!candidate.node || seen.has(candidate.node)) continue;
      seen.add(candidate.node);
      output.push(candidate);
    }
    return output;
  }

  /**
   * 站点规则里常同时写「容器」和「容器内的正文」。父节点字数更多，
   * 按分数会误选到带标题、作者栏的外层。这里优先保留真正承载正文的内层节点。
   */
  function pruneNestedSiteCandidates(candidates) {
    const statsCache = new Map();
    const statsOf = (node) => {
      if (!statsCache.has(node)) statsCache.set(node, candidateStats(node));
      return statsCache.get(node);
    };

    const viable = candidates.filter((candidate) => {
      const stats = statsOf(candidate.node);
      return stats.textLength >= 40 || stats.imageCount > 0;
    });

    return candidates.filter((candidate) => {
      const parentStats = statsOf(candidate.node);
      const hasBetterNested = viable.some((other) => {
        if (other === candidate || !candidate.node.contains(other.node)) return false;
        const nestedStats = statsOf(other.node);
        if (nestedStats.textLength < 80 && nestedStats.imageCount === 0) return false;
        return nestedStats.textLength >= parentStats.textLength * 0.25
          || nestedStats.imageCount > 0;
      });
      return !hasBetterNested;
    });
  }

  function pickBestCandidate(candidates) {
    let best = null;

    for (const candidate of candidates) {
      const stats = candidateStats(candidate.node);
      if (stats.textLength < 20 && stats.imageCount === 0) continue;

      let score = stats.score;
      if (candidate.isSite) {
        score *= Math.max(1.02, 1.14 - candidate.priority * 0.015);
      }

      if (!best || score > best.score) {
        best = {
          node: candidate.node,
          selector: candidate.selector,
          isSite: candidate.isSite,
          score,
          textLength: stats.textLength,
          imageCount: stats.imageCount
        };
      }
    }

    return best;
  }

  function candidateStats(node) {
    const text = (node.innerText || node.textContent || '')
      .replace(/\s+/g, ' ')
      .trim();

    const paragraphs = node.querySelectorAll('p').length;
    const images = node.querySelectorAll('img').length;
    const linkTextLength = Array.from(node.querySelectorAll('a')).reduce((total, link) => {
      return total + (link.textContent || '').replace(/\s+/g, '').length;
    }, 0);

    const linkDensity = text.length ? linkTextLength / text.length : 0;
    let score = text.length + paragraphs * 55 + images * 80;

    if (linkDensity > 0.28) {
      score *= Math.max(0.12, 1 - linkDensity);
    }

    const classAndId = `${node.id || ''} ${typeof node.className === 'string' ? node.className : ''}`;
    if (/comment|footer|sidebar|nav|menu|recommend|related|advert|login|paywall/i.test(classAndId)) {
      score *= 0.55;
    }

    if (node.tagName === 'MAIN' || node.getAttribute('role') === 'main') {
      score *= 0.96;
    }

    return {
      textLength: text.length,
      imageCount: images,
      linkDensity,
      score
    };
  }

  function cleanRoot(root, rule) {
    const removers = [
      ...BASE_REMOVE,
      ...(rule.remove || []),
      ...GENERIC_NOISE
    ];

    for (const selector of removers) {
      try {
        root.querySelectorAll(selector).forEach((node) => node.remove());
      } catch (_) {
        // 单个选择器写错时，不影响其他规则。
      }
    }

    root.querySelectorAll('*').forEach((node) => {
      const style = node.getAttribute('style') || '';
      if (/display\s*:\s*none|visibility\s*:\s*hidden/i.test(style)) {
        node.remove();
      }
    });

    // 36氪快讯用 <pre> 承载正文，而不是代码块，转成普通段落再渲染。
    if (rule.id === '36kr') {
      root.querySelectorAll('pre.pre-item-des').forEach((pre) => {
        const paragraph = document.createElement('p');
        while (pre.firstChild) paragraph.appendChild(pre.firstChild);
        pre.replaceWith(paragraph);
      });
    }
  }

  function normalizeImages(root, rule) {
    const seen = new Set();
    const imageUrls = [];

    root.querySelectorAll('img').forEach((img) => {
      if (isDecorativeImage(img)) {
        img.remove();
        return;
      }

      const raw = pickImageSource(img, rule);
      const src = absoluteHttpUrl(raw);

      if (!src || seen.has(src)) {
        img.remove();
        return;
      }

      seen.add(src);
      imageUrls.push(src);

      let alt = cleanText(img.getAttribute('alt') || img.getAttribute('title') || '');
      if (!alt) {
        const figure = img.closest('figure');
        const caption = figure ? figure.querySelector('figcaption') : null;
        alt = caption ? cleanText(caption.textContent || '') : '';
      }

      img.setAttribute('src', src);
      img.setAttribute('alt', alt.slice(0, 180));
      img.setAttribute('loading', 'lazy');
      img.removeAttribute('srcset');
      img.removeAttribute('sizes');
      img.removeAttribute('width');
      img.removeAttribute('height');
    });

    return imageUrls;
  }

  function pickImageSource(img, rule) {
    const attrs = [...(rule.imageAttrs || []), ...IMAGE_ATTRS];

    for (const attr of attrs) {
      const value = img.getAttribute(attr);
      if (isUsableRawImageSource(value)) return value.trim();
    }

    const srcset = img.getAttribute('srcset');
    if (srcset) {
      const best = pickFromSrcset(srcset);
      if (best) return best;
    }

    return '';
  }

  function isUsableRawImageSource(value) {
    if (!value) return false;
    const raw = value.trim();
    if (!raw) return false;
    if (/^(?:javascript|about|chrome|file):/i.test(raw)) return false;
    if (/^data:/i.test(raw)) return false;
    return true;
  }

  function pickFromSrcset(srcset) {
    const entries = String(srcset)
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const bits = part.split(/\s+/);
        const width = parseFloat((bits[1] || '').replace(/[^\d.]/g, '')) || 0;
        return { url: bits[0], width };
      })
      .filter((entry) => entry.url && /^https?:\/\/|^\/\//i.test(entry.url));

    entries.sort((a, b) => b.width - a.width);
    return entries.length ? entries[0].url : '';
  }

  function isDecorativeImage(img) {
    const src = (
      img.getAttribute('data-src')
      || img.getAttribute('data-original')
      || img.getAttribute('src')
      || ''
    ).toLowerCase();

    if (/spacer|pixel|tracking|blank\.(?:gif|png)|transparent\.(?:gif|png)|1x1/i.test(src)) {
      return true;
    }

    const width = Number(img.getAttribute('width') || 0);
    const height = Number(img.getAttribute('height') || 0);
    if (width > 0 && height > 0 && width <= 32 && height <= 32) {
      return true;
    }

    const classAndId = `${typeof img.className === 'string' ? img.className : ''} ${img.id || ''}`;
    if (/(?:^|\s)(?:emoji|avatar|icon|badge|qrcode|qr-code|reaction|logo)(?:\s|$)/i.test(classAndId)) {
      return true;
    }

    return false;
  }

  function absoluteHttpUrl(value) {
    if (!value) return '';
    let raw = String(value).trim();

    if (!raw) return '';
    if (/^(?:javascript|data|about|chrome|file):/i.test(raw)) return '';
    if (raw.startsWith('//')) raw = location.protocol + raw;

    try {
      const url = new URL(raw, document.baseURI);
      if (!/^https?:$/i.test(url.protocol)) return '';
      return url.href;
    } catch (_) {
      return '';
    }
  }

  function normalizeMarkdown(markdown) {
    return String(markdown || '')
      .replace(/\r\n?/g, '\n')
      .replace(/^[ \t]+$/gm, '')
      .replace(/[ \t]+\n{2,}/g, '\n\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\u0000/g, '')
      .trim();
  }

  function stripLeadingTitle(markdown, title) {
    if (!markdown || !title) return markdown;

    const lines = markdown.split('\n');
    let index = 0;
    while (index < lines.length && !lines[index].trim()) index += 1;

    const heading = lines[index] ? lines[index].match(/^#{1,6}\s+(.*)$/) : null;
    if (!heading) return markdown;

    if (normalizeForCompare(heading[1]) !== normalizeForCompare(title)) {
      return markdown;
    }

    lines.splice(index, 1);
    while (index < lines.length && !lines[index].trim()) {
      lines.splice(index, 1);
    }

    return lines.join('\n').trim();
  }

  function normalizeForCompare(value) {
    return cleanText(value).replace(/[\\`*_[\]<>#]/g, '').replace(/\s+/g, '');
  }

  function countWords(text) {
    const content = String(text || '');
    const cjk = (content.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length;
    const latin = (content.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
    return cjk + latin;
  }

  function getQuality(bodyText, wordCount, imageCount) {
    if (wordCount < 120 && imageCount === 0) {
      return {
        level: 'check',
        note: '正文较短，建议滚动预览确认是否抓全。'
      };
    }

    if (/展开全文|阅读全文|继续阅读|查看全文/.test(bodyText) && bodyText.length < 1600) {
      return {
        level: 'check',
        note: '页面中出现了「展开全文」，请确认正文是否完整。'
      };
    }

    return { level: 'ok', note: '' };
  }

  function renderBlocks(parent) {
    const blocks = [];
    let buffer = [];

    const flush = () => {
      const text = buffer.join('').trim();
      if (text) blocks.push(protectBlockStart(text));
      buffer = [];
    };

    for (const child of parent.childNodes) {
      if (child.nodeType === 3) {
        const text = normalizeInlineText(child.nodeValue);
        if (text) buffer.push(escapeMarkdownText(text));
        continue;
      }

      if (child.nodeType !== 1) continue;

      const tag = child.tagName.toLowerCase();
      if (SKIP_TAGS.has(tag)) continue;

      if (tag === 'br') {
        buffer.push('  \n');
        continue;
      }

      if (INLINE_TAGS.has(tag)) {
        const inline = renderInline(child);
        if (inline) buffer.push(inline);
        continue;
      }

      flush();
      const block = renderBlock(child);
      if (block) blocks.push(block);
    }

    flush();
    return blocks;
  }

  function renderBlock(node) {
    const tag = node.tagName.toLowerCase();

    if (SKIP_TAGS.has(tag)) return '';

    if (/^h[1-6]$/.test(tag)) {
      const level = tag === 'h1' ? 2 : Number(tag[1]);
      const content = renderInlineChildren(node).trim();
      return content ? `${'#'.repeat(level)} ${content}` : '';
    }

    switch (tag) {
      case 'p':
        return renderInlineChildren(node).trim();

      case 'ul':
      case 'ol':
        return renderList(node, 0);

      case 'blockquote': {
        const inner = renderBlocks(node).join('\n\n');
        if (!inner) return '';
        return inner.split('\n').map((line) => (line ? `> ${line}` : '>')).join('\n');
      }

      case 'pre':
        return renderCodeBlock(node);

      case 'figure':
        return renderFigure(node);

      case 'figcaption': {
        const content = renderInlineChildren(node).trim();
        return content ? `*${content}*` : '';
      }

      case 'table':
        return renderTable(node);

      case 'hr':
        return '---';

      case 'dl':
        return renderDefinitionList(node);

      case 'details': {
        const summary = node.querySelector('summary');
        const content = Array.from(node.childNodes)
          .filter((child) => child !== summary)
          .map((child) => {
            if (child.nodeType === 3) return escapeMarkdownText(normalizeInlineText(child.nodeValue));
            if (child.nodeType === 1) return renderBlock(child);
            return '';
          })
          .filter(Boolean)
          .join('\n\n');
        const heading = summary ? renderInlineChildren(summary).trim() : '';
        return [heading ? `**${heading}**` : '', content].filter(Boolean).join('\n\n');
      }

      case 'img':
        return renderImage(node);

      default:
        break;
    }

    if (CONTAINER_TAGS.has(tag)) {
      if (hasBlockElement(node)) {
        return renderBlocks(node).join('\n\n');
      }
      return renderInlineChildren(node).trim();
    }

    if (INLINE_TAGS.has(tag)) {
      return renderInline(node);
    }

    return renderInlineChildren(node).trim();
  }

  function renderInline(node) {
    if (!node) return '';

    if (node.nodeType === 3) {
      return escapeMarkdownText(normalizeInlineText(node.nodeValue));
    }

    if (node.nodeType !== 1) return '';

    const tag = node.tagName.toLowerCase();
    if (SKIP_TAGS.has(tag)) return '';

    switch (tag) {
      case 'br':
        return '  \n';

      case 'strong':
      case 'b':
        return wrapInline('**', renderInlineChildren(node));

      case 'em':
      case 'i':
        return wrapInline('*', renderInlineChildren(node));

      case 'del':
      case 's':
      case 'strike':
        return wrapInline('~~', renderInlineChildren(node));

      case 'a':
        return renderLink(node);

      case 'img':
        return renderImage(node);

      case 'picture': {
        const image = node.querySelector('img');
        return image ? renderImage(image) : '';
      }

      case 'code':
        return renderCodeSpan(node.textContent || '');

      case 'sup': {
        const content = renderInlineChildren(node).trim();
        return content ? `^${content}^` : '';
      }

      case 'sub': {
        const content = renderInlineChildren(node).trim();
        return content ? `~${content}~` : '';
      }

      case 'mark':
      case 'ins':
      case 'u':
      case 'abbr':
      case 'cite':
      case 'q':
      case 'small':
      case 'span':
      case 'time':
      case 'data':
      case 'kbd':
      case 'samp':
      case 'var':
      case 'bdi':
      case 'bdo':
        return renderInlineChildren(node);

      default:
        return renderInlineChildren(node);
    }
  }

  function renderInlineChildren(node) {
    let output = '';
    for (const child of node.childNodes) {
      if (child.nodeType === 3) {
        output += escapeMarkdownText(normalizeInlineText(child.nodeValue));
      } else if (child.nodeType === 1) {
        output += renderInline(child);
      }
    }
    return output;
  }

  function renderLink(node) {
    const label = renderInlineChildren(node).trim();
    const href = normalizeLinkHref(node.getAttribute('href') || '');

    if (!href) return label;
    if (!label) return `<${formatMarkdownUrl(href)}>`;
    if (label === href) return `<${formatMarkdownUrl(href)}>`;

    return `[${label}](${formatMarkdownUrl(href)})`;
  }

  function normalizeLinkHref(raw) {
    const href = absoluteHttpUrl(raw);
    if (!href) return '';

    try {
      const url = new URL(href);
      const host = url.hostname.toLowerCase();

      // 知乎正文会给每个关键词套一层站内搜索链接，保留文字即可。
      if ((host === 'zhida.zhihu.com' || host === 'www.zhihu.com') && url.pathname === '/search') {
        return '';
      }

      // 知乎站外链接会先经过 link.zhihu.com，还原真实地址。
      if (host === 'link.zhihu.com') {
        const target = url.searchParams.get('target');
        if (target) {
          const resolved = absoluteHttpUrl(target);
          if (resolved) return resolved;
        }
      }
    } catch (_) {
      return href;
    }

    return href;
  }

  function renderImage(node) {
    const src = node.getAttribute('src') || '';
    if (!src) return '';

    const alt = escapeMarkdownText(cleanText(node.getAttribute('alt') || ''))
      .replace(/\n/g, ' ');
    return `![${alt}](${formatMarkdownUrl(src)})`;
  }

  function renderFigure(node) {
    const images = Array.from(node.querySelectorAll('img'))
      .map((img) => renderImage(img))
      .filter(Boolean);

    const captionNode = node.querySelector('figcaption');
    const caption = captionNode ? renderInlineChildren(captionNode).trim() : '';

    if (images.length) {
      if (caption) images.push(`*${caption}*`);
      return images.join('\n\n');
    }

    if (caption) return `*${caption}*`;

    return renderBlocks(node).join('\n\n');
  }

  function renderList(list, depth) {
    const ordered = list.tagName.toLowerCase() === 'ol';
    const start = Number(list.getAttribute('start')) || 1;
    const items = Array.from(list.children)
      .filter((child) => child.tagName && child.tagName.toLowerCase() === 'li');

    if (!items.length) return renderBlocks(list).join('\n\n');

    const lines = [];
    let index = start;

    for (const item of items) {
      const inlineParts = [];
      const nestedLists = [];
      const extraBlocks = [];

      for (const child of item.childNodes) {
        if (child.nodeType === 3) {
          inlineParts.push(escapeMarkdownText(normalizeInlineText(child.nodeValue)));
          continue;
        }
        if (child.nodeType !== 1) continue;

        const tag = child.tagName.toLowerCase();
        if (tag === 'ul' || tag === 'ol') {
          nestedLists.push(child);
          continue;
        }

        if (tag === 'p' || tag === 'div' || tag === 'section') {
          if (hasBlockElement(child)) {
            extraBlocks.push(renderBlock(child));
          } else {
            inlineParts.push(renderInlineChildren(child));
          }
          continue;
        }

        if (INLINE_TAGS.has(tag) || tag === 'br') {
          inlineParts.push(renderInline(child));
          continue;
        }

        extraBlocks.push(renderBlock(child));
      }

      let text = inlineParts.join('').replace(/\s+/g, ' ').trim();
      const checkbox = item.querySelector(':scope > input[type="checkbox"]');
      if (checkbox) {
        text = `${checkbox.checked ? '[x]' : '[ ]'} ${text}`.trim();
      }

      const marker = ordered ? `${index}.` : '-';
      const indent = '  '.repeat(depth);
      lines.push(`${indent}${marker} ${text}`.trimEnd());

      nestedLists.forEach((nested) => {
        lines.push(renderList(nested, depth + 1));
      });

      extraBlocks.filter(Boolean).forEach((block) => {
        block.split('\n').forEach((line) => {
          lines.push(`${indent}  ${line}`);
        });
      });

      index += 1;
    }

    return lines.filter((line) => line.trim()).join('\n');
  }

  function renderCodeBlock(pre) {
    const codeNode = pre.querySelector('code') || pre;
    let code = String(codeNode.textContent || '')
      .replace(/\u00a0/g, ' ')
      .replace(/\r\n?/g, '\n')
      .replace(/^\n+|\n+$/g, '');

    if (!code.trim()) return '';

    const language = detectCodeLanguage(codeNode) || detectCodeLanguage(pre);
    const fenceLength = Math.max(3, longestBacktickRun(code) + 1);
    const fence = '`'.repeat(fenceLength);

    return `${fence}${language}\n${code}\n${fence}`;
  }

  function renderCodeSpan(value) {
    const text = String(value || '').replace(/\n/g, ' ').replace(/\u00a0/g, ' ');
    if (!text.trim()) return '';

    const fence = '`'.repeat(Math.max(1, longestBacktickRun(text) + 1));
    if (/^\s|\s$|^`|`$/.test(text)) {
      return `${fence} ${text} ${fence}`;
    }
    return `${fence}${text}${fence}`;
  }

  function detectCodeLanguage(node) {
    const raw = `${node.getAttribute('class') || ''} ${node.getAttribute('data-lang') || ''}`;
    const match = raw.match(/(?:language|lang|brush|highlight)[-: ]([a-z0-9+#._-]+)/i);
    return match ? match[1].toLowerCase() : '';
  }

  function longestBacktickRun(value) {
    let longest = 0;
    let current = 0;
    for (const char of String(value || '')) {
      if (char === '`') {
        current += 1;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
    }
    return longest;
  }

  function renderTable(table) {
    const allRows = Array.from(table.querySelectorAll('tr'))
      .map((row) => Array.from(row.children).filter((cell) =>
        cell.tagName && /^(?:td|th)$/i.test(cell.tagName)
      ))
      .filter((cells) => cells.length > 0);

    if (!allRows.length) return '';

    let rows = allRows.map((cells) => cells.map((cell) => {
      const content = renderInlineChildren(cell)
        .replace(/\n/g, '<br>')
        .replace(/\s+/g, ' ')
        .trim();
      return content.replace(/\|/g, '\\|');
    }));

    const columnCount = Math.max(...rows.map((row) => row.length));
    if (!columnCount) return '';

    rows = rows.map((row) => {
      const copy = row.slice();
      while (copy.length < columnCount) copy.push('');
      return copy;
    });

    const header = rows[0];
    const separator = new Array(columnCount).fill('---');
    const body = rows.slice(1);

    return [header, separator, ...body]
      .map((row) => `| ${row.join(' | ')} |`)
      .join('\n');
  }

  function renderDefinitionList(list) {
    const parts = [];
    for (const child of list.children) {
      const tag = child.tagName.toLowerCase();
      if (tag === 'dt') {
        const term = renderInlineChildren(child).trim();
        if (term) parts.push(`**${term}**`);
      } else if (tag === 'dd') {
        const description = renderInlineChildren(child).trim();
        if (description) parts.push(description);
      }
    }
    return parts.join('\n\n');
  }

  function hasBlockElement(node) {
    try {
      return Boolean(node.querySelector(BLOCK_SELECTOR));
    } catch (_) {
      return false;
    }
  }

  function wrapInline(marker, value) {
    if (!value) return '';
    const leading = value.match(/^\s*/)[0];
    const trailing = value.match(/\s*$/)[0];
    const content = value.slice(leading.length, value.length - trailing.length);
    if (!content) return value;
    return `${leading}${marker}${content}${marker}${trailing}`;
  }

  function normalizeInlineText(value) {
    return String(value == null ? '' : value)
      .replace(/\u00a0/g, ' ')
      .replace(/[\u200b\u200c\u200d\ufeff\u0000]/g, '')
      .replace(/[\t\r\n\f ]+/g, ' ');
  }

  function escapeMarkdownText(value) {
    return String(value)
      .replace(/\\/g, '\\\\')
      .replace(/([`*_[\]])/g, '\\$1')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatMarkdownUrl(value) {
    const url = String(value || '').trim();
    if (/[()\s<>]/.test(url)) {
      return `<${url.replace(/>/g, '%3E')}>`;
    }
    return url;
  }

  function protectBlockStart(value) {
    if (/^(?:#{1,6}\s|>|[-+*]\s|\d{1,9}\.\s)/.test(value)) {
      return '\\' + value;
    }
    return value;
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function fail(code, message, hint) {
    return {
      ok: false,
      error: {
        code,
        message,
        hint: hint || ''
      }
    };
  }

  window.__SHIYE_EXTRACT__ = extractPage;
})();
