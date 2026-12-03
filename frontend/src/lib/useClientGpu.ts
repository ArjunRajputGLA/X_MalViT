"use client";

import { useEffect, useState } from "react";

export interface ClientGpuInfo {
  fullName: string;
  shortName: string;
  hasHardwareGpu: boolean;
  source: "webgl" | "webgpu" | "unavailable";
}

let cachedClientGpu: ClientGpuInfo | null = null;

function cleanRendererName(raw: string): string {
  let s = raw.trim();

  // Unwrap Chromium ANGLE strings:
  // "ANGLE (NVIDIA, NVIDIA GeForce RTX 4050 Laptop GPU (0x000028E1) Direct3D11 vs_5_0 ps_5_0, D3D11)"
  // "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)"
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

function probeWebGL(): ClientGpuInfo | null {
  if (typeof document === "undefined") return null;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return null;

    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const rawRenderer = ext
      ? (gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) as string | null)
      : (gl.getParameter(gl.RENDERER) as string | null);

    if (!rawRenderer) return null;
    const cleaned = cleanRendererName(rawRenderer);
    if (!cleaned) return null;

    const hardware = !isSoftwareRenderer(cleaned);
    return {
      fullName: cleaned,
      shortName: hardware ? shortenGpuName(cleaned) : "Software Renderer",
      hasHardwareGpu: hardware,
      source: "webgl",
    };
  } catch {
    return null;
  }
}

async function probeWebGPU(): Promise<ClientGpuInfo | null> {
  if (typeof navigator === "undefined") return null;
  const gpu = (navigator as Navigator & { gpu?: { requestAdapter: () => Promise<any> } }).gpu;
  if (!gpu) return null;
  try {
    const adapter = await gpu.requestAdapter();
    if (!adapter) return null;
    const info = adapter.info || (adapter.requestAdapterInfo ? await adapter.requestAdapterInfo() : null);
    if (!info) return null;
    const label = [info.vendor, info.description || info.architecture || info.device]
      .filter(Boolean)
      .join(" ")
      .trim();
    if (!label) return null;
    const hardware = !isSoftwareRenderer(label) && !adapter.isFallbackAdapter;
    return {
      fullName: label,
      shortName: hardware ? shortenGpuName(label) : "Software Renderer",
      hasHardwareGpu: hardware,
      source: "webgpu",
    };
  } catch {
    return null;
  }
}

export function useClientGpu(): ClientGpuInfo | null {
  const [gpuInfo, setGpuInfo] = useState<ClientGpuInfo | null>(cachedClientGpu);

  useEffect(() => {
    if (cachedClientGpu) {
      setGpuInfo(cachedClientGpu);
      return;
    }

    let cancelled = false;
    const webglInfo = probeWebGL();
    if (webglInfo && webglInfo.hasHardwareGpu) {
      cachedClientGpu = webglInfo;
      setGpuInfo(webglInfo);
      return;
    }

    probeWebGPU().then((webgpuInfo) => {
      if (cancelled) return;
      const resolved: ClientGpuInfo =
        (webgpuInfo && webgpuInfo.hasHardwareGpu ? webgpuInfo : webglInfo) || {
          fullName: "Browser-Restricted / None",
          shortName: "No GPU",
          hasHardwareGpu: false,
          source: "unavailable",
        };
      cachedClientGpu = resolved;
      setGpuInfo(resolved);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return gpuInfo;
}
