window.__ModuleLoader__.load({
  id: "dsh-image-gallery",
  factory: (require) => {
    "use strict";
    const module = { exports: {} };
    const exports = module.exports;

    const React = require("react");
    let ReactDOM = null;
    try {
      ReactDOM = require("react-dom");
    } catch {
      ReactDOM = null;
    }

    const { createElement: h, useState, useEffect, useMemo, useCallback, useRef } = React;

    const PANEL_ID = "dsh-image-gallery";
    const STYLE_ID = "dsh-image-gallery-styles";
    const STORAGE_KEY = "dsh-image-gallery:settings:v1";

    const DEFAULT_SETTINGS = Object.freeze({
      entryPlacement: "sidebar",
      sidebarOrder: "default",
      defaultDensity: "comfortable",
      defaultSort: "newest",
      imageFit: "cover",
      showModelBadge: true,
      showPrompt: true,
      showQuickDownload: true,
      includeSketch: true,
      includeAssistantImages: true,
      preferOriginal: true,
    });

    const SIDEBAR_ORDER_MAP = {
      top: -10,
      afterSchedules: 15,
      default: 25,
      bottom: 90,
    };

    const I18N = {
      zh: {
        panelTitle: "生图画廊",
        tabLabel: "画廊",
        subtitle: "{count} 张图片 · {models} 个模型",
        subtitleSingle: "{count} 张图片",
        searchPlaceholder: "搜索提示词、模型或对话…",
        allModels: "全部",
        refresh: "刷新",
        refreshing: "扫描中…",
        settings: "设置",
        settingsTitle: "画廊设置",
        openGallery: "打开生图画廊",
        openInPlugins: "在插件页中打开",
        resetDefaults: "恢复默认",
        saved: "已保存",
        saving: "保存中…",
        saveFailed: "保存失败",
        sortNewest: "最新优先",
        sortOldest: "最早优先",
        viewComfortable: "标准网格",
        viewCompact: "紧凑网格",
        download: "下载图片",
        downloadOriginal: "下载原图",
        copyPrompt: "复制提示词",
        copied: "已复制",
        openSession: "打开来源对话",
        close: "关闭",
        prev: "上一张",
        next: "下一张",
        modelSection: "生图模型",
        rawModelId: "模型 ID",
        requestedModel: "请求模型",
        reportedModel: "实际模型",
        provider: "来源渠道",
        operation: "方式",
        opGenerate: "文生图",
        opEdit: "编辑 / 图生图",
        opGif: "动图 GIF",
        opSketch: "画板作品",
        promptSection: "提示词",
        noPrompt: "无提示词记录",
        detailsSection: "图片信息",
        resolution: "尺寸",
        fileSize: "大小",
        format: "格式",
        quality: "画质",
        background: "背景",
        createdAt: "生成时间",
        sourceSession: "来源对话",
        emptyTitle: "还没有生成的图片",
        emptyDesc: "在任意对话中调用生图模型创作后，所有作品会自动汇总在这里并标明生图模型。",
        noMatchTitle: "没有匹配的图片",
        noMatchDesc: "尝试更换搜索关键词或切换到其他模型筛选。",
        clearFilters: "清除筛选",
        loadError: "加载生图画廊失败",
        retry: "重试",
        justNow: "刚刚",
        minutesAgo: "{n} 分钟前",
        hoursAgo: "{n} 小时前",
        daysAgo: "{n} 天前",
        untitledSession: "未命名对话",
        // Settings copy
        groupEntry: "入口与显示位置",
        entryPlacement: "入口位置",
        entryPlacementHint: "选择「生图画廊」在界面中的入口位置，修改后立即生效",
        placeSidebar: "侧边栏导航",
        placeTab: "编队标签页",
        placeSidebarTab: "侧边栏 + 编队标签页",
        placeFooter: "侧边栏底部",
        placeHeader: "对话顶栏",
        placeAll: "全部位置",
        placeHide: "隐藏入口",
        sidebarOrder: "侧边栏排序",
        sidebarOrderHint: "控制入口在左侧导航面板列表中的上下顺序",
        orderTop: "置顶",
        orderAfterSchedules: "定时任务后",
        orderDefault: "默认位置",
        orderBottom: "列表底部",
        groupDisplay: "画廊显示",
        defaultDensity: "默认网格密度",
        densityComfortable: "标准",
        densityCompact: "紧凑",
        defaultSort: "默认排序",
        imageFit: "卡片缩略图",
        fitCover: "铺满裁剪",
        fitContain: "完整不裁切",
        showModelBadge: "卡片左上角标明生图模型",
        showModelBadgeHint: "在每张图片缩略图上直接显示模型名称徽章",
        showPrompt: "卡片下方显示提示词摘要",
        showQuickDownload: "悬停时显示快速下载按钮",
        groupSources: "汇总范围与下载",
        includeSketch: "包含画板成品（Codex Sketch）",
        includeSketchHint: "将画板完成的作品一并收录到画廊中",
        includeAssistantImages: "包含模型回复直出图片",
        includeAssistantImagesHint: "收录多模态模型直接在回复正文里输出的图片",
        preferOriginal: "下载与预览优先使用无损原图",
        preferOriginalHint: "当 Codex 保存了本地无损原图时优先加载原图",
      },
      en: {
        panelTitle: "Image Gallery",
        tabLabel: "Gallery",
        subtitle: "{count} images · {models} models",
        subtitleSingle: "{count} images",
        searchPlaceholder: "Search prompts, models, or sessions…",
        allModels: "All",
        refresh: "Refresh",
        refreshing: "Scanning…",
        settings: "Settings",
        settingsTitle: "Gallery Settings",
        openGallery: "Open Image Gallery",
        openInPlugins: "Open in Plugins",
        resetDefaults: "Reset defaults",
        saved: "Saved",
        saving: "Saving…",
        saveFailed: "Save failed",
        sortNewest: "Newest first",
        sortOldest: "Oldest first",
        viewComfortable: "Standard grid",
        viewCompact: "Compact grid",
        download: "Download",
        downloadOriginal: "Download original",
        copyPrompt: "Copy prompt",
        copied: "Copied",
        openSession: "Open conversation",
        close: "Close",
        prev: "Previous",
        next: "Next",
        modelSection: "Generation Model",
        rawModelId: "Model ID",
        requestedModel: "Requested",
        reportedModel: "Reported",
        provider: "Source",
        operation: "Mode",
        opGenerate: "Text to Image",
        opEdit: "Edit / Image to Image",
        opGif: "Animated GIF",
        opSketch: "Sketch",
        promptSection: "Prompt",
        noPrompt: "No prompt recorded",
        detailsSection: "Details",
        resolution: "Dimensions",
        fileSize: "Size",
        format: "Format",
        quality: "Quality",
        background: "Background",
        createdAt: "Created",
        sourceSession: "Conversation",
        emptyTitle: "No generated images yet",
        emptyDesc: "Images created in any conversation will automatically appear here with their generation model.",
        noMatchTitle: "No matching images",
        noMatchDesc: "Try another search query or clear the active model filter.",
        clearFilters: "Clear filters",
        loadError: "Failed to load image gallery",
        retry: "Retry",
        justNow: "Just now",
        minutesAgo: "{n}m ago",
        hoursAgo: "{n}h ago",
        daysAgo: "{n}d ago",
        untitledSession: "Untitled conversation",
        // Settings copy
        groupEntry: "Entry & Placement",
        entryPlacement: "Entry location",
        entryPlacementHint: "Choose where Image Gallery appears in the interface. Applies immediately.",
        placeSidebar: "Sidebar nav",
        placeTab: "Fleet tab bar",
        placeSidebarTab: "Sidebar + Tab",
        placeFooter: "Sidebar footer",
        placeHeader: "Chat header",
        placeAll: "All locations",
        placeHide: "Hidden",
        sidebarOrder: "Sidebar order",
        sidebarOrderHint: "Position in the left sidebar panel list",
        orderTop: "Top",
        orderAfterSchedules: "After Schedules",
        orderDefault: "Default",
        orderBottom: "Bottom",
        groupDisplay: "Display",
        defaultDensity: "Default grid density",
        densityComfortable: "Standard",
        densityCompact: "Compact",
        defaultSort: "Default sort",
        imageFit: "Card thumbnail",
        fitCover: "Fill (crop)",
        fitContain: "Fit (uncropped)",
        showModelBadge: "Show model badge on cards",
        showModelBadgeHint: "Display the generation model badge on each thumbnail",
        showPrompt: "Show prompt caption below cards",
        showQuickDownload: "Show quick download on hover",
        groupSources: "Sources & Download",
        includeSketch: "Include Codex Sketch finishes",
        includeSketchHint: "Include finished sketch artworks in the gallery",
        includeAssistantImages: "Include direct assistant images",
        includeAssistantImagesHint: "Include images emitted directly in multimodal assistant replies",
        preferOriginal: "Prefer lossless original for preview & download",
        preferOriginalHint: "Use the saved lossless original when available (e.g. Codex images)",
      },
    };

    const STYLES = `
.dig-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 14px;
  line-height: 1.5;
  box-sizing: border-box;
}
.dig-page *, .dig-lightbox *, .dig-settings-root *, .dig-settings-modal * {
  box-sizing: border-box;
}
.dig-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-gutter: stable;
  -webkit-overflow-scrolling: touch;
}
.dig-container {
  max-width: 1240px;
  margin: 0 auto;
  padding: calc(24px + var(--dsh-frame-chrome-top, var(--dsh-frame-top-clearance, 0px))) clamp(16px, 3.2vw, 36px) calc(40px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.dig-container[data-embedded="true"] {
  padding-top: 16px;
}

/* Header */
.dig-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
}
.dig-title-group {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  min-width: 0;
}
.dig-title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--dsw-alias-label-primary, #111827);
}
.dig-subtitle {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-variant-numeric: tabular-nums;
}
.dig-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.dig-search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 200px;
  flex: 1 1 220px;
  max-width: 300px;
}
.dig-search-icon {
  position: absolute;
  left: 10px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  pointer-events: none;
  display: inline-flex;
}
.dig-search {
  width: 100%;
  height: 34px;
  padding: 0 28px 0 32px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06));
  color: var(--dsw-alias-label-primary, inherit);
  font: inherit;
  font-size: 13px;
  outline: none;
  transition: border-color 140ms ease, background-color 140ms ease;
}
.dig-search::placeholder {
  color: var(--dsw-alias-label-secondary, #6b7280);
  opacity: 0.8;
}
.dig-search:focus {
  border-color: var(--dsw-alias-brand-primary, #4d6bfe);
  background: var(--dsw-alias-bg-base, #fff);
}
.dig-search-clear {
  position: absolute;
  right: 6px;
  width: 20px;
  height: 20px;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.dig-search-clear:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.14));
  color: var(--dsw-alias-label-primary, inherit);
}
.dig-icon-btn {
  height: 34px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  background: var(--dsw-alias-bg-layer-1, transparent);
  color: var(--dsw-alias-label-primary, inherit);
  font: inherit;
  font-size: 12.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.dig-icon-btn:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12));
  border-color: var(--dsw-alias-border-l2, rgba(127,127,127,0.35));
}
.dig-icon-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.dig-icon-btn.dig-square {
  width: 34px;
  padding: 0;
  justify-content: center;
}
.dig-spin {
  animation: dig-spin 0.85s linear infinite;
}
@keyframes dig-spin {
  to { transform: rotate(360deg); }
}

/* Model filter pills */
.dig-models-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.dig-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.05));
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 140ms ease;
  max-width: 100%;
}
.dig-pill:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12));
  color: var(--dsw-alias-label-primary, inherit);
}
.dig-pill[data-active="true"] {
  background: var(--dsw-alias-brand-primary, #4d6bfe);
  border-color: var(--dsw-alias-brand-primary, #4d6bfe);
  color: #ffffff;
}
.dig-pill[data-active="true"] .dig-pill-count {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}
.dig-pill[data-active="true"] .dig-dot {
  box-shadow: 0 0 0 1.5px rgba(255, 255, 255, 0.75);
}
.dig-pill-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dig-pill-count {
  font-size: 11px;
  line-height: 1;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.14));
  color: var(--dsw-alias-label-secondary, inherit);
  font-variant-numeric: tabular-nums;
}
.dig-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
}

/* Gallery Grid */
.dig-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(236px, 1fr));
  gap: 14px;
}
.dig-grid[data-density="compact"] {
  grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
  gap: 10px;
}
@media (max-width: 640px) {
  .dig-grid, .dig-grid[data-density="compact"] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .dig-search-wrap {
    max-width: none;
    flex: 1 1 100%;
  }
  .dig-controls {
    width: 100%;
  }
}

/* Card */
.dig-card {
  position: relative;
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.18));
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.04));
  cursor: pointer;
  transition: transform 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
  text-align: left;
  padding: 0;
  color: inherit;
  font: inherit;
}
.dig-card:hover {
  border-color: var(--dsw-alias-border-l2, rgba(127,127,127,0.36));
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  transform: translateY(-1px);
}
.dig-card:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe);
  outline-offset: 2px;
}
.dig-thumb-box {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  border-radius: 13px 13px 0 0;
  overflow: hidden;
  isolation: isolate;
  clip-path: inset(0 round 13px 13px 0 0);
  transform: translateZ(0);
  background-color: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.08));
  background-image:
    linear-gradient(45deg, rgba(127,127,127,0.05) 25%, transparent 25%),
    linear-gradient(-45deg, rgba(127,127,127,0.05) 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, rgba(127,127,127,0.05) 75%),
    linear-gradient(-45deg, transparent 75%, rgba(127,127,127,0.05) 75%);
  background-size: 16px 16px;
  background-position: 0 0, 0 8px, 8px -8px, -8px 0;
}
.dig-thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  backface-visibility: hidden;
  will-change: transform;
  transition: transform 220ms ease;
}
.dig-thumb-img[data-fit="contain"] {
  object-fit: contain;
  padding: 6px;
}
.dig-card:hover .dig-thumb-img {
  transform: scale(1.028);
}
.dig-card:hover .dig-thumb-img[data-fit="contain"] {
  transform: scale(1.02);
}
.dig-badge-row {
  position: absolute;
  top: 8px;
  left: 8px;
  right: 40px;
  display: flex;
  align-items: center;
  gap: 5px;
  pointer-events: none;
}
.dig-model-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(15, 18, 24, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #f9fafb;
  font-size: 11px;
  line-height: 1.3;
  font-weight: 500;
  border: 1px solid rgba(255, 255, 255, 0.14);
}
.dig-model-badge-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dig-card-dl {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(15, 18, 24, 0.68);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0;
  transition: opacity 140ms ease, background-color 140ms ease;
  text-decoration: none;
}
.dig-card:hover .dig-card-dl,
.dig-card:focus-within .dig-card-dl {
  opacity: 1;
}
@media (hover: none) {
  .dig-card-dl { opacity: 0.92; }
}
.dig-card-dl:hover {
  background: rgba(15, 18, 24, 0.9);
}

.dig-card-body {
  padding: 10px 11px 11px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.dig-card-prompt {
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--dsw-alias-label-primary, #111827);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dig-card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11.5px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-variant-numeric: tabular-nums;
}
.dig-card-meta span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Footer & Header entry buttons */
.dig-footer-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  padding: 0 10px;
  transition: background-color 140ms ease, color 140ms ease;
}
.dig-footer-btn[data-wide="false"] {
  width: 36px;
  padding: 0;
}
.dig-footer-btn:hover,
.dig-footer-btn[data-active="true"] {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12));
  color: var(--dsw-alias-label-primary, #111827);
}
.dig-header-util-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  cursor: pointer;
  padding: 0;
  transition: background-color 140ms ease, color 140ms ease;
}
.dig-header-util-btn:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12));
  color: var(--dsw-alias-label-primary, #111827);
}

/* Skeleton & Empty & Error */
.dig-skeleton-card {
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.16));
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.05));
}
.dig-skeleton-thumb {
  width: 100%;
  aspect-ratio: 4 / 3;
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12));
  animation: dig-pulse 1.4s ease-in-out infinite;
}
.dig-skeleton-lines {
  padding: 11px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.dig-skeleton-line {
  height: 11px;
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.12));
  animation: dig-pulse 1.4s ease-in-out infinite;
}
@keyframes dig-pulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.9; }
}
.dig-empty {
  margin: 48px auto;
  max-width: 380px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dig-empty-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.08));
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.16));
  color: var(--dsw-alias-label-secondary, #6b7280);
}
.dig-empty h2 {
  margin: 4px 0 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #111827);
}
.dig-empty p {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
}

/* Settings Panel (shared between Plugins detail page & quick modal) */
.dig-settings-root {
  display: flex;
  flex-direction: column;
  gap: 16px;
  color: var(--dsw-alias-label-primary, #111827);
  font-size: 13.5px;
}
.dig-settings-group {
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.18));
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.04));
  overflow: hidden;
}
.dig-settings-group-title {
  padding: 10px 14px 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--dsw-alias-label-secondary, #6b7280);
  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.12));
}
.dig-settings-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.1));
}
.dig-settings-row:last-child {
  border-bottom: 0;
}
.dig-settings-row.dig-col {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}
.dig-settings-label-box {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.dig-settings-label {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary, #111827);
}
.dig-settings-hint {
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #6b7280);
  line-height: 1.45;
}
.dig-seg-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.dig-seg-btn {
  height: 30px;
  padding: 0 11px;
  border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  background: var(--dsw-alias-bg-base, #ffffff);
  color: var(--dsw-alias-label-secondary, #6b7280);
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 140ms ease;
}
.dig-seg-btn:hover {
  border-color: var(--dsw-alias-border-l2, rgba(127,127,127,0.38));
  color: var(--dsw-alias-label-primary, #111827);
}
.dig-seg-btn[data-active="true"] {
  background: var(--dsw-alias-brand-primary, #4d6bfe);
  border-color: var(--dsw-alias-brand-primary, #4d6bfe);
  color: #ffffff;
}
.dig-switch {
  position: relative;
  width: 38px;
  height: 22px;
  border-radius: 999px;
  border: 0;
  padding: 2px;
  cursor: pointer;
  flex: none;
  background: var(--dsw-alias-border-l2, rgba(127,127,127,0.34));
  transition: background-color 160ms ease;
}
.dig-switch[aria-checked="true"] {
  background: var(--dsw-alias-brand-primary, #4d6bfe);
}
.dig-switch-thumb {
  display: block;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 160ms ease;
}
.dig-switch[aria-checked="true"] .dig-switch-thumb {
  transform: translateX(16px);
}
.dig-settings-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.dig-settings-foot-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.dig-save-badge {
  font-size: 12px;
  color: var(--dsw-alias-state-success-primary, #10b981);
}
.dig-save-badge.err {
  color: var(--dsw-alias-state-error-primary, #ef4444);
}
.dig-settings-modal {
  width: min(560px, 100%);
  max-height: min(86dvh, 720px);
  border-radius: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base, #ffffff));
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.32);
  color: var(--dsw-alias-label-primary, #111827);
}
.dig-settings-modal-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px;
}

/* Lightbox Modal */
.dig-lightbox {
  position: fixed;
  inset: 0;
  z-index: 9998;
  background: rgba(10, 12, 16, 0.78);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(10px, 2.4vw, 28px);
}
.dig-modal {
  width: min(1120px, 100%);
  height: min(86vh, 760px);
  max-height: calc(100dvh - 20px);
  border-radius: 16px;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 336px;
  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base, #ffffff));
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.36);
  color: var(--dsw-alias-label-primary, #111827);
}
@media (max-width: 820px) {
  .dig-modal {
    grid-template-columns: 1fr;
    grid-template-rows: minmax(220px, 50vh) minmax(0, 1fr);
    height: min(92dvh, 820px);
  }
}
.dig-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 0;
  background: #0d1016;
  overflow: hidden;
  padding: 20px;
}
.dig-stage-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 6px;
  display: block;
}
.dig-nav-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(15, 18, 24, 0.64);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease;
}
.dig-nav-btn:hover {
  background: rgba(15, 18, 24, 0.9);
}
.dig-nav-btn.prev { left: 12px; }
.dig-nav-btn.next { right: 12px; }
.dig-stage-counter {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(15, 18, 24, 0.68);
  color: rgba(255, 255, 255, 0.88);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

/* Detail panel */
.dig-detail {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  border-left: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.18));
  background: var(--dsw-alias-bg-base, #ffffff);
}
@media (max-width: 820px) {
  .dig-detail {
    border-left: 0;
    border-top: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.18));
  }
}
.dig-detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.14));
}
.dig-detail-model-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 13.5px;
  font-weight: 600;
  min-width: 0;
}
.dig-detail-model-pill span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dig-close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
}
.dig-close-btn:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.14));
  color: var(--dsw-alias-label-primary, inherit);
}
.dig-detail-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.dig-sec-title {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--dsw-alias-label-secondary, #6b7280);
  margin: 0 0 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.dig-prompt-box {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06));
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.14));
  font-size: 13px;
  line-height: 1.55;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 180px;
  overflow-y: auto;
}
.dig-prompt-empty {
  color: var(--dsw-alias-label-secondary, #6b7280);
  font-style: italic;
}
.dig-kv-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.dig-kv {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
}
.dig-kv-k {
  color: var(--dsw-alias-label-secondary, #6b7280);
  flex: none;
}
.dig-kv-v {
  color: var(--dsw-alias-label-primary, inherit);
  text-align: right;
  word-break: break-all;
  font-variant-numeric: tabular-nums;
}
.dig-kv-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
}
.dig-link-btn {
  border: 0;
  background: transparent;
  color: var(--dsw-alias-brand-primary, #4d6bfe);
  font: inherit;
  font-size: 12px;
  padding: 2px 4px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.dig-link-btn:hover {
  text-decoration: underline;
}
.dig-detail-actions {
  padding: 12px 16px;
  border-top: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.14));
  display: flex;
  gap: 8px;
}
.dig-btn {
  flex: 1;
  height: 36px;
  padding: 0 12px;
  border-radius: 10px;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  text-decoration: none;
  border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,0.22));
  background: var(--dsw-alias-bg-layer-1, rgba(127,127,127,0.06));
  color: var(--dsw-alias-label-primary, inherit);
  transition: background-color 140ms ease, opacity 140ms ease;
}
.dig-btn:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,0.14));
}
.dig-btn.primary {
  background: var(--dsw-alias-brand-primary, #4d6bfe);
  border-color: var(--dsw-alias-brand-primary, #4d6bfe);
  color: #ffffff;
}
.dig-btn.primary:hover {
  opacity: 0.92;
}
`;

    function detectLocale(ctx) {
      try {
        const localeSvc = ctx?.get?.("locale");
        const snap = localeSvc?.getLocale?.() ?? localeSvc?.getSnapshot?.();
        const id = typeof snap === "string" ? snap : snap?.id ?? snap?.locale ?? "";
        if (typeof id === "string" && id.toLowerCase().startsWith("en")) return "en";
        if (typeof id === "string" && id.toLowerCase().startsWith("zh")) return "zh";
      } catch {
        // ignore
      }
      const nav = typeof navigator !== "undefined" ? navigator.language || "" : "";
      return nav.toLowerCase().startsWith("zh") ? "zh" : "en";
    }

    function createTranslator(lang) {
      const dict = I18N[lang] || I18N.zh;
      return (key, params) => {
        let str = dict[key] || I18N.en[key] || key;
        if (params) {
          for (const [k, v] of Object.entries(params)) {
            str = str.replaceAll(`{${k}}`, String(v));
          }
        }
        return str;
      };
    }

    function normalizeClientSettings(raw, fallback = DEFAULT_SETTINGS) {
      const s = raw && typeof raw === "object" ? raw : {};
      return {
        entryPlacement: ["sidebar", "tab", "sidebarTab", "footer", "header", "all", "hide"].includes(
          s.entryPlacement
        )
          ? s.entryPlacement
          : fallback.entryPlacement,
        sidebarOrder: ["top", "afterSchedules", "default", "bottom"].includes(s.sidebarOrder)
          ? s.sidebarOrder
          : fallback.sidebarOrder,
        defaultDensity: ["comfortable", "compact"].includes(s.defaultDensity)
          ? s.defaultDensity
          : fallback.defaultDensity,
        defaultSort: ["newest", "oldest"].includes(s.defaultSort)
          ? s.defaultSort
          : fallback.defaultSort,
        imageFit: ["cover", "contain"].includes(s.imageFit)
          ? s.imageFit
          : fallback.imageFit,
        showModelBadge:
          typeof s.showModelBadge === "boolean" ? s.showModelBadge : fallback.showModelBadge,
        showPrompt: typeof s.showPrompt === "boolean" ? s.showPrompt : fallback.showPrompt,
        showQuickDownload:
          typeof s.showQuickDownload === "boolean"
            ? s.showQuickDownload
            : fallback.showQuickDownload,
        includeSketch:
          typeof s.includeSketch === "boolean" ? s.includeSketch : fallback.includeSketch,
        includeAssistantImages:
          typeof s.includeAssistantImages === "boolean"
            ? s.includeAssistantImages
            : fallback.includeAssistantImages,
        preferOriginal:
          typeof s.preferOriginal === "boolean" ? s.preferOriginal : fallback.preferOriginal,
      };
    }

    function readLocalSettings() {
      try {
        const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
        if (!raw) return { ...DEFAULT_SETTINGS };
        return normalizeClientSettings(JSON.parse(raw), DEFAULT_SETTINGS);
      } catch {
        return { ...DEFAULT_SETTINGS };
      }
    }

    function writeLocalSettings(settings) {
      try {
        if (typeof localStorage !== "undefined") {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        }
      } catch {
        // ignore quota/private mode errors
      }
    }

    function createSettingsStore() {
      let state = readLocalSettings();
      let saveStatus = "idle"; // idle | saving | saved | error
      let saveTimer = null;
      const listeners = new Set();

      const notify = () => {
        for (const fn of listeners) {
          try {
            fn();
          } catch {
            // ignore
          }
        }
      };

      const setSnapshot = (next) => {
        state = normalizeClientSettings(next, DEFAULT_SETTINGS);
        writeLocalSettings(state);
        notify();
      };

      const fetchFromHost = async () => {
        try {
          const resp = await fetch("./api/dsh-image-gallery/settings", {
            credentials: "same-origin",
          });
          if (!resp.ok) return;
          const json = await resp.json();
          if (json?.ok && json.settings) {
            setSnapshot(json.settings);
          }
        } catch {
          // keep local snapshot
        }
      };

      const persist = async (body, optimistic) => {
        const previous = state;
        setSnapshot(optimistic);
        saveStatus = "saving";
        notify();
        try {
          const resp = await fetch("./api/dsh-image-gallery/settings", {
            method: "POST",
            credentials: "same-origin",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
          });
          if (resp.status === 404) {
            // Host side not yet restarted to v1.1+; keep localStorage settings active without rollback
            saveStatus = "saved";
            notify();
            if (saveTimer) clearTimeout(saveTimer);
            saveTimer = setTimeout(() => {
              saveStatus = "idle";
              notify();
            }, 1800);
            return true;
          }
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const json = await resp.json();
          if (!json?.ok || !json.settings) throw new Error(json?.error || "Save failed");
          setSnapshot(json.settings);
          saveStatus = "saved";
          notify();
          if (saveTimer) clearTimeout(saveTimer);
          saveTimer = setTimeout(() => {
            saveStatus = "idle";
            notify();
          }, 1800);
          return true;
        } catch {
          setSnapshot(previous);
          saveStatus = "error";
          notify();
          return false;
        }
      };

      return {
        get: () => state,
        getStatus: () => saveStatus,
        subscribe: (fn) => {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        sync: (incoming) => {
          if (incoming) setSnapshot(incoming);
        },
        load: fetchFromHost,
        update: (patch) => persist(patch, { ...state, ...patch }),
        reset: () => persist({ reset: true }, { ...DEFAULT_SETTINGS }),
        dispose: () => {
          if (saveTimer) clearTimeout(saveTimer);
          listeners.clear();
        },
      };
    }

    function useSettingsStore(store) {
      const [snap, setSnap] = useState(() => ({
        settings: store.get(),
        status: store.getStatus(),
      }));
      useEffect(() => {
        const sync = () => setSnap({ settings: store.get(), status: store.getStatus() });
        sync();
        return store.subscribe(sync);
      }, [store]);
      return snap;
    }

    function modelColor(model, provider) {
      const m = `${model || ""} ${provider || ""}`.toLowerCase();
      if (m.includes("flare")) return "#f97316";
      if (m.includes("sunburst")) return "#eab308";
      if (m.includes("gpt-image") || m.includes("codex") || m.includes("dall")) return "#10b981";
      if (m.includes("gemini") || m.includes("antigravity") || m.includes("imagen")) return "#6366f1";
      if (m.includes("flux")) return "#a855f7";
      if (m.includes("qwen") || m.includes("wanx")) return "#0ea5e9";
      if (m.includes("seedream")) return "#ec4899";
      let hash = 0;
      for (let i = 0; i < m.length; i++) {
        hash = (hash * 31 + m.charCodeAt(i)) | 0;
      }
      const palette = ["#3b82f6", "#14b8a6", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4"];
      return palette[Math.abs(hash) % palette.length];
    }

    function formatBytes(bytes) {
      if (!Number.isFinite(bytes) || bytes <= 0) return "—";
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function formatRelativeTime(ts, t, lang) {
      if (!Number.isFinite(ts) || ts <= 0) return "";
      const diffSec = Math.floor((Date.now() - ts) / 1000);
      if (diffSec < 60) return t("justNow");
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return t("minutesAgo", { n: diffMin });
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return t("hoursAgo", { n: diffHr });
      const diffDay = Math.floor(diffHr / 24);
      if (diffDay < 7) return t("daysAgo", { n: diffDay });
      const d = new Date(ts);
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const nowYear = new Date().getFullYear();
      if (d.getFullYear() !== nowYear) return `${d.getFullYear()}-${mm}-${dd}`;
      return lang === "zh" ? `${mm}月${dd}日` : `${mm}-${dd}`;
    }

    function formatFullTime(ts, lang) {
      if (!Number.isFinite(ts) || ts <= 0) return "—";
      try {
        return new Date(ts).toLocaleString(lang === "zh" ? "zh-CN" : "en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        return new Date(ts).toISOString();
      }
    }

    function imageSrcUrl(item, opts = {}) {
      const qs = new URLSearchParams({ id: item.attachmentId });
      if (opts.original && item.hasOriginal) qs.set("original", "1");
      if (opts.download) qs.set("download", "1");
      if (opts.thumb && !opts.original && !opts.download) qs.set("thumb", "1");
      return `./api/dsh-image-gallery/image?${qs.toString()}`;
    }

    function opLabel(operation, t) {
      switch (operation) {
        case "edit":
          return t("opEdit");
        case "gif":
          return t("opGif");
        case "sketch":
          return t("opSketch");
        default:
          return t("opGenerate");
      }
    }

    // Minimal crisp SVG icons
    function SvgIcon({ size = 16, className, children }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.75,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          className,
          "aria-hidden": "true",
        },
        children
      );
    }

    function GalleryIcon({ size = 16 }) {
      return h(
        SvgIcon,
        { size },
        h("rect", { x: 3, y: 4, width: 18, height: 16, rx: 3 }),
        h("circle", { cx: 8.75, cy: 9.25, r: 1.5 }),
        h("path", { d: "M21 15.5l-4.6-4.6a1.4 1.4 0 0 0-2 0L6.5 19" })
      );
    }

    function SearchIcon({ size = 14 }) {
      return h(
        SvgIcon,
        { size },
        h("circle", { cx: 11, cy: 11, r: 7 }),
        h("path", { d: "M20 20l-3.5-3.5" })
      );
    }

    function RefreshIcon({ size = 14, spinning = false }) {
      return h(
        SvgIcon,
        { size, className: spinning ? "dig-spin" : undefined },
        h("path", { d: "M20 11a8 8 0 0 0-14.9-4M4 4v4h4" }),
        h("path", { d: "M4 13a8 8 0 0 0 14.9 4M20 20v-4h-4" })
      );
    }

    function SettingsIcon({ size = 14 }) {
      return h(
        SvgIcon,
        { size },
        h("circle", { cx: 12, cy: 12, r: 3 }),
        h("path", {
          d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
        })
      );
    }

    function DownloadIcon({ size = 14 }) {
      return h(
        SvgIcon,
        { size },
        h("path", { d: "M12 3v12m0 0l-4-4m4 4l4-4" }),
        h("path", { d: "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" })
      );
    }

    function CloseIcon({ size = 16 }) {
      return h(SvgIcon, { size }, h("path", { d: "M18 6L6 18M6 6l12 12" }));
    }

    function ChevronIcon({ size = 18, dir = "left" }) {
      return h(
        SvgIcon,
        { size },
        h("path", { d: dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6" })
      );
    }

    function GridIcon({ size = 14, compact = false }) {
      if (compact) {
        return h(
          SvgIcon,
          { size },
          h("rect", { x: 3, y: 3, width: 5, height: 5, rx: 1 }),
          h("rect", { x: 10, y: 3, width: 5, height: 5, rx: 1 }),
          h("rect", { x: 17, y: 3, width: 4, height: 5, rx: 1 }),
          h("rect", { x: 3, y: 10, width: 5, height: 5, rx: 1 }),
          h("rect", { x: 10, y: 10, width: 5, height: 5, rx: 1 }),
          h("rect", { x: 17, y: 10, width: 4, height: 5, rx: 1 })
        );
      }
      return h(
        SvgIcon,
        { size },
        h("rect", { x: 3, y: 3, width: 7.5, height: 7.5, rx: 1.5 }),
        h("rect", { x: 13.5, y: 3, width: 7.5, height: 7.5, rx: 1.5 }),
        h("rect", { x: 3, y: 13.5, width: 7.5, height: 7.5, rx: 1.5 }),
        h("rect", { x: 13.5, y: 13.5, width: 7.5, height: 7.5, rx: 1.5 })
      );
    }

    function SortIcon({ size = 14 }) {
      return h(
        SvgIcon,
        { size },
        h("path", { d: "M7 4v16m0 0l-3-3m3 3l3-3M17 20V4m0 0l-3 3m3-3l3 3" })
      );
    }

    function ExternalIcon({ size = 14 }) {
      return h(
        SvgIcon,
        { size },
        h("path", { d: "M14 4h6v6M10 14L20 4" }),
        h("path", { d: "M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6" })
      );
    }

    function CopyIcon({ size = 13 }) {
      return h(
        SvgIcon,
        { size },
        h("rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }),
        h("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
      );
    }

    async function copyToClipboard(text) {
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch {
        // fallback below
      }
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch {
        return false;
      }
    }

    function SegmentedRow({ label, hint, value, options, onChange }) {
      return h(
        "div",
        { className: "dig-settings-row dig-col" },
        h(
          "div",
          { className: "dig-settings-label-box" },
          h("span", { className: "dig-settings-label" }, label),
          hint ? h("span", { className: "dig-settings-hint" }, hint) : null
        ),
        h(
          "div",
          { className: "dig-seg-group", role: "radiogroup", "aria-label": label },
          ...options.map((opt) =>
            h(
              "button",
              {
                key: opt.id,
                type: "button",
                role: "radio",
                "aria-checked": value === opt.id,
                "data-active": value === opt.id ? "true" : "false",
                className: "dig-seg-btn",
                onClick: () => {
                  if (value !== opt.id) onChange(opt.id);
                },
              },
              opt.label
            )
          )
        )
      );
    }

    function ToggleRow({ label, hint, checked, onChange }) {
      return h(
        "div",
        { className: "dig-settings-row" },
        h(
          "div",
          { className: "dig-settings-label-box" },
          h("span", { className: "dig-settings-label" }, label),
          hint ? h("span", { className: "dig-settings-hint" }, hint) : null
        ),
        h(
          "button",
          {
            type: "button",
            role: "switch",
            "aria-checked": checked ? "true" : "false",
            "aria-label": label,
            className: "dig-switch",
            onClick: () => onChange(!checked),
          },
          h("span", { className: "dig-switch-thumb" })
        )
      );
    }

    function SettingsContent({ ctx, store, mode, onClose }) {
      const [lang, setLang] = useState(() => detectLocale(ctx));
      const t = useMemo(() => createTranslator(lang), [lang]);
      const { settings, status } = useSettingsStore(store);

      useEffect(() => {
        const localeSvc = ctx?.get?.("locale");
        if (!localeSvc || typeof localeSvc.subscribe !== "function") return;
        return localeSvc.subscribe(() => setLang(detectLocale(ctx)));
      }, [ctx]);

      const patch = useCallback((p) => {
        void store.update(p);
      }, [store]);

      const showSidebarOrder =
        settings.entryPlacement === "sidebar" ||
        settings.entryPlacement === "sidebarTab" ||
        settings.entryPlacement === "all";

      const openGallery = useCallback(() => {
        try {
          ctx?.get?.("layout")?.selectPanel?.(PANEL_ID);
        } catch {
          // ignore
        }
      }, [ctx]);

      const openPluginDetail = useCallback(() => {
        try {
          if (onClose) onClose();
          ctx?.get?.("pluginNavigation")?.openBundle?.(PANEL_ID);
        } catch {
          // ignore
        }
      }, [ctx, onClose]);

      const hasPluginNav = typeof ctx?.get?.("pluginNavigation")?.openBundle === "function";

      return h(
        "div",
        { className: "dig-settings-root" },
        // Group 1: Entry & Placement
        h(
          "section",
          { className: "dig-settings-group" },
          h("div", { className: "dig-settings-group-title" }, t("groupEntry")),
          h(SegmentedRow, {
            label: t("entryPlacement"),
            hint: t("entryPlacementHint"),
            value: settings.entryPlacement,
            options: [
              { id: "sidebar", label: t("placeSidebar") },
              { id: "tab", label: t("placeTab") },
              { id: "sidebarTab", label: t("placeSidebarTab") },
              { id: "footer", label: t("placeFooter") },
              { id: "header", label: t("placeHeader") },
              { id: "all", label: t("placeAll") },
              { id: "hide", label: t("placeHide") },
            ],
            onChange: (entryPlacement) => patch({ entryPlacement }),
          }),
          showSidebarOrder
            ? h(SegmentedRow, {
                label: t("sidebarOrder"),
                hint: t("sidebarOrderHint"),
                value: settings.sidebarOrder,
                options: [
                  { id: "top", label: t("orderTop") },
                  { id: "afterSchedules", label: t("orderAfterSchedules") },
                  { id: "default", label: t("orderDefault") },
                  { id: "bottom", label: t("orderBottom") },
                ],
                onChange: (sidebarOrder) => patch({ sidebarOrder }),
              })
            : null
        ),

        // Group 2: Display
        h(
          "section",
          { className: "dig-settings-group" },
          h("div", { className: "dig-settings-group-title" }, t("groupDisplay")),
          h(SegmentedRow, {
            label: t("defaultDensity"),
            value: settings.defaultDensity,
            options: [
              { id: "comfortable", label: t("densityComfortable") },
              { id: "compact", label: t("densityCompact") },
            ],
            onChange: (defaultDensity) => patch({ defaultDensity }),
          }),
          h(SegmentedRow, {
            label: t("defaultSort"),
            value: settings.defaultSort,
            options: [
              { id: "newest", label: t("sortNewest") },
              { id: "oldest", label: t("sortOldest") },
            ],
            onChange: (defaultSort) => patch({ defaultSort }),
          }),
          h(SegmentedRow, {
            label: t("imageFit"),
            value: settings.imageFit,
            options: [
              { id: "cover", label: t("fitCover") },
              { id: "contain", label: t("fitContain") },
            ],
            onChange: (imageFit) => patch({ imageFit }),
          }),
          h(ToggleRow, {
            label: t("showModelBadge"),
            hint: t("showModelBadgeHint"),
            checked: settings.showModelBadge,
            onChange: (showModelBadge) => patch({ showModelBadge }),
          }),
          h(ToggleRow, {
            label: t("showPrompt"),
            checked: settings.showPrompt,
            onChange: (showPrompt) => patch({ showPrompt }),
          }),
          h(ToggleRow, {
            label: t("showQuickDownload"),
            checked: settings.showQuickDownload,
            onChange: (showQuickDownload) => patch({ showQuickDownload }),
          })
        ),

        // Group 3: Sources & Download
        h(
          "section",
          { className: "dig-settings-group" },
          h("div", { className: "dig-settings-group-title" }, t("groupSources")),
          h(ToggleRow, {
            label: t("includeSketch"),
            hint: t("includeSketchHint"),
            checked: settings.includeSketch,
            onChange: (includeSketch) => patch({ includeSketch }),
          }),
          h(ToggleRow, {
            label: t("includeAssistantImages"),
            hint: t("includeAssistantImagesHint"),
            checked: settings.includeAssistantImages,
            onChange: (includeAssistantImages) => patch({ includeAssistantImages }),
          }),
          h(ToggleRow, {
            label: t("preferOriginal"),
            hint: t("preferOriginalHint"),
            checked: settings.preferOriginal,
            onChange: (preferOriginal) => patch({ preferOriginal }),
          })
        ),

        // Footer actions & status
        h(
          "div",
          { className: "dig-settings-foot" },
          h(
            "div",
            { className: "dig-settings-foot-actions" },
            mode === "plugin"
              ? h(
                  "button",
                  {
                    type: "button",
                    className: "dig-icon-btn",
                    onClick: openGallery,
                  },
                  h(GalleryIcon, { size: 14 }),
                  h("span", null, t("openGallery"))
                )
              : hasPluginNav
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "dig-icon-btn",
                      onClick: openPluginDetail,
                    },
                    h(ExternalIcon, { size: 13 }),
                    h("span", null, t("openInPlugins"))
                  )
                : null,
            h(
              "button",
              {
                type: "button",
                className: "dig-icon-btn",
                onClick: () => void store.reset(),
              },
              t("resetDefaults")
            )
          ),
          status === "saving"
            ? h("span", { className: "dig-save-badge" }, t("saving"))
            : status === "saved"
              ? h("span", { className: "dig-save-badge" }, t("saved"))
              : status === "error"
                ? h("span", { className: "dig-save-badge err" }, t("saveFailed"))
                : null
        )
      );
    }

    function SettingsModal({ ctx, store, onClose, t }) {
      useEffect(() => {
        const onKey = (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
      }, [onClose]);

      const modal = h(
        "div",
        {
          className: "dig-lightbox",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": t("settingsTitle"),
          onClick: (e) => {
            if (e.target === e.currentTarget) onClose();
          },
        },
        h(
          "div",
          { className: "dig-settings-modal" },
          h(
            "div",
            { className: "dig-detail-head" },
            h(
              "div",
              { className: "dig-detail-model-pill" },
              h(SettingsIcon, { size: 15 }),
              h("span", null, t("settingsTitle"))
            ),
            h(
              "button",
              {
                type: "button",
                className: "dig-close-btn",
                "aria-label": t("close"),
                title: t("close"),
                onClick: onClose,
              },
              h(CloseIcon, { size: 16 })
            )
          ),
          h(
            "div",
            { className: "dig-settings-modal-body" },
            h(SettingsContent, { ctx, store, mode: "modal", onClose })
          )
        )
      );

      if (ReactDOM && typeof ReactDOM.createPortal === "function" && typeof document !== "undefined") {
        return ReactDOM.createPortal(modal, document.body);
      }
      return modal;
    }

    function LightboxModal(props) {
      const { items, index, onChangeIndex, onClose, onOpenSession, preferOriginal, t, lang } = props;
      const [copied, setCopied] = useState(false);
      const item = items[index];

      useEffect(() => {
        setCopied(false);
      }, [index]);

      useEffect(() => {
        const onKeyDown = (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          } else if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            onChangeIndex(index - 1);
          } else if (e.key === "ArrowRight" && index < items.length - 1) {
            e.preventDefault();
            onChangeIndex(index + 1);
          }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
      }, [index, items.length, onChangeIndex, onClose]);

      if (!item) return null;

      const dotColor = modelColor(item.model, item.provider);
      const showRawModel = item.model && item.model.toLowerCase() !== item.modelLabel.toLowerCase();
      const showRequestedDiff =
        item.requestedModel && item.reportedModel && item.requestedModel !== item.reportedModel;
      const formatName = (item.mediaType || "image/png").replace("image/", "").toUpperCase();
      const dims = item.width > 0 && item.height > 0 ? `${item.width} × ${item.height}` : "—";
      const useOrig = preferOriginal && item.hasOriginal;

      const modal = h(
        "div",
        {
          className: "dig-lightbox",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": item.modelLabel,
          onClick: (e) => {
            if (e.target === e.currentTarget) onClose();
          },
        },
        h(
          "div",
          { className: "dig-modal" },
          h(
            "div",
            { className: "dig-stage" },
            h("img", {
              className: "dig-stage-img",
              src: imageSrcUrl(item, { original: useOrig }),
              alt: item.prompt || item.modelLabel,
            }),
            index > 0
              ? h(
                  "button",
                  {
                    type: "button",
                    className: "dig-nav-btn prev",
                    "aria-label": t("prev"),
                    title: t("prev"),
                    onClick: () => onChangeIndex(index - 1),
                  },
                  h(ChevronIcon, { dir: "left", size: 18 })
                )
              : null,
            index < items.length - 1
              ? h(
                  "button",
                  {
                    type: "button",
                    className: "dig-nav-btn next",
                    "aria-label": t("next"),
                    title: t("next"),
                    onClick: () => onChangeIndex(index + 1),
                  },
                  h(ChevronIcon, { dir: "right", size: 18 })
                )
              : null,
            items.length > 1
              ? h("div", { className: "dig-stage-counter" }, `${index + 1} / ${items.length}`)
              : null
          ),
          h(
            "aside",
            { className: "dig-detail" },
            h(
              "div",
              { className: "dig-detail-head" },
              h(
                "div",
                { className: "dig-detail-model-pill", title: item.model },
                h("span", { className: "dig-dot", style: { background: dotColor } }),
                h("span", null, item.modelLabel)
              ),
              h(
                "button",
                {
                  type: "button",
                  className: "dig-close-btn",
                  "aria-label": t("close"),
                  title: t("close"),
                  onClick: onClose,
                },
                h(CloseIcon, { size: 16 })
              )
            ),
            h(
              "div",
              { className: "dig-detail-scroll" },
              h(
                "section",
                null,
                h(
                  "div",
                  { className: "dig-sec-title" },
                  h("span", null, t("promptSection")),
                  item.prompt
                    ? h(
                        "button",
                        {
                          type: "button",
                          className: "dig-link-btn",
                          onClick: async () => {
                            const ok = await copyToClipboard(item.prompt);
                            if (ok) {
                              setCopied(true);
                              setTimeout(() => setCopied(false), 1600);
                            }
                          },
                        },
                        h(CopyIcon, { size: 12 }),
                        h("span", null, copied ? t("copied") : t("copyPrompt"))
                      )
                    : null
                ),
                h(
                  "div",
                  { className: `dig-prompt-box${item.prompt ? "" : " dig-prompt-empty"}` },
                  item.prompt || t("noPrompt")
                )
              ),
              h(
                "section",
                null,
                h("div", { className: "dig-sec-title" }, t("modelSection")),
                h(
                  "div",
                  { className: "dig-kv-list" },
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("provider")),
                    h("span", { className: "dig-kv-v" }, item.provider || "—")
                  ),
                  showRawModel
                    ? h(
                        "div",
                        { className: "dig-kv" },
                        h("span", { className: "dig-kv-k" }, t("rawModelId")),
                        h("span", { className: "dig-kv-v dig-kv-mono" }, item.model)
                      )
                    : null,
                  showRequestedDiff
                    ? h(
                        "div",
                        { className: "dig-kv" },
                        h("span", { className: "dig-kv-k" }, t("requestedModel")),
                        h("span", { className: "dig-kv-v dig-kv-mono" }, item.requestedModel)
                      )
                    : null,
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("operation")),
                    h("span", { className: "dig-kv-v" }, opLabel(item.operation, t))
                  )
                )
              ),
              h(
                "section",
                null,
                h("div", { className: "dig-sec-title" }, t("detailsSection")),
                h(
                  "div",
                  { className: "dig-kv-list" },
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("resolution")),
                    h("span", { className: "dig-kv-v" }, dims)
                  ),
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("fileSize")),
                    h("span", { className: "dig-kv-v" }, formatBytes(item.bytes))
                  ),
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("format")),
                    h("span", { className: "dig-kv-v" }, formatName)
                  ),
                  item.quality
                    ? h(
                        "div",
                        { className: "dig-kv" },
                        h("span", { className: "dig-kv-k" }, t("quality")),
                        h("span", { className: "dig-kv-v" }, item.quality)
                      )
                    : null,
                  item.background
                    ? h(
                        "div",
                        { className: "dig-kv" },
                        h("span", { className: "dig-kv-k" }, t("background")),
                        h("span", { className: "dig-kv-v" }, item.background)
                      )
                    : null,
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("createdAt")),
                    h("span", { className: "dig-kv-v" }, formatFullTime(item.time, lang))
                  ),
                  h(
                    "div",
                    { className: "dig-kv" },
                    h("span", { className: "dig-kv-k" }, t("sourceSession")),
                    h(
                      "span",
                      { className: "dig-kv-v", title: item.sessionId },
                      item.sessionTitle || t("untitledSession")
                    )
                  )
                )
              )
            ),
            h(
              "div",
              { className: "dig-detail-actions" },
              h(
                "a",
                {
                  className: "dig-btn primary",
                  href: imageSrcUrl(item, { original: useOrig, download: true }),
                  download: item.name || "image.png",
                },
                h(DownloadIcon, { size: 14 }),
                h("span", null, useOrig ? t("downloadOriginal") : t("download"))
              ),
              onOpenSession
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "dig-btn",
                      onClick: () => {
                        onClose();
                        onOpenSession(item.sessionId);
                      },
                    },
                    h(ExternalIcon, { size: 14 }),
                    h("span", null, t("openSession"))
                  )
                : null
            )
          )
        )
      );

      if (ReactDOM && typeof ReactDOM.createPortal === "function" && typeof document !== "undefined") {
        return ReactDOM.createPortal(modal, document.body);
      }
      return modal;
    }

    function createGalleryPanel(ctx, store, opts = {}) {
      const embedded = Boolean(opts.embedded);
      return function GalleryMainPanel(panelProps) {
        const currentSessionId = panelProps?.sessionId;
        const openView = panelProps?.openView;
        const [lang, setLang] = useState(() => detectLocale(ctx));
        const t = useMemo(() => createTranslator(lang), [lang]);
        const { settings } = useSettingsStore(store);

        const [loading, setLoading] = useState(true);
        const [refreshing, setRefreshing] = useState(false);
        const [error, setError] = useState(null);
        const [data, setData] = useState({ items: [], models: [], stats: null });

        const [selectedModel, setSelectedModel] = useState("all");
        const [query, setQuery] = useState("");
        const [sortOrder, setSortOrder] = useState(() => settings.defaultSort);
        const [density, setDensity] = useState(() => settings.defaultDensity);
        const [activeIndex, setActiveIndex] = useState(null);
        const [settingsOpen, setSettingsOpen] = useState(false);

        const mountedRef = useRef(true);
        const prevDefaultsRef = useRef({
          sort: settings.defaultSort,
          density: settings.defaultDensity,
          includeSketch: settings.includeSketch,
          includeAssistantImages: settings.includeAssistantImages,
        });

        useEffect(() => {
          mountedRef.current = true;
          return () => {
            mountedRef.current = false;
          };
        }, []);

        useEffect(() => {
          const localeSvc = ctx?.get?.("locale");
          if (!localeSvc || typeof localeSvc.subscribe !== "function") return;
          return localeSvc.subscribe(() => setLang(detectLocale(ctx)));
        }, []);

        const loadGallery = useCallback(
          async (force = false) => {
            if (force) setRefreshing(true);
            else setLoading(true);
            setError(null);
            try {
              const resp = await fetch(`./api/dsh-image-gallery/list${force ? "?refresh=1" : ""}`, {
                credentials: "same-origin",
              });
              if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
              const json = await resp.json();
              if (!json?.ok) throw new Error(json?.error || "Unknown error");
              if (json.settings) store.sync(json.settings);
              if (mountedRef.current) {
                setData({
                  items: Array.isArray(json.items) ? json.items : [],
                  models: Array.isArray(json.models) ? json.models : [],
                  stats: json.stats || null,
                });
              }
            } catch (err) {
              if (mountedRef.current) {
                setError(err instanceof Error ? err.message : String(err));
              }
            } finally {
              if (mountedRef.current) {
                setLoading(false);
                setRefreshing(false);
              }
            }
          },
          [store]
        );

        useEffect(() => {
          void loadGallery(false);
        }, [loadGallery]);

        // React to setting changes in real time
        useEffect(() => {
          const prev = prevDefaultsRef.current;
          if (prev.sort !== settings.defaultSort) {
            setSortOrder(settings.defaultSort);
          }
          if (prev.density !== settings.defaultDensity) {
            setDensity(settings.defaultDensity);
          }
          if (
            prev.includeSketch !== settings.includeSketch ||
            prev.includeAssistantImages !== settings.includeAssistantImages
          ) {
            void loadGallery(false);
          }
          prevDefaultsRef.current = {
            sort: settings.defaultSort,
            density: settings.defaultDensity,
            includeSketch: settings.includeSketch,
            includeAssistantImages: settings.includeAssistantImages,
          };
        }, [
          settings.defaultSort,
          settings.defaultDensity,
          settings.includeSketch,
          settings.includeAssistantImages,
          loadGallery,
        ]);

        const visibleItems = useMemo(() => {
          return data.items.filter((item) => {
            if (
              !settings.includeSketch &&
              (item.tool === "codex_sketch" || item.operation === "sketch")
            ) {
              return false;
            }
            if (!settings.includeAssistantImages && item.tool === "assistant") {
              return false;
            }
            return true;
          });
        }, [data.items, settings.includeSketch, settings.includeAssistantImages]);

        const visibleModels = useMemo(() => {
          const map = new Map();
          for (const item of visibleItems) {
            const prev = map.get(item.model);
            if (prev) prev.count += 1;
            else {
              map.set(item.model, {
                id: item.model,
                label: item.modelLabel,
                provider: item.provider,
                count: 1,
              });
            }
          }
          return [...map.values()].sort(
            (a, b) => b.count - a.count || a.label.localeCompare(b.label)
          );
        }, [visibleItems]);

        const filteredItems = useMemo(() => {
          const q = query.trim().toLowerCase();
          let list = visibleItems;
          if (selectedModel !== "all") {
            list = list.filter((item) => item.model === selectedModel);
          }
          if (q) {
            list = list.filter((item) => {
              const hay = `${item.prompt || ""} ${item.model || ""} ${item.modelLabel || ""} ${item.provider || ""} ${item.sessionTitle || ""}`.toLowerCase();
              return hay.includes(q);
            });
          }
          if (sortOrder === "oldest") {
            return [...list].reverse();
          }
          return list;
        }, [visibleItems, selectedModel, query, sortOrder]);

        useEffect(() => {
          if (activeIndex !== null && activeIndex >= filteredItems.length) {
            setActiveIndex(null);
          }
        }, [activeIndex, filteredItems.length]);

        const handleOpenSession = useCallback(
          (sessionId) => {
            try {
              if (embedded && currentSessionId && sessionId === currentSessionId && typeof openView === "function") {
                openView("chat");
                return;
              }
              const uiWorkspace = ctx?.get?.("uiWorkspace");
              if (uiWorkspace && typeof uiWorkspace.openSession === "function") {
                uiWorkspace.openSession(sessionId);
                return;
              }
              const layout = ctx?.get?.("layout");
              if (layout && typeof layout.selectPanel === "function") {
                layout.selectPanel("conversation");
              }
            } catch {
              // ignore
            }
          },
          [embedded, currentSessionId, openView]
        );

        const totalImages = visibleItems.length;
        const totalModels = visibleModels.length;
        const subtitleText =
          totalModels > 0
            ? t("subtitle", { count: totalImages, models: totalModels })
            : t("subtitleSingle", { count: totalImages });

        return h(
          "div",
          { className: "dig-page" },
          h(
            "div",
            { className: "dig-scroll" },
            h(
              "div",
              { className: "dig-container", "data-embedded": embedded ? "true" : "false" },
              // Header
              h(
                "header",
                { className: "dig-header" },
                h(
                  "div",
                  { className: "dig-title-group" },
                  h("h1", { className: "dig-title" }, t("panelTitle")),
                  !loading && !error ? h("span", { className: "dig-subtitle" }, subtitleText) : null
                ),
                h(
                  "div",
                  { className: "dig-controls" },
                  h(
                    "div",
                    { className: "dig-search-wrap" },
                    h("span", { className: "dig-search-icon" }, h(SearchIcon, { size: 14 })),
                    h("input", {
                      type: "text",
                      className: "dig-search",
                      value: query,
                      placeholder: t("searchPlaceholder"),
                      "aria-label": t("searchPlaceholder"),
                      onChange: (e) => setQuery(e.target.value),
                    }),
                    query
                      ? h(
                          "button",
                          {
                            type: "button",
                            className: "dig-search-clear",
                            "aria-label": t("clearFilters"),
                            onClick: () => setQuery(""),
                          },
                          h(CloseIcon, { size: 12 })
                        )
                      : null
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dig-icon-btn",
                      title: sortOrder === "newest" ? t("sortNewest") : t("sortOldest"),
                      onClick: () => setSortOrder((s) => (s === "newest" ? "oldest" : "newest")),
                    },
                    h(SortIcon, { size: 14 }),
                    h("span", null, sortOrder === "newest" ? t("sortNewest") : t("sortOldest"))
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dig-icon-btn dig-square",
                      title: density === "comfortable" ? t("viewCompact") : t("viewComfortable"),
                      "aria-label":
                        density === "comfortable" ? t("viewCompact") : t("viewComfortable"),
                      onClick: () =>
                        setDensity((d) => (d === "comfortable" ? "compact" : "comfortable")),
                    },
                    h(GridIcon, { size: 14, compact: density === "comfortable" })
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dig-icon-btn",
                      disabled: refreshing || loading,
                      onClick: () => void loadGallery(true),
                    },
                    h(RefreshIcon, { size: 14, spinning: refreshing || loading }),
                    h("span", null, refreshing ? t("refreshing") : t("refresh"))
                  ),
                  h(
                    "button",
                    {
                      type: "button",
                      className: "dig-icon-btn dig-square",
                      title: t("settings"),
                      "aria-label": t("settings"),
                      onClick: () => setSettingsOpen(true),
                    },
                    h(SettingsIcon, { size: 14 })
                  )
                )
              ),

              // Model Filter Bar
              !loading && visibleModels.length > 0
                ? h(
                    "div",
                    { className: "dig-models-bar", role: "tablist", "aria-label": t("modelSection") },
                    h(
                      "button",
                      {
                        type: "button",
                        role: "tab",
                        "aria-selected": selectedModel === "all",
                        "data-active": selectedModel === "all" ? "true" : "false",
                        className: "dig-pill",
                        onClick: () => setSelectedModel("all"),
                      },
                      h("span", { className: "dig-pill-label" }, t("allModels")),
                      h("span", { className: "dig-pill-count" }, totalImages)
                    ),
                    ...visibleModels.map((m) =>
                      h(
                        "button",
                        {
                          key: m.id,
                          type: "button",
                          role: "tab",
                          title: m.id,
                          "aria-selected": selectedModel === m.id,
                          "data-active": selectedModel === m.id ? "true" : "false",
                          className: "dig-pill",
                          onClick: () => setSelectedModel((prev) => (prev === m.id ? "all" : m.id)),
                        },
                        h("span", {
                          className: "dig-dot",
                          style: { background: modelColor(m.id, m.provider) },
                        }),
                        h("span", { className: "dig-pill-label" }, m.label),
                        h("span", { className: "dig-pill-count" }, m.count)
                      )
                    )
                  )
                : null,

              // Content states
              loading
                ? h(
                    "div",
                    { className: "dig-grid", "data-density": density },
                    ...Array.from({ length: 8 }, (_, idx) =>
                      h(
                        "div",
                        { key: idx, className: "dig-skeleton-card" },
                        h("div", { className: "dig-skeleton-thumb" }),
                        h(
                          "div",
                          { className: "dig-skeleton-lines" },
                          h("div", { className: "dig-skeleton-line", style: { width: "78%" } }),
                          h("div", { className: "dig-skeleton-line", style: { width: "44%" } })
                        )
                      )
                    )
                  )
                : error
                  ? h(
                      "div",
                      { className: "dig-empty", role: "alert" },
                      h("div", { className: "dig-empty-icon" }, h(GalleryIcon, { size: 24 })),
                      h("h2", null, t("loadError")),
                      h("p", null, error),
                      h(
                        "button",
                        {
                          type: "button",
                          className: "dig-icon-btn",
                          onClick: () => void loadGallery(true),
                        },
                        h(RefreshIcon, { size: 14 }),
                        h("span", null, t("retry"))
                      )
                    )
                  : filteredItems.length === 0
                    ? h(
                        "div",
                        { className: "dig-empty" },
                        h("div", { className: "dig-empty-icon" }, h(GalleryIcon, { size: 24 })),
                        h("h2", null, totalImages === 0 ? t("emptyTitle") : t("noMatchTitle")),
                        h("p", null, totalImages === 0 ? t("emptyDesc") : t("noMatchDesc")),
                        totalImages > 0
                          ? h(
                              "button",
                              {
                                type: "button",
                                className: "dig-icon-btn",
                                onClick: () => {
                                  setSelectedModel("all");
                                  setQuery("");
                                },
                              },
                              t("clearFilters")
                            )
                          : null
                      )
                    : h(
                        "div",
                        { className: "dig-grid", "data-density": density },
                        ...filteredItems.map((item, idx) => {
                          const dotColor = modelColor(item.model, item.provider);
                          const dims =
                            item.width > 0 && item.height > 0 ? `${item.width}×${item.height}` : "";
                          const relTime = formatRelativeTime(item.time, t, lang);
                          const caption = item.prompt || item.sessionTitle || item.name;
                          const useOrig = settings.preferOriginal && item.hasOriginal;
                          return h(
                            "div",
                            {
                              key: item.id,
                              className: "dig-card",
                              role: "button",
                              tabIndex: 0,
                              onClick: () => setActiveIndex(idx),
                              onKeyDown: (e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  setActiveIndex(idx);
                                }
                              },
                            },
                            h(
                              "div",
                              { className: "dig-thumb-box" },
                              h("img", {
                                className: "dig-thumb-img",
                                "data-fit": settings.imageFit,
                                src: imageSrcUrl(item, { thumb: true }),
                                alt: caption,
                                loading: "lazy",
                                decoding: "async",
                              }),
                              settings.showModelBadge
                                ? h(
                                    "div",
                                    { className: "dig-badge-row" },
                                    h(
                                      "span",
                                      { className: "dig-model-badge", title: item.model },
                                      h("span", {
                                        className: "dig-dot",
                                        style: { background: dotColor },
                                      }),
                                      h("span", { className: "dig-model-badge-text" }, item.modelLabel)
                                    )
                                  )
                                : null,
                              settings.showQuickDownload
                                ? h(
                                    "a",
                                    {
                                      className: "dig-card-dl",
                                      href: imageSrcUrl(item, { original: useOrig, download: true }),
                                      download: item.name || "image.png",
                                      title: useOrig ? t("downloadOriginal") : t("download"),
                                      "aria-label": useOrig ? t("downloadOriginal") : t("download"),
                                      onClick: (e) => e.stopPropagation(),
                                    },
                                    h(DownloadIcon, { size: 13 })
                                  )
                                : null
                            ),
                            h(
                              "div",
                              { className: "dig-card-body" },
                              settings.showPrompt
                                ? h("div", { className: "dig-card-prompt", title: caption }, caption)
                                : null,
                              h(
                                "div",
                                { className: "dig-card-meta" },
                                h(
                                  "span",
                                  null,
                                  settings.showModelBadge
                                    ? dims || item.provider
                                    : `${item.modelLabel}${dims ? ` · ${dims}` : ""}`
                                ),
                                h("span", null, relTime)
                              )
                            )
                          );
                        })
                      )
            )
          ),
          activeIndex !== null
            ? h(LightboxModal, {
                items: filteredItems,
                index: activeIndex,
                onChangeIndex: setActiveIndex,
                onClose: () => setActiveIndex(null),
                onOpenSession: handleOpenSession,
                preferOriginal: settings.preferOriginal,
                t,
                lang,
              })
            : null,
          settingsOpen
            ? h(SettingsModal, {
                ctx,
                store,
                onClose: () => setSettingsOpen(false),
                t,
              })
            : null
        );
      };
    }

    function GallerySidebarIcon({ size = 16 }) {
      return h(GalleryIcon, { size });
    }

    function createFooterAction(ctx) {
      return function GalleryFooterAction(props) {
        const wide = Boolean(props?.wide);
        const active =
          typeof props?.usePanelInfo === "function"
            ? props.usePanelInfo((info) => info.activePanelId === PANEL_ID)
            : false;
        const [lang, setLang] = useState(() => detectLocale(ctx));
        const t = useMemo(() => createTranslator(lang), [lang]);

        useEffect(() => {
          const localeSvc = ctx?.get?.("locale");
          if (!localeSvc || typeof localeSvc.subscribe !== "function") return;
          return localeSvc.subscribe(() => setLang(detectLocale(ctx)));
        }, []);

        return h(
          "button",
          {
            type: "button",
            className: "dig-footer-btn",
            "data-wide": wide ? "true" : "false",
            "data-active": active ? "true" : "false",
            title: t("panelTitle"),
            "aria-label": t("panelTitle"),
            "aria-current": active ? "page" : undefined,
            onClick: () => {
              ctx?.get?.("layout")?.selectPanel?.(PANEL_ID);
            },
          },
          h(GalleryIcon, { size: wide ? 16 : 18 }),
          wide ? h("span", null, t("panelTitle")) : null
        );
      };
    }

    function createHeaderAction(ctx) {
      return function GalleryHeaderAction() {
        const [lang, setLang] = useState(() => detectLocale(ctx));
        const t = useMemo(() => createTranslator(lang), [lang]);

        useEffect(() => {
          const localeSvc = ctx?.get?.("locale");
          if (!localeSvc || typeof localeSvc.subscribe !== "function") return;
          return localeSvc.subscribe(() => setLang(detectLocale(ctx)));
        }, []);

        return h(
          "button",
          {
            type: "button",
            className: "dig-header-util-btn",
            title: t("panelTitle"),
            "aria-label": t("panelTitle"),
            onClick: () => {
              ctx?.get?.("layout")?.selectPanel?.(PANEL_ID);
            },
          },
          h(GalleryIcon, { size: 16 })
        );
      };
    }

    function createBundleConfigView(ctx, store) {
      return function GalleryBundleConfig(props) {
        if (props?.view === "summary") {
          const lang = detectLocale(ctx);
          return (I18N[lang] || I18N.zh).panelTitle;
        }
        return h(SettingsContent, { ctx, store, mode: "plugin" });
      };
    }

    exports.name = PANEL_ID;
    exports.inject = ["slots"];

    exports.apply = function apply(ctx) {
      let styleEl = null;
      if (typeof document !== "undefined") {
        const existing = document.getElementById(STYLE_ID);
        if (existing) existing.remove();
        styleEl = document.createElement("style");
        styleEl.id = STYLE_ID;
        styleEl.textContent = STYLES;
        document.head.appendChild(styleEl);
      }

      const store = createSettingsStore();
      void store.load();

      const GalleryMainPanel = createGalleryPanel(ctx, store, { embedded: false });
      const GalleryTabPanel = createGalleryPanel(ctx, store, { embedded: true });
      const GalleryFooterAction = createFooterAction(ctx);
      const GalleryHeaderAction = createHeaderAction(ctx);
      const GalleryBundleConfig = createBundleConfigView(ctx, store);

      ctx.effect(() => {
        const fixedDisposers = [];
        let entryDisposers = [];
        let lastPlacementKey = "";

        const clearEntries = () => {
          for (const d of entryDisposers) {
            try {
              d?.();
            } catch {
              // ignore
            }
          }
          entryDisposers = [];
        };

        const syncEntries = () => {
          const s = store.get();
          const key = `${s.entryPlacement}:${s.sidebarOrder}`;
          if (key === lastPlacementKey) return;
          lastPlacementKey = key;
          clearEntries();

          const wantSidebar =
            s.entryPlacement === "sidebar" ||
            s.entryPlacement === "sidebarTab" ||
            s.entryPlacement === "all";
          const wantTab =
            s.entryPlacement === "tab" ||
            s.entryPlacement === "sidebarTab" ||
            s.entryPlacement === "all";
          const wantFooter = s.entryPlacement === "footer";
          const wantHeader = s.entryPlacement === "header" || s.entryPlacement === "all";

          if (wantSidebar) {
            const order = SIDEBAR_ORDER_MAP[s.sidebarOrder] ?? 25;
            entryDisposers.push(
              ctx.slots.inject("sidebar.panellist", () =>
                ctx.slots.register(
                  {
                    name: "sidebar.panellist",
                    id: PANEL_ID,
                    order,
                    label: () => {
                      const lang = detectLocale(ctx);
                      return (I18N[lang] || I18N.zh).panelTitle;
                    },
                  },
                  GallerySidebarIcon
                )
              )
            );
          }

          if (wantTab) {
            entryDisposers.push(
              ctx.slots.inject("conversation.view", () =>
                ctx.slots.register(
                  {
                    name: "conversation.view",
                    id: "image-gallery",
                    order: 35,
                    label: () => {
                      const lang = detectLocale(ctx);
                      return (I18N[lang] || I18N.zh).tabLabel;
                    },
                  },
                  GalleryTabPanel
                )
              )
            );
          }

          if (wantFooter) {
            entryDisposers.push(
              ctx.slots.inject("sidebar.footer.action", () =>
                ctx.slots.register(
                  {
                    name: "sidebar.footer.action",
                    id: `${PANEL_ID}-footer`,
                    order: 5,
                    label: () => {
                      const lang = detectLocale(ctx);
                      return (I18N[lang] || I18N.zh).panelTitle;
                    },
                  },
                  GalleryFooterAction
                )
              )
            );
          }

          if (wantHeader) {
            entryDisposers.push(
              ctx.slots.inject("conversation.session.header.utilities", () =>
                ctx.slots.register(
                  {
                    name: "conversation.session.header.utilities",
                    id: `${PANEL_ID}-header`,
                    order: -2,
                    label: () => {
                      const lang = detectLocale(ctx);
                      return (I18N[lang] || I18N.zh).panelTitle;
                    },
                  },
                  GalleryHeaderAction
                )
              )
            );
          }
        };

        // Main gallery panel (always registered so it can be opened from any entry or Plugins page)
        fixedDisposers.push(
          ctx.slots.inject("main", () =>
            ctx.slots.register(
              {
                name: "main",
                key: PANEL_ID,
              },
              GalleryMainPanel
            )
          )
        );

        // Plugin detail page configuration card (`Plugins -> dsh-image-gallery`)
        fixedDisposers.push(
          ctx.slots.inject("plugins.bundle.config", () =>
            ctx.slots.register(
              {
                name: "plugins.bundle.config",
                key: PANEL_ID,
              },
              GalleryBundleConfig
            )
          )
        );

        syncEntries();
        const unsubSettings = store.subscribe(syncEntries);

        return () => {
          unsubSettings();
          clearEntries();
          for (const d of fixedDisposers) {
            try {
              d?.();
            } catch {
              // ignore
            }
          }
          store.dispose();
          if (styleEl) {
            styleEl.remove();
            styleEl = null;
          }
        };
      }, "dsh-image-gallery: ui & settings");
    };

    return module.exports;
  },
});
