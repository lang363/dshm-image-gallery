import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

export const name = "dsh-image-gallery";

const LIST_ROUTE = "/api/dsh-image-gallery/list";
const IMAGE_ROUTE = "/api/dsh-image-gallery/image";
const SETTINGS_ROUTE = "/api/dsh-image-gallery/settings";
const HEALTH_ROUTE = "/api/dsh-image-gallery/health";

const VALID_PLACEMENTS = new Set(["sidebar", "tab", "sidebarTab", "footer", "header", "all", "hide"]);
const VALID_SIDEBAR_ORDERS = new Set(["top", "afterSchedules", "default", "bottom"]);
const VALID_DENSITIES = new Set(["comfortable", "compact"]);
const VALID_SORTS = new Set(["newest", "oldest"]);
const VALID_IMAGE_FITS = new Set(["cover", "contain"]);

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

function normalizeSettings(raw, base = DEFAULT_SETTINGS) {
  const src = isRecord(raw) ? raw : {};
  const fallback = isRecord(base) ? base : DEFAULT_SETTINGS;
  return {
    entryPlacement: VALID_PLACEMENTS.has(src.entryPlacement)
      ? src.entryPlacement
      : fallback.entryPlacement,
    sidebarOrder: VALID_SIDEBAR_ORDERS.has(src.sidebarOrder)
      ? src.sidebarOrder
      : fallback.sidebarOrder,
    defaultDensity: VALID_DENSITIES.has(src.defaultDensity)
      ? src.defaultDensity
      : fallback.defaultDensity,
    defaultSort: VALID_SORTS.has(src.defaultSort)
      ? src.defaultSort
      : fallback.defaultSort,
    imageFit: VALID_IMAGE_FITS.has(src.imageFit)
      ? src.imageFit
      : fallback.imageFit,
    showModelBadge:
      typeof src.showModelBadge === "boolean" ? src.showModelBadge : fallback.showModelBadge,
    showPrompt:
      typeof src.showPrompt === "boolean" ? src.showPrompt : fallback.showPrompt,
    showQuickDownload:
      typeof src.showQuickDownload === "boolean"
        ? src.showQuickDownload
        : fallback.showQuickDownload,
    includeSketch:
      typeof src.includeSketch === "boolean" ? src.includeSketch : fallback.includeSketch,
    includeAssistantImages:
      typeof src.includeAssistantImages === "boolean"
        ? src.includeAssistantImages
        : fallback.includeAssistantImages,
    preferOriginal:
      typeof src.preferOriginal === "boolean" ? src.preferOriginal : fallback.preferOriginal,
  };
}

const ATTACHMENT_ID_RE = /^sha256:[0-9a-f]{64}$/;
const CODEX_ORIGINAL_ID_RE = /^img_[0-9a-f]{32}$/;

const NON_GENERATION_TOOLS = new Set([
  "read_image",
  "list_images",
  "document_render",
  "office_render",
  "document_convert",
  "office_convert",
  "cua_run_code",
  "bash",
  "pwsh",
  "run_code",
  "read",
  "write",
  "edit",
  "apply_patch",
  "glob",
  "grep",
  "web_fetch",
  "web_search",
  "analyze_video",
  "browser_screenshot",
  "screenshot",
  "take_screenshot",
  "mcp_screenshot",
  "terminal_read",
  "terminal_open",
]);

const GENERIC_IMAGE_GEN_TOOL_RE =
  /(?:^|[_.:/-])(?:gen(?:erate)?[_-]?image|image[_-]?gen(?:erat(?:e|ion))?|create[_-]?image|text[_-]?to[_-]?image|txt2img|img2img|edit[_-]?image|image[_-]?edit|make[_-]?image|draw[_-]?image|paint|dalle|dall[_-]?e|imagen|flux|midjourney|seedream|kolors|wanx|qwen[_-]?image|gpt[_-]?image|nano[_-]?banana|cogview|ideogram|recraft|stability|sdxl)/i;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function nonEmptyString(value) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function safeJsonParse(raw) {
  if (typeof raw !== "string" || raw.trim() === "") return undefined;
  try {
    const parsed = JSON.parse(raw);
    return isRecord(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function isValidImageRef(ref) {
  return (
    isRecord(ref) &&
    typeof ref.attachmentId === "string" &&
    ATTACHMENT_ID_RE.test(ref.attachmentId) &&
    typeof ref.mediaType === "string" &&
    ref.mediaType.startsWith("image/")
  );
}

function normalizeImageRef(ref) {
  return {
    attachmentId: ref.attachmentId,
    mediaType: ref.mediaType,
    bytes: Number.isFinite(ref.bytes) ? ref.bytes : 0,
    width: Number.isFinite(ref.width) ? ref.width : 0,
    height: Number.isFinite(ref.height) ? ref.height : 0,
    ...(typeof ref.name === "string" && ref.name ? { name: ref.name } : {}),
    ...(isRecord(ref.originalDimensions) &&
    Number.isFinite(ref.originalDimensions.width) &&
    Number.isFinite(ref.originalDimensions.height)
      ? {
          originalDimensions: {
            width: ref.originalDimensions.width,
            height: ref.originalDimensions.height,
          },
        }
      : {}),
  };
}

function formatModelLabel(rawModel) {
  const model = nonEmptyString(rawModel);
  if (!model) return "Unknown Model";
  if (/^gpt-image-/i.test(model)) {
    return model
      .replace(/^gpt-image-/i, "GPT Image ")
      .replace(/-flare$/i, " Flare")
      .replace(/-sunburst$/i, " Sunburst")
      .replace(/-/g, " ");
  }
  if (/^antigravity-/i.test(model)) {
    const stripped = model.replace(/^antigravity-/i, "");
    if (/^gemini-/i.test(stripped)) {
      return stripped
        .split("-")
        .map((part) => {
          if (/^\d/.test(part)) return part;
          return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join(" ");
    }
    return stripped;
  }
  if (/^gemini-/i.test(model)) {
    return model
      .split("-")
      .map((part) => (/^\d/.test(part) ? part : part.charAt(0).toUpperCase() + part.slice(1)))
      .join(" ");
  }
  if (/^dall-e-/i.test(model)) {
    return model.replace(/^dall-e-/i, "DALL·E ");
  }
  return model;
}

function inferProvider(toolName, rawModel, fallbackProvider) {
  const model = (rawModel || "").toLowerCase();
  if (toolName === "codex_image_generate" || toolName === "codex_sketch" || model.startsWith("gpt-image")) {
    return "Codex";
  }
  if (model.startsWith("antigravity-") || (toolName === "generate_image" && model.includes("gemini"))) {
    return "Antigravity";
  }
  if (model.includes("gemini") || model.includes("imagen")) {
    return "Google";
  }
  if (model.includes("dall-e") || model.includes("gpt-")) {
    return "OpenAI";
  }
  if (model.includes("flux")) {
    return "Flux";
  }
  if (model.includes("qwen") || model.includes("wanx")) {
    return "Qwen";
  }
  if (model.includes("seedream") || model.includes("doubao")) {
    return "Seedream";
  }
  if (model.includes("kolors") || model.includes("cogview")) {
    return "Zhipu";
  }
  if (nonEmptyString(fallbackProvider)) {
    return fallbackProvider;
  }
  return toolName || "AI";
}

function extractTextFromContent(content, maxLen = 120) {
  if (!Array.isArray(content)) return "";
  const parts = [];
  for (const block of content) {
    if (isRecord(block) && block.type === "text" && typeof block.text === "string") {
      const t = block.text.replace(/\s+/g, " ").trim();
      if (t) parts.push(t);
    }
  }
  const joined = parts.join(" ").trim();
  if (joined.length <= maxLen) return joined;
  return `${joined.slice(0, maxLen - 1)}…`;
}

function extractImageRefsFromContent(content) {
  if (!Array.isArray(content)) return [];
  const refs = [];
  for (const block of content) {
    if (isRecord(block) && block.type === "image" && isValidImageRef(block.attachment)) {
      refs.push(normalizeImageRef(block.attachment));
    }
  }
  return refs;
}

function readAntigravityDefaultModel(ctx) {
  try {
    const configService = ctx.get("config");
    const synced = configService?.resolveConfigByPackage?.("dsh-antigravity-auth");
    const candidate = synced?.value?.model;
    if (nonEmptyString(candidate)) return candidate;
  } catch {
    // ignore
  }
  return "antigravity-gemini-3.1-flash-image";
}

function resolveDshHomeDir() {
  const envHome = nonEmptyString(process.env.DSH_HOME);
  if (envHome) return resolve(envHome);
  return resolve(join(homedir(), ".dsh"));
}

function extractGeneratedImagesFromEvents(sessionId, header, events, inheritedEventCount, defaults) {
  const callMap = new Map();
  let sessionTitle = "";
  let firstUserText = "";
  let lastHumanUserPrompt = "";
  let currentLlmModel;
  let currentLlmProvider;

  const extracted = [];

  for (const event of events) {
    if (!isRecord(event) || typeof event.type !== "string") continue;
    const seq = typeof event.seq === "number" ? event.seq : 0;
    const time = typeof event.time === "number" ? event.time : header?.createdAt ?? 0;
    const isInherited = inheritedEventCount > 0 && seq < inheritedEventCount;
    const data = event.data;

    if (event.type === "session/title" && isRecord(data) && nonEmptyString(data.title)) {
      sessionTitle = data.title.trim();
      continue;
    }

    if (event.type === "request/header" && isRecord(data) && isRecord(data.header?.config)) {
      currentLlmModel = nonEmptyString(data.header.config.model) ?? currentLlmModel;
      currentLlmProvider = nonEmptyString(data.header.config.provider) ?? currentLlmProvider;
      continue;
    }

    if (event.type === "request/context" && isRecord(data)) {
      currentLlmModel = nonEmptyString(data.model) ?? currentLlmModel;
      currentLlmProvider = nonEmptyString(data.provider) ?? currentLlmProvider;
      continue;
    }

    if (event.type === "user/message" && isRecord(data)) {
      if (data.source?.kind === "user") {
        const text = extractTextFromContent(data.content, 500);
        if (text) {
          lastHumanUserPrompt = text;
          if (!firstUserText) {
            firstUserText = text.length > 56 ? `${text.slice(0, 55)}…` : text;
          }
        }
      }
      continue;
    }

    if (event.type === "tool/call" && isRecord(data) && typeof data.callId === "string") {
      callMap.set(data.callId, {
        name: typeof data.name === "string" ? data.name : "",
        args: safeJsonParse(data.arguments),
        rawArgs: typeof data.arguments === "string" ? data.arguments : "",
        time,
        seq,
      });
      continue;
    }

    if (event.type === "assistant/message" && isRecord(data) && isRecord(data.message)) {
      const msg = data.message;
      const msgModel = nonEmptyString(msg.source?.model) ?? currentLlmModel;
      const msgProvider = nonEmptyString(msg.source?.provider) ?? currentLlmProvider;
      if (msgModel) currentLlmModel = msgModel;
      if (msgProvider) currentLlmProvider = msgProvider;

      if (Array.isArray(msg.content)) {
        for (const block of msg.content) {
          if (
            isRecord(block) &&
            block.type === "tool-call" &&
            typeof block.id === "string" &&
            !callMap.has(block.id)
          ) {
            callMap.set(block.id, {
              name: typeof block.name === "string" ? block.name : "",
              args: safeJsonParse(block.arguments),
              rawArgs: typeof block.arguments === "string" ? block.arguments : "",
              time,
              seq,
            });
          }
        }

        const directImages = extractImageRefsFromContent(msg.content);
        for (let idx = 0; idx < directImages.length; idx++) {
          const ref = directImages[idx];
          const modelId = msgModel || "assistant-image";
          extracted.push({
            id: `${sessionId}:${seq}:${idx}:${ref.attachmentId}`,
            attachmentId: ref.attachmentId,
            ref,
            mediaType: ref.mediaType,
            bytes: ref.bytes,
            width: ref.width,
            height: ref.height,
            name: ref.name || `generated-${seq}.png`,
            model: modelId,
            modelLabel: formatModelLabel(modelId),
            requestedModel: modelId,
            reportedModel: null,
            provider: inferProvider("assistant", modelId, msgProvider),
            tool: "assistant",
            operation: "generate",
            prompt: lastHumanUserPrompt,
            quality: null,
            requestedSize: null,
            background: null,
            original: null,
            sessionId,
            seq,
            time,
            isInherited,
          });
        }
      }
      continue;
    }

    if (event.type === "tool/result" && isRecord(data) && isRecord(data.message)) {
      const msg = data.message;
      if (msg.isError === true) continue;
      const callId = msg.toolCallId ?? msg.source?.callId;
      const call = typeof callId === "string" ? callMap.get(callId) : undefined;
      const toolName = call?.name ?? "";
      const args = call?.args;
      const meta = isRecord(data.meta) ? data.meta : undefined;

      // 1. Codex Subscription image generation (`codex_image_generate`)
      if (toolName === "codex_image_generate" || meta?.kind === "codex-subscription-image") {
        const refs = extractImageRefsFromContent(msg.content);
        if (refs.length === 0) continue;
        const reportedModel = nonEmptyString(meta?.reportedModel) ?? null;
        const requestedModel =
          nonEmptyString(meta?.requestedModel) ?? nonEmptyString(args?.model) ?? "gpt-image-2";
        const effectiveModel = reportedModel || requestedModel;
        const operation =
          args?.gif !== undefined
            ? "gif"
            : Array.isArray(args?.referenceImages) && args.referenceImages.length > 0
              ? "edit"
              : "generate";
        const orig =
          isRecord(meta?.original) &&
          typeof meta.original.assetId === "string" &&
          CODEX_ORIGINAL_ID_RE.test(meta.original.assetId)
            ? {
                assetId: meta.original.assetId,
                mediaType: nonEmptyString(meta.original.mediaType) ?? refs[0].mediaType,
                bytes: Number.isFinite(meta.original.bytes) ? meta.original.bytes : refs[0].bytes,
                width: Number.isFinite(meta.original.width) ? meta.original.width : refs[0].width,
                height: Number.isFinite(meta.original.height) ? meta.original.height : refs[0].height,
                name: nonEmptyString(meta.original.name) ?? refs[0].name ?? "codex-generated.png",
              }
            : null;

        for (let idx = 0; idx < refs.length; idx++) {
          const ref = refs[idx];
          extracted.push({
            id: `${sessionId}:${seq}:${idx}:${ref.attachmentId}`,
            attachmentId: ref.attachmentId,
            ref,
            mediaType: ref.mediaType,
            bytes: orig?.bytes ?? ref.bytes,
            width: orig?.width ?? ref.width,
            height: orig?.height ?? ref.height,
            name: orig?.name ?? ref.name ?? "codex-generated.png",
            model: effectiveModel,
            modelLabel: formatModelLabel(effectiveModel),
            requestedModel,
            reportedModel,
            provider: "Codex",
            tool: toolName || "codex_image_generate",
            operation,
            prompt: nonEmptyString(args?.prompt) ?? lastHumanUserPrompt,
            quality: nonEmptyString(args?.quality) ?? null,
            requestedSize: nonEmptyString(meta?.requestedSize) ?? nonEmptyString(args?.size) ?? null,
            background: nonEmptyString(args?.background) ?? null,
            original: orig,
            sessionId,
            seq,
            time,
            isInherited,
          });
        }
        continue;
      }

      // 2. Antigravity / generic `generate_image`
      if (toolName === "generate_image") {
        let refs = [];
        let looksAntigravity = false;
        if (Array.isArray(meta?.images) && meta.images.length > 0) {
          for (const item of meta.images) {
            if (isRecord(item) && item.origin !== "reference" && isValidImageRef(item.attachment)) {
              refs.push(normalizeImageRef(item.attachment));
              if (typeof item.handle === "string" || item.origin === "generated") {
                looksAntigravity = true;
              }
            }
          }
        }
        if (refs.length === 0) {
          const refIds = new Set();
          if (Array.isArray(meta?.references)) {
            for (const r of meta.references) {
              if (isRecord(r) && isRecord(r.attachment) && typeof r.attachment.attachmentId === "string") {
                refIds.add(r.attachment.attachmentId);
              }
            }
          }
          refs = extractImageRefsFromContent(msg.content).filter((r) => !refIds.has(r.attachmentId));
        }
        if (refs.length === 0) continue;

        const reportedModel = nonEmptyString(meta?.reportedModel) ?? nonEmptyString(meta?.model) ?? null;
        const requestedModel =
          nonEmptyString(args?.model) ??
          nonEmptyString(meta?.requestedModel) ??
          (looksAntigravity ? defaults.antigravityImageModel : "antigravity-gemini-3.1-flash-image");
        const effectiveModel = reportedModel || requestedModel;
        const operation =
          nonEmptyString(meta?.operation) ??
          (Array.isArray(args?.references) && args.references.length > 0 ? "edit" : "generate");

        for (let idx = 0; idx < refs.length; idx++) {
          const ref = refs[idx];
          extracted.push({
            id: `${sessionId}:${seq}:${idx}:${ref.attachmentId}`,
            attachmentId: ref.attachmentId,
            ref,
            mediaType: ref.mediaType,
            bytes: ref.bytes,
            width: ref.width,
            height: ref.height,
            name: ref.name || `generated-${idx + 1}.png`,
            model: effectiveModel,
            modelLabel: formatModelLabel(effectiveModel),
            requestedModel,
            reportedModel,
            provider: inferProvider(toolName, effectiveModel, looksAntigravity ? "Antigravity" : undefined),
            tool: toolName,
            operation,
            prompt: nonEmptyString(args?.prompt) ?? lastHumanUserPrompt,
            quality: nonEmptyString(args?.quality) ?? null,
            requestedSize: nonEmptyString(args?.size) ?? null,
            background: null,
            original: null,
            sessionId,
            seq,
            time,
            isInherited,
          });
        }
        continue;
      }

      // 3. Codex Sketch finished artwork (`codex_sketch` with finish)
      if (
        meta?.kind === "codex-subscription-sketch-finish" ||
        (toolName === "codex_sketch" && args?.action === "finish")
      ) {
        const refs = extractImageRefsFromContent(msg.content);
        if (refs.length === 0) continue;
        const sketchModel = currentLlmModel ? `codex-sketch (${currentLlmModel})` : "codex-sketch";
        for (let idx = 0; idx < refs.length; idx++) {
          const ref = refs[idx];
          extracted.push({
            id: `${sessionId}:${seq}:${idx}:${ref.attachmentId}`,
            attachmentId: ref.attachmentId,
            ref,
            mediaType: ref.mediaType,
            bytes: ref.bytes,
            width: ref.width,
            height: ref.height,
            name: nonEmptyString(args?.name) || ref.name || "sketch-finished.png",
            model: sketchModel,
            modelLabel: currentLlmModel ? `Sketch · ${formatModelLabel(currentLlmModel)}` : "Codex Sketch",
            requestedModel: sketchModel,
            reportedModel: null,
            provider: "Codex Sketch",
            tool: "codex_sketch",
            operation: "sketch",
            prompt: nonEmptyString(args?.name) ?? lastHumanUserPrompt,
            quality: null,
            requestedSize: null,
            background: null,
            original: null,
            sessionId,
            seq,
            time,
            isInherited,
          });
        }
        continue;
      }

      // 4. Generic / MCP / third-party image generation tools
      if (toolName && !NON_GENERATION_TOOLS.has(toolName) && GENERIC_IMAGE_GEN_TOOL_RE.test(toolName)) {
        const refs = extractImageRefsFromContent(msg.content);
        if (refs.length === 0) continue;
        const reportedModel = nonEmptyString(meta?.reportedModel) ?? nonEmptyString(meta?.model) ?? null;
        const requestedModel = nonEmptyString(meta?.requestedModel) ?? nonEmptyString(args?.model) ?? toolName;
        const effectiveModel = reportedModel || requestedModel;
        for (let idx = 0; idx < refs.length; idx++) {
          const ref = refs[idx];
          extracted.push({
            id: `${sessionId}:${seq}:${idx}:${ref.attachmentId}`,
            attachmentId: ref.attachmentId,
            ref,
            mediaType: ref.mediaType,
            bytes: ref.bytes,
            width: ref.width,
            height: ref.height,
            name: ref.name || `${toolName}-${idx + 1}.png`,
            model: effectiveModel,
            modelLabel: formatModelLabel(effectiveModel),
            requestedModel,
            reportedModel,
            provider: inferProvider(toolName, effectiveModel, undefined),
            tool: toolName,
            operation: "generate",
            prompt:
              nonEmptyString(args?.prompt) ??
              nonEmptyString(args?.text) ??
              nonEmptyString(args?.description) ??
              lastHumanUserPrompt,
            quality: nonEmptyString(args?.quality) ?? null,
            requestedSize: nonEmptyString(args?.size) ?? null,
            background: null,
            original: null,
            sessionId,
            seq,
            time,
            isInherited,
          });
        }
      }
    }
  }

  const resolvedTitle = sessionTitle || firstUserText || sessionId;
  for (const item of extracted) {
    item.sessionTitle = resolvedTitle;
    item.cwd = header?.cwd ?? null;
  }

  return {
    sessionTitle: resolvedTitle,
    cwd: header?.cwd ?? null,
    createdAt: header?.createdAt ?? 0,
    items: extracted,
  };
}

async function runWithConcurrency(items, concurrency, worker) {
  let index = 0;
  const limit = Math.max(1, Math.min(concurrency, items.length));
  const workers = [];
  for (let i = 0; i < limit; i++) {
    workers.push(
      (async () => {
        while (index < items.length) {
          const current = items[index++];
          await worker(current);
        }
      })()
    );
  }
  await Promise.all(workers);
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function extensionForMediaType(mediaType) {
  switch (mediaType) {
    case "image/png":
      return "png";
    case "image/jpeg":
      return "jpg";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "png";
  }
}

function safeDownloadFilename(item) {
  const ext = extensionForMediaType(item.mediaType);
  const rawBase = (item.modelLabel || item.model || "image")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const shortHash = item.attachmentId.slice(7, 15);
  return `${rawBase || "dshm-image"}-${shortHash}.${ext}`;
}

export function apply(ctx) {
  const sessionCache = new Map();
  const itemByAttachmentId = new Map();
  let lastScannedAt = 0;
  let inFlightScan = null;
  let currentSettings = { ...DEFAULT_SETTINGS };
  let settingsLoaded = false;
  const settingsPath = join(resolveDshHomeDir(), "storages", "dsh-image-gallery", "settings.json");

  // ── Persistent per-session image index ──────────────────────────────
  // Parsing every session log on each launch is the dominant cost. Keep the
  // parsed result per session on disk, keyed by the session's own change token.
  const INDEX_CACHE_VERSION = 1;
  const indexPath = join(resolveDshHomeDir(), "storages", "dsh-image-gallery", "session-index.json");
  const THUMB_MAX_EDGE = 640;
  const THUMB_MAX_BYTES = 400 * 1024;
  const THUMB_TARGET_BYTES = 160 * 1024;
  let indexLoaded = false;
  let indexDirty = false;
  let indexSaveTimer = null;

  async function loadIndexCache() {
    if (indexLoaded) return;
    indexLoaded = true;
    try {
      const raw = await readFile(indexPath, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed?.version !== INDEX_CACHE_VERSION || !isRecord(parsed.sessions)) return;
      for (const [id, entry] of Object.entries(parsed.sessions)) {
        if (!isRecord(entry) || typeof entry.cacheKey !== "string" || !Array.isArray(entry.items)) continue;
        sessionCache.set(id, {
          cacheKey: entry.cacheKey,
          sessionTitle: typeof entry.sessionTitle === "string" ? entry.sessionTitle : id,
          cwd: typeof entry.cwd === "string" ? entry.cwd : null,
          createdAt: Number.isFinite(entry.createdAt) ? entry.createdAt : 0,
          items: entry.items,
        });
      }
    } catch {
      // First run, or an unreadable/older cache: fall back to a full scan.
    }
  }

  function scheduleSaveIndex() {
    indexDirty = true;
    if (indexSaveTimer) return;
    indexSaveTimer = setTimeout(() => {
      indexSaveTimer = null;
      void flushIndexCache();
    }, 1500);
    if (typeof indexSaveTimer?.unref === "function") indexSaveTimer.unref();
  }

  async function flushIndexCache() {
    if (!indexDirty) return;
    indexDirty = false;
    const sessions = {};
    for (const [id, entry] of sessionCache) {
      sessions[id] = {
        cacheKey: entry.cacheKey,
        sessionTitle: entry.sessionTitle ?? id,
        cwd: entry.cwd ?? null,
        createdAt: entry.createdAt ?? 0,
        items: entry.items ?? [],
      };
    }
    try {
      await mkdir(dirname(indexPath), { recursive: true });
      const tmpPath = `${indexPath}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
      await writeFile(tmpPath, JSON.stringify({ version: INDEX_CACHE_VERSION, savedAt: Date.now(), sessions }), "utf8");
      await rename(tmpPath, indexPath);
    } catch (err) {
      ctx.logger?.warn?.(`[dsh-image-gallery] index cache write failed: ${String(err)}`);
    }
  }

  async function loadSettings() {
    if (settingsLoaded) return currentSettings;
    try {
      const text = await readFile(settingsPath, "utf8");
      currentSettings = normalizeSettings(JSON.parse(text), DEFAULT_SETTINGS);
    } catch {
      currentSettings = { ...DEFAULT_SETTINGS };
    }
    settingsLoaded = true;
    return currentSettings;
  }

  async function saveSettings(patch, reset = false) {
    const base = reset ? DEFAULT_SETTINGS : await loadSettings();
    const next = normalizeSettings(patch, base);
    await mkdir(dirname(settingsPath), { recursive: true });
    const tmpPath = `${settingsPath}.${Date.now()}.${Math.random().toString(16).slice(2)}.tmp`;
    await writeFile(tmpPath, `${JSON.stringify(next, null, 2)}\n`, "utf8");
    await rename(tmpPath, settingsPath);
    currentSettings = next;
    settingsLoaded = true;
    return currentSettings;
  }

  ctx.inject(["settings"], (settingsCtx) => {
    settingsCtx.effect(
      () => settingsCtx.settings.configure({ auto: false }, ctx.fiber),
      "dsh-image-gallery: settings policy"
    );
  });

  async function scanGallery(force = false) {
    if (inFlightScan && !force) return inFlightScan;

    const task = (async () => {
      await loadIndexCache();
      let mutated = false;
      const settings = await loadSettings();
      const sessionsService = ctx.get("sessions");
      const persistenceService = ctx.get("sessionPersistence");
      const defaults = {
        antigravityImageModel: readAntigravityDefaultModel(ctx),
      };

      const liveSessions = new Map();
      if (sessionsService && typeof sessionsService.list === "function") {
        for (const s of sessionsService.list()) {
          if (s && typeof s.id === "string") {
            liveSessions.set(s.id, s);
          }
        }
      }

      const persistedMap = new Map();
      if (persistenceService && typeof persistenceService.list === "function") {
        try {
          const snapshots = await persistenceService.list();
          for (const snap of snapshots) {
            if (snap?.header?.id) {
              persistedMap.set(snap.header.id, snap);
            }
          }
        } catch (err) {
          ctx.logger?.warn?.(`[dsh-image-gallery] sessionPersistence.list failed: ${String(err)}`);
        }
      }

      const allIds = new Set([...liveSessions.keys(), ...persistedMap.keys()]);

      // Prune deleted sessions from cache
      for (const cachedId of sessionCache.keys()) {
        if (!allIds.has(cachedId)) {
          sessionCache.delete(cachedId);
          mutated = true;
        }
      }

      const pendingPersisted = [];
      for (const id of allIds) {
        const live = liveSessions.get(id);
        if (live) {
          const cacheKey = `live:${live.seq}`;
          const cached = sessionCache.get(id);
          if (!force && cached && cached.cacheKey === cacheKey) continue;
          try {
            let events = live.snapshotEvents();
            if ((!events || events.length === 0) && typeof live.readEvents === "function") {
              const readResult = await live.readEvents();
              events = readResult?.events ?? events;
            }
            const parsed = extractGeneratedImagesFromEvents(
              id,
              live.header,
              events,
              live.inheritedEventCount ?? 0,
              defaults
            );
            sessionCache.set(id, { cacheKey, ...parsed });
            mutated = true;
          } catch (err) {
            ctx.logger?.warn?.(`[dsh-image-gallery] live session scan failed (${id}): ${String(err)}`);
          }
          continue;
        }

        const snap = persistedMap.get(id);
        if (!snap) continue;
        if (snap.formatStatus === "migration-required") continue;

        const cacheKey = `persisted:${String(snap.revision ?? "")}:${snap.eventCount ?? ""}:${snap.sizeBytes ?? ""}`;
        const cached = sessionCache.get(id);
        if (!force && cached && cached.cacheKey === cacheKey) continue;
        pendingPersisted.push({ id, snap, cacheKey });
      }

      if (pendingPersisted.length > 0 && persistenceService && typeof persistenceService.open === "function") {
        await runWithConcurrency(pendingPersisted, 6, async ({ id, snap, cacheKey }) => {
          let handle;
          try {
            handle = await persistenceService.open(id, "read");
            const readResult = await handle.read();
            const parsed = extractGeneratedImagesFromEvents(
              id,
              handle.header ?? snap.header,
              readResult?.events ?? [],
              handle.inheritedEventCount ?? 0,
              defaults
            );
            sessionCache.set(id, { cacheKey, ...parsed });
            mutated = true;
          } catch (err) {
            ctx.logger?.warn?.(`[dsh-image-gallery] persisted session scan failed (${id}): ${String(err)}`);
            sessionCache.set(id, {
              cacheKey,
              sessionTitle: id,
              cwd: snap.header?.cwd ?? null,
              createdAt: snap.header?.createdAt ?? 0,
              items: [],
            });
            mutated = true;
          } finally {
            if (handle && typeof handle.close === "function") {
              await handle.close().catch(() => {});
            }
          }
        });
      }

      // Deduplicate by attachmentId across forked/cloned sessions, preferring original (non-inherited) entries.
      const deduped = new Map();
      for (const entry of sessionCache.values()) {
        for (const item of entry.items) {
          const existing = deduped.get(item.attachmentId);
          if (!existing) {
            deduped.set(item.attachmentId, item);
            continue;
          }
          const replace =
            (existing.isInherited && !item.isInherited) ||
            (existing.isInherited === item.isInherited &&
              ((!existing.prompt && item.prompt) ||
                (!existing.original && item.original) ||
                (item.time > 0 && (existing.time <= 0 || item.time < existing.time))));
          if (replace) {
            deduped.set(item.attachmentId, item);
          }
        }
      }

      itemByAttachmentId.clear();
      const allSorted = [...deduped.values()].sort((a, b) => (b.time - a.time) || b.seq - a.seq);
      for (const item of allSorted) {
        itemByAttachmentId.set(item.attachmentId, item);
      }
      const items = allSorted.filter((item) => {
        if (!settings.includeSketch && (item.tool === "codex_sketch" || item.operation === "sketch")) {
          return false;
        }
        if (!settings.includeAssistantImages && item.tool === "assistant") {
          return false;
        }
        return true;
      });
      const modelCounts = new Map();
      let totalBytes = 0;

      const publicItems = items.map((item) => {
        totalBytes += item.bytes || 0;
        const mKey = item.model;
        const prev = modelCounts.get(mKey);
        if (prev) {
          prev.count += 1;
        } else {
          modelCounts.set(mKey, {
            id: item.model,
            label: item.modelLabel,
            provider: item.provider,
            count: 1,
          });
        }

        return {
          id: item.id,
          attachmentId: item.attachmentId,
          mediaType: item.mediaType,
          bytes: item.bytes,
          width: item.width,
          height: item.height,
          name: item.name,
          model: item.model,
          modelLabel: item.modelLabel,
          requestedModel: item.requestedModel,
          reportedModel: item.reportedModel,
          provider: item.provider,
          tool: item.tool,
          operation: item.operation,
          prompt: item.prompt,
          quality: item.quality,
          requestedSize: item.requestedSize,
          background: item.background,
          hasOriginal: item.original !== null,
          sessionId: item.sessionId,
          sessionTitle: item.sessionTitle,
          cwd: item.cwd,
          seq: item.seq,
          time: item.time,
        };
      });

      const models = [...modelCounts.values()].sort(
        (a, b) => b.count - a.count || a.label.localeCompare(b.label)
      );

      lastScannedAt = Date.now();
      return {
        ok: true,
        items: publicItems,
        models,
        settings,
        stats: {
          totalImages: publicItems.length,
          totalModels: models.length,
          scannedSessions: allIds.size,
          totalBytes,
          scannedAt: lastScannedAt,
        },
      };
    })();

    inFlightScan = task;
    try {
      const result = await task;
      if (result && typeof result === "object") {
        scheduleSaveIndex();
      }
      return result;
    } finally {
      if (inFlightScan === task) {
        inFlightScan = null;
      }
    }
  }

  async function readOriginalCodexImage(item) {
    if (!item?.original?.assetId || !CODEX_ORIGINAL_ID_RE.test(item.original.assetId)) {
      return undefined;
    }
    const assetId = item.original.assetId;
    const dshHome = resolveDshHomeDir();
    const candidates = [
      join(dshHome, "dsh-codex-subscription", "images", "v1", assetId.slice(4, 6), assetId, "original"),
      join(dshHome, "codex-generated-images", assetId.slice(4, 6), assetId, "original"),
    ];
    for (const filePath of candidates) {
      try {
        const info = await stat(filePath);
        if (info.isFile() && info.size > 0) {
          const data = await readFile(filePath);
          return {
            data,
            mediaType: item.original.mediaType || item.mediaType,
          };
        }
      } catch {
        // try next candidate
      }
    }
    return undefined;
  }

  async function handleImageRequest(request) {
    const url = new URL(request.url, "http://dsh.invalid");
    const attachmentId = url.searchParams.get("id") || "";
    if (!ATTACHMENT_ID_RE.test(attachmentId)) {
      return new Response("Invalid attachment id", { status: 400 });
    }

    let item = itemByAttachmentId.get(attachmentId);
    if (!item) {
      await scanGallery(false);
      item = itemByAttachmentId.get(attachmentId);
    }
    if (!item) {
      return new Response("Image not found", { status: 404 });
    }

    const wantDownload = url.searchParams.get("download") === "1";
    const wantOriginal = url.searchParams.get("original") === "1";
    const wantThumb = !wantDownload && !wantOriginal && url.searchParams.get("thumb") === "1";

    let data;
    let mediaType = item.mediaType;

    if (wantOriginal && item.original) {
      const orig = await readOriginalCodexImage(item);
      if (orig) {
        data = orig.data;
        mediaType = orig.mediaType;
      }
    }

    // Grid thumbnails: let the host downscale instead of shipping the full raster.
    if (!data && wantThumb) {
      const attachments = ctx.get("attachments");
      if (attachments && typeof attachments.readImageRequest === "function") {
        try {
          const variant = await attachments.readImageRequest(item.ref, {
            width: THUMB_MAX_EDGE,
            height: THUMB_MAX_EDGE,
            maxImageBytes: THUMB_MAX_BYTES,
            imageTargetBytes: THUMB_TARGET_BYTES,
          });
          data = variant.data;
          mediaType = variant.mediaType || mediaType;
        } catch {
          // Fall through to the normalized full image.
        }
      }
    }

    if (!data) {
      const attachments = ctx.get("attachments");
      if (attachments && typeof attachments.readImage === "function") {
        try {
          const stored = await attachments.readImage(item.ref);
          data = stored.data;
          mediaType = stored.ref?.mediaType || mediaType;
        } catch (err) {
          // Fallback to direct host path if attachment metadata differed slightly
          try {
            const hostPath = attachments.imageHostPath?.(item.ref);
            if (typeof hostPath === "string" && hostPath.length > 0) {
              data = await readFile(hostPath);
            }
          } catch {
            ctx.logger?.warn?.(
              `[dsh-image-gallery] failed to read image ${attachmentId}: ${String(err)}`
            );
          }
        }
      }
    }

    if (!data) {
      return new Response("Image file unavailable", { status: 404 });
    }

    const headers = new Headers({
      "content-type": mediaType || "image/png",
      "content-length": String(data.byteLength),
      "cache-control": "private, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    });

    if (wantDownload) {
      headers.set("content-disposition", `attachment; filename="${safeDownloadFilename(item)}"`);
    }

    if (request.method === "HEAD") {
      return new Response(null, { status: 200, headers });
    }
    return new Response(data, { status: 200, headers });
  }

  ctx.inject(["connection"], (scope) => {
    const connection = scope.connection;
    if (!connection?.fetch?.register) return;

    scope.effect(
      () =>
        connection.fetch.register({
          path: HEALTH_ROUTE,
          methods: ["GET"],
          requestBody: "buffered",
          fetch: async () =>
            jsonResponse({
              ok: true,
              plugin: name,
              cachedSessions: sessionCache.size,
              indexedImages: itemByAttachmentId.size,
              lastScannedAt,
            }),
        }),
      "dsh-image-gallery: health route"
    );

    scope.effect(
      () =>
        connection.fetch.register({
          path: LIST_ROUTE,
          methods: ["GET"],
          requestBody: "buffered",
          fetch: async (request) => {
            try {
              const url = new URL(request.url, "http://dsh.invalid");
              const force = url.searchParams.get("refresh") === "1";
              const result = await scanGallery(force);
              return jsonResponse(result);
            } catch (err) {
              ctx.logger?.error?.(`[dsh-image-gallery] list failed: ${String(err)}`);
              return jsonResponse(
                { ok: false, error: err instanceof Error ? err.message : String(err) },
                500
              );
            }
          },
        }),
      "dsh-image-gallery: list route"
    );

    scope.effect(
      () =>
        connection.fetch.register({
          path: SETTINGS_ROUTE,
          methods: ["GET", "POST"],
          requestBody: "buffered",
          fetch: async (request) => {
            try {
              if (request.method === "GET") {
                const settings = await loadSettings();
                return jsonResponse({ ok: true, settings, defaults: DEFAULT_SETTINGS });
              }
              const rawText = await request.text();
              let body = {};
              if (rawText.trim() !== "") {
                try {
                  body = JSON.parse(rawText);
                } catch {
                  return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
                }
              }
              const reset = isRecord(body) && body.reset === true;
              const patch = isRecord(body) && isRecord(body.settings) ? body.settings : body;
              const settings = await saveSettings(reset ? {} : patch, reset);
              return jsonResponse({ ok: true, settings, defaults: DEFAULT_SETTINGS });
            } catch (err) {
              ctx.logger?.error?.(`[dsh-image-gallery] settings route failed: ${String(err)}`);
              return jsonResponse(
                { ok: false, error: err instanceof Error ? err.message : String(err) },
                500
              );
            }
          },
        }),
      "dsh-image-gallery: settings route"
    );

    scope.effect(
      () =>
        connection.fetch.register({
          path: IMAGE_ROUTE,
          methods: ["GET", "HEAD"],
          requestBody: "buffered",
          fetch: async (request) => {
            try {
              return await handleImageRequest(request);
            } catch (err) {
              ctx.logger?.error?.(`[dsh-image-gallery] image read failed: ${String(err)}`);
              return new Response("Internal error", { status: 500 });
            }
          },
        }),
      "dsh-image-gallery: image route"
    );
  });

  ctx.effect(() => () => {
    void flushIndexCache();
    sessionCache.clear();
    itemByAttachmentId.clear();
  }, "dsh-image-gallery: cleanup");
}
