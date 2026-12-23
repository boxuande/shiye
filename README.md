# 拾页 · 网页正文转 Markdown

一个 Chrome 扩展（Manifest V3）：在浏览器侧边栏里把当前网页正文提取成干净的 Markdown，预览确认后一键复制或下载 `.md` 文件。

## 支持站点（第一版）

| 站点 | 域名 |
|---|---|
| 微信公众号 | mp.weixin.qq.com |
| 知乎 | zhihu.com |
| 掘金 | juejin.cn |
| CSDN | csdn.net |
| 少数派 | sspai.com |
| 36氪 | 36kr.com |
| 豆瓣 | douban.com |

> 小红书图文笔记将在第二版支持，第一版暂不抓取。

## 功能

- 点击工具栏图标，侧边栏展示提取结果并实时渲染 Markdown 预览
- 一键「复制 Markdown」或下载 `.md` 文件（按文章标题命名）
- 展示作者、发布时间、字数等元信息与提取质量
- 按站点定制的正文选择器，剔除广告、推荐位、脚本等噪音
- 最小权限：只申请 `activeTab`、`scripting`、`sidePanel`，不声明 `host_permissions`，也不注册常驻 content script；只有用户点击图标后才注入当前页面
- 所有处理都在浏览器本地完成：不上传、不登录、不追踪

## 安装（开发者模式加载）

1. 打开 `chrome://extensions`（要求 Chrome 116 及以上）
2. 打开右上角「开发者模式」
3. 点击「加载已解压的扩展程序」，选择本项目目录
4. 打开支持站点的文章页，点击工具栏里的「拾页」图标
5. 在侧边栏预览后，点击「复制 Markdown」或下载 `.md`

## 目录结构

```
manifest.json     扩展清单（MV3）
background.js     service worker：注入提取脚本、转发消息
content.js        站点规则表与正文提取
sidepanel.html    侧边栏界面
sidepanel.js      预览渲染、复制与下载逻辑
```