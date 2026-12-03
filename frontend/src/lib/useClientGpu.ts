"use client";

import { useEffect, useState } from "react";

export type GpuKind = "dedicated" | "integrated" | "software" | "unavailable";

export interface ClientGpuInfo {
  fullName: string;
  shortName: string;
  secondaryName?: string;
  kind: GpuKind;
  kindLabel: string;
  hasHardwareGpu: boolean;
  source: "webgl" | "webgpu" | "unavailable";
}

let cachedClientGpu: ClientGpuInfo | null = null;

function cleanRendererName(raw: string): string {
  let s = raw.trim();

  const angleMatch = s.match(/^ANGLE\s*\((.+)\)$/i);
  if (angleMatch) {
    const parts = angleMatch[1].split(",").map((p) => p.trim());
    let candidate = parts.length >= 2 ? parts[1] : parts[0];
    candidate = candidate.replace(/^ANGLE Metal Renderer:\s*/i, "");
    candidate = candidate.replace(/\s*\(0x[0-9a-fA-F]+\)/g, "");
    candidate = candidate.replace(/\s+Direct3D\d+.*$/i, "");
    candidate = candidate.replace(/\s+OpenGL.*$/i, "");
    candidate = candidate.replace(/\s+Vulkan.*$/i, "");
    s = candidate.trim();
  }

  return s;
}

function isSoftwareRenderer(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    !lower ||
    lower.includes("swiftshader") ||
    lower.includes("llvmpipe") ||
    lower.includes("softpipe") ||
    lower.includes("software") ||
    lower.includes("microsoft basic") ||
    lower === "webgl" ||
    lower === "unavailable"
  );
}

function classifyGpuKind(name: string): GpuKind {
  if (isSoftwareRenderer(name)) return "software";
  const lower = name.toLowerCase();

  // Dedicated GPU families
  if (
    /\b(rtx|gtx|geforce|quadro|titan|tesla|radeon\s+rx|radeon\s+pro|rx\s*\d{3,4}|arc\s+a\d{3}|intel\s+arc)\b/i.test(
      lower
    )
  ) {
    return "dedicated";
  }

  // Known integrated / mobile SoC GPUs (Intel UHD/Iris, AMD APU Radeon Graphics/Vega, Apple Silicon, Adreno, Mali)
  if (
    /\b(uhd|iris|hd graphics|radeon\(tm\)\s*graphics|radeon\s+graphics|vega|apple\s+m\d|apple\s+gpu|adreno|mali|powervr|xclipse)\b/i.test(
      lower
    )
  ) {
    return "integrated";
  }

  // Fallback heuristics by vendor
  if (lower.includes("nvidia")) return "dedicated";
  if (lower.includes("intel") || lower.includes("apple")) return "integrated";
  return "integrated";
}

function getKindLabel(kind: GpuKind): string {
  switch (kind) {
    case "dedicated":
      return "Dedicated GPU";
    case "integrated":
      return "Integrated GPU";
    case "software":
      return "Software Renderer";
    default:
      return "Unavailable";
  }
}

function shortenGpuName(fullName: string): string {
  return fullName
    .replace(/^NVIDIA\s+GeForce\s+/i, "")
    .replace(/^AMD\s+Radeon\(TM\)\s+/i, "Radeon ")
    .replace(/^AMD\s+Radeon\s+/i, "Radeon ")
    .replace(/^Intel\(R\)\s+/i, "Intel ")
    .replace(/\s+Laptop\s+GPU$/i, " Laptop")
    .replace(/\s+Graphics$/i, "")
    .trim();
}

function probeWebGL(powerPreference: "high-performance" | "low-power"): ClientGpuInfo | null {
  if (typeof document === "undefined") return null;
  try {
    const canvas = document.createElement("canvas");
    const opts: WebGLContextAttributes = { powerPreference };
    const gl =
      (canvas.getContext("webgl2", opts) as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl", opts) as WebGLRenderingContext | null);
    if (!gl) return null;

    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const rawRenderer = ext
      ? (gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) as string | null)
      : (gl.getParameter(gl.RENDERER) as string | null);

    if (!rawRenderer) return null;
    const cleaned = cleanRendererName(rawRenderer);
    if (!cleaned) return null;

    const kind = classifyGpuKind(cleaned);
    const hardware = kind === "dedicated" || kind === "integrated";
    return {
      fullName: cleaned,
      shortName: hardware ? shortenGpuName(cleaned) : "Software Renderer",
      kind,
      kindLabel: getKindLabel(kind),
      hasHardwareGpu: hardware,
      source: "webgl",
    };
  } catch {
    return null;
  }
}

async function probeWebGPU(
  powerPreference: "high-performance" | "low-power"
): Promise<ClientGpuInfo | null> {
  if (typeof navigator === "undefined") return null;
  const gpu = (
    navigator as Navigator & {
      gpu?: { requestAdapter: (opts?: { powerPreference?: string }) => Promise<any> };
    }
  ).gpu;
  if (!gpu) return null;
  try {
    const adapter = await gpu.requestAdapter({ powerPreference });
    if (!adapter) return null;
    const info =
      adapter.info || (adapter.requestAdapterInfo ? await adapter.requestAdapterInfo() : null);
    if (!info) return null;
    const label = [info.vendor, info.description || info.architecture || info.device]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (!label) return null;
    const kind: GpuKind = adapter.isFallbackAdapter ? "software" : classifyGpuKind(label);
    const hardware = kind === "dedicated" || kind === "integrated";
    return {
      fullName: label,
      shortName: hardware ? shortenGpuName(label) : "Software Renderer",
      kind,
      kindLabel: getKindLabel(kind),
      hasHardwareGpu: hardware,
      source: "webgpu",
    };
  } catch {
    return null;
  }
}

function pickPrimaryAndSecondary(candidates: (ClientGpuInfo | null)[]): ClientGpuInfo {
  const valid = candidates.filter((c): c is ClientGpuInfo => Boolean(c && c.hasHardwareGpu));
  if (valid.length === 0) {
    const sw = candidates.find((c) => c !== null);
    return (
      sw || {
        fullName: "Browser-Restricted / None",
        shortName: "No GPU",
        kind: "unavailable",
        kindLabel: "Unavailable",
        hasHardwareGpu: false,
        source: "unavailable",
      }
    );
  }

  // Prefer dedicated GPU as primary if present, otherwise first integrated GPU
  const dedicated = valid.find((c) => c.kind === "dedicated");
  const primary = dedicated || valid[0];
  const secondary = valid.find(
    (c) => c.fullName.toLowerCase() !== primary.fullName.toLowerCase()
  );

  return secondary ? { ...primary, secondaryName: secondary.fullName } : primary;
}

export function useClientGpu(): ClientGpuInfo | null {
  const [gpuInfo, setGpuInfo] = useState<ClientGpuInfo | null>(cachedClientGpu);

  useEffect(() => {
    if (cachedClientGpu) {
      setGpuInfo(cachedClientGpu);
      return;
    }

    let cancelled = false;
    const webglHigh = probeWebGL("high-performance");
    const webglLow = probeWebGL("low-power");

    // Probe WebGPU asynchronously as well in case WebGL is masked or only exposes iGPU
    Promise.all([probeWebGPU("high-performance"), probeWebGPU("low-power")]).then(
      ([webgpuHigh, webgpuLow]) => {
        if (cancelled) return;
        const resolved = pickPrimaryAndSecondary([webglHigh, webgpuHigh, webglLow, webgpuLow]);
        cachedClientGpu = resolved;
        setGpuInfo(resolved);
      }
    );

    return () => {
      cancelled = true;
    };
  }, []);

  return gpuInfo;
}
