"use client";

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Zap, 
  Cpu, 
  Layers, 
  FileCheck,
  Sparkles,
  ChevronRight,
  Database,
  Server,
  FileCode2,
  Binary,
  LayoutGrid,
  Flame
} from "lucide-react";
import { motion } from "framer-motion";
import { ModuleKey } from "@/components/SidebarNav";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { AnimatedBar } from "@/components/ui/AnimatedBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { Card } from "@/components/ui/card";
import { useClientGpu } from "@/lib/useClientGpu";

interface Module1ExecutiveProps {
  onNavigate?: (module: ModuleKey) => void;
}

const PIPELINE_STAGES = [
  {
    step: 1,
    title: "Raw Binary",
    desc: "Executable PE byte stream",
    icon: FileCode2,
  },
  {
    step: 2,
    title: "Byte Stream",
    monoPrefix: "0x00-0xFF",
    desc: " 8-bit unsigned mapping",
    icon: Binary,
  },
  {
    step: 3,
    title: "2D Reshape",
    desc: "Fixed-width assembly grid",
    icon: LayoutGrid,
  },
  {
    step: 4,
    title: "224x224 ViT",
    desc: "Multi-head self-attention",
    icon: Layers,
  },
  {
    step: 5,
    title: "Grad-CAM XAI",
    desc: "Patch & byte-offset attribution",
    icon: Flame,
  },
];

export const Module1Executive: React.FC<Module1ExecutiveProps> = ({ onNavigate }) => {
  const [overview, setOverview] = useState<any>(null);
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const clientGpu = useClientGpu();

  useEffect(() => {
    fetch("/api/dataset/overview")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => setOverview(d))
      .catch((err) => console.error("Error loading overview:", err));

    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => setSystemStatus(d))
      .catch((err) => console.error("Error loading status:", err));
  }, []);

  const totalSamples = overview?.total_benchmark_samples || 9339;
  const topFamilies = (overview?.distribution || [])
    .slice()
    .sort((a: any, b: any) => b.samples - a.samples)
    .slice(0, 5);

  const accuracyFormatted =
    typeof systemStatus?.checkpoint_accuracy === "number"
      ? `${(systemStatus.checkpoint_accuracy * 100).toFixed(2)}%`
      : "98.77%";
  const accuracyPctValue =
    typeof systemStatus?.checkpoint_accuracy === "number"
      ? `${(systemStatus.checkpoint_accuracy * 100).toFixed(1)}%`
      : "98.8%";
  const accuracySubtext =
    typeof systemStatus?.checkpoint_accuracy === "number"
      ? `Live checkpoint${systemStatus.checkpoint_epoch ? ` (Ep ${systemStatus.checkpoint_epoch})` : ""} • Paper: 98.77%`
      : "+2.83% Macro-F1 over ResNet-18 (Paper)";

  return (
    <div className="space-y-6">
      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {/* Card 1: Accuracy */}
        <Card className="group relative overflow-hidden p-6 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-ok to-cyan" />
          <div className="flex items-center justify-between text-muted text-[13px] font-medium">
            <span>{typeof systemStatus?.checkpoint_accuracy === "number" ? "Live Checkpoint Accuracy" : "Paper Optimal Accuracy"}</span>
            <span className="w-8 h-8 rounded-tile bg-ok-soft text-ok-ink flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-[40px] leading-[1.2] font-semibold text-ink tabular-nums">
              <AnimatedNumber value={accuracyFormatted} />
            </div>
            <div className="text-[13px] font-medium text-ok-ink mt-1.5 flex items-center gap-1 tabular-nums">
              <span>{accuracySubtext}</span>
            </div>
          </div>
        </Card>

        {/* Card 2: Threat Families */}
        <Card className="group relative overflow-hidden p-6 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-violet to-indigo" />
          <div className="flex items-center justify-between text-muted text-[13px] font-medium">
            <span>Threat Families</span>
            <span className="w-8 h-8 rounded-tile bg-violet-soft text-violet-ink flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105">
              <Database className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-[40px] leading-[1.2] font-semibold text-ink tabular-nums">
              <AnimatedNumber value={overview?.total_families || 25} />
            </div>
            <div className="text-[13px] text-muted mt-1.5 tabular-nums">
              <AnimatedNumber value={totalSamples} useGrouping /> Malimg binaries (7 categories)
            </div>
          </div>
        </Card>

        {/* Card 3: Inference Latency */}
        <Card className="group relative overflow-hidden p-6 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-cyan to-accent" />
          <div className="flex items-center justify-between text-muted text-[13px] font-medium">
            <span>Paper GPU Latency</span>
            <span className="w-8 h-8 rounded-tile bg-cyan-soft text-cyan-ink flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105">
              <Zap className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-[40px] leading-[1.2] font-semibold text-ink tabular-nums">
              <AnimatedNumber value="3.79 ms" />
            </div>
            <div className="text-[13px] text-muted mt-1.5 tabular-nums">
              3.4–3.8 ms on RTX 4050 (Paper Table II)
            </div>
          </div>
        </Card>

        {/* Card 4: Parameters */}
        <Card className="group relative overflow-hidden p-6 flex flex-col justify-between">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-indigo to-accent" />
          <div className="flex items-center justify-between text-muted text-[13px] font-medium">
            <span>Model Footprint</span>
            <span className="w-8 h-8 rounded-tile bg-indigo-soft text-indigo-ink flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105">
              <Cpu className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <div className="text-[40px] leading-[1.2] font-semibold text-ink tabular-nums">
              <AnimatedNumber value={systemStatus?.parameters ? systemStatus.parameters.replace(" Million", " M") : "1.44 M"} />
            </div>
            <div className="text-[13px] text-muted mt-1.5 tabular-nums">
              {systemStatus?.num_layers || 3}-layer ViT • 0.32 GMACs (14×14 patches)
            </div>
          </div>
        </Card>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column (2 Cols) */}
        <div className="xl:col-span-2 min-w-0 space-y-6">
          {/* Autonomous Threat Pipeline */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-[16px] leading-[1.2] font-semibold text-ink">
                  Autonomous Threat Pipeline
                </h3>
                <p className="text-[13px] leading-[1.5] text-muted mt-1">
                  End-to-end static visual architecture without sandbox dynamic execution
                </p>
              </div>
              <span className="text-[12px] font-medium px-2.5 py-1 rounded-chip bg-surface-2 border border-line text-muted tabular-nums flex-shrink-0">
                5 Stages
              </span>
            </div>

            {/* Connected 5-stage sequence: horizontal on sm+, vertical on mobile */}
            <div className="relative">
              {/* Desktop horizontal track + drawing line */}
              <div className="hidden sm:block absolute top-[15px] left-[10%] right-[10%] h-[2px] bg-line z-0" />
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                style={{ transformOrigin: "left center" }}
                className="hidden sm:block absolute top-[15px] left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-accent via-cyan to-ok z-0"
              />

              {/* Mobile vertical track + drawing line */}
              <div className="sm:hidden absolute left-[15px] top-4 bottom-6 w-[2px] bg-line z-0" />
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                style={{ transformOrigin: "center top" }}
                className="sm:hidden absolute left-[15px] top-4 bottom-6 w-[2px] bg-gradient-to-b from-accent via-cyan to-ok z-0"
              />

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 sm:gap-3 relative z-10">
                {PIPELINE_STAGES.map((stage, idx) => {
                  const Icon = stage.icon;
                  const stageColors = [
                    { bg: "var(--accent-soft)", fg: "var(--accent)", border: "var(--accent)" },
                    { bg: "var(--indigo-soft)", fg: "var(--indigo-ink)", border: "var(--indigo)" },
                    { bg: "var(--cyan-soft)", fg: "var(--cyan-ink)", border: "var(--cyan)" },
                    { bg: "var(--violet-soft)", fg: "var(--violet-ink)", border: "var(--violet)" },
                    { bg: "var(--ok-soft)", fg: "var(--ok-ink)", border: "var(--ok)" },
                  ][idx] || { bg: "var(--accent-soft)", fg: "var(--accent)", border: "var(--accent)" };
                  return (
                    <div
                      key={stage.step}
                      className="group flex sm:flex-col items-start sm:items-center sm:text-center gap-3.5 sm:gap-2.5"
                    >
                      <div className="w-8 h-8 rounded-full bg-surface ring-2 ring-surface flex-shrink-0 transition-transform duration-200 group-hover:scale-110">
                        <motion.div
                          initial={{
                            backgroundColor: "var(--surface-2)",
                            color: "var(--muted)",
                            borderColor: "var(--line)",
                          }}
                          animate={{
                            backgroundColor: stageColors.bg,
                            color: stageColors.fg,
                            borderColor: stageColors.border,
                          }}
                          transition={{ delay: idx * 0.12, duration: 0.18 }}
                          className="w-full h-full rounded-full border-2 flex items-center justify-center font-semibold text-[12px] tabular-nums transition-shadow duration-200 group-hover:ring-4 group-hover:ring-accent-soft"
                        >
                          {stage.step}
                        </motion.div>
                      </div>

                      <div className="flex-1 sm:flex-initial min-w-0">
                        <div className="inline-flex items-center sm:justify-center gap-1.5 font-semibold text-[14px] text-ink">
                          <Icon className="w-3.5 h-3.5 text-muted group-hover:text-accent transition-colors flex-shrink-0" />
                          <span>{stage.title}</span>
                        </div>
                        <div className="text-[12px] text-muted mt-1 leading-[1.5]">
                          {stage.monoPrefix && (
                            <span className="font-mono">{stage.monoPrefix}</span>
                          )}
                          {stage.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Real Malimg Benchmark Signatures Table (Live Data from Disk) */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4 gap-3">
              <div>
                <h3 className="text-[16px] leading-[1.2] font-semibold text-ink">
                  Major Evaluated Threat Signatures (Malimg Benchmark)
                </h3>
                <p className="text-[13px] leading-[1.5] text-muted mt-1">
                  Authenticated binaries cataloged on disk across major threat families
                </p>
              </div>
              <button 
                onClick={() => onNavigate && onNavigate("dataset")}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:underline cursor-pointer flex-shrink-0 group"
              >
                <span>View All 25 Families</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-[2px]" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[13px] text-left tabular-nums">
                <thead className="bg-surface-2 text-muted text-[13px] font-medium border-b border-line">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Family variant</th>
                    <th className="py-2.5 px-3 font-medium">Category</th>
                    <th className="py-2.5 px-3 font-medium text-right">Ground-truth samples</th>
                    <th className="py-2.5 px-3 font-medium">Dataset share</th>
                    <th className="py-2.5 px-3 font-medium">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line font-normal text-ink">
                  {!overview ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3"><Skeleton className="h-4 w-24 rounded-chip" /></td>
                        <td className="py-3 px-3"><Skeleton className="h-4 w-16 rounded-chip" /></td>
                        <td className="py-3 px-3"><Skeleton className="h-4 w-24 ml-auto rounded-chip" /></td>
                        <td className="py-3 px-3"><Skeleton className="h-4 w-28 rounded-chip" /></td>
                        <td className="py-3 px-3"><Skeleton className="h-5 w-16 rounded-chip" /></td>
                      </tr>
                    ))
                  ) : (
                    topFamilies.map((item: any) => {
                      const sharePct = ((item.samples / Math.max(1, totalSamples)) * 100).toFixed(1);
                      return (
                        <tr key={item.family} className="hover:bg-surface-2 transition-colors">
                          <td className="py-3 px-3 font-mono font-medium text-ink">{item.family}</td>
                          <td className="py-3 px-3 text-muted">{item.category}</td>
                          <td className="py-3 px-3 font-medium text-ink text-right tabular-nums">
                            {item.samples.toLocaleString()} binaries
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5">
                              <AnimatedBar
                                percentage={Math.min(100, Math.max(6, parseFloat(sharePct)))}
                                className="w-24 h-1.5 rounded-full border-0"
                                barClassName="rounded-full"
                              />
                              <span className="text-[13px] font-medium text-ink text-right w-11 tabular-nums">{sharePct}%</span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className={`inline-block lowercase first-letter:uppercase px-2.5 py-0.5 rounded-chip text-[12px] font-medium ${
                              item.risk === "CRITICAL"
                                ? "bg-critical-soft text-critical-ink"
                                : "bg-high-soft text-high-ink"
                            }`}>
                              {item.risk}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Research Abstract Card */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4 border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-accent" />
                <h3 className="text-[16px] leading-[1.2] font-semibold text-ink">
                  IEEE Conference Research Abstract
                </h3>
              </div>
              <span className="text-[12px] font-medium px-2.5 py-0.5 rounded-chip bg-accent-soft text-accent border border-accent/20">
                Peer-Review Ready
              </span>
            </div>
            <div className="max-w-[72ch] text-[15px] text-muted leading-[1.65] space-y-3">
              <p>
                <strong className="text-ink font-semibold">Abstract:</strong> Image-based malware classification renders the bytes of an executable as a grayscale image and recognizes families from its texture. We present <strong className="text-ink font-semibold">X-MalViT</strong>, a compact, explainable, and overlay-hardened Vision Transformer with three encoder layers (<strong className="text-ink font-semibold tabular-nums">1.44M parameters</strong>, <strong className="text-ink font-semibold tabular-nums">0.32 GMACs</strong> per 224×224 image). On a stratified 80/20 split of the 9,339-image Malimg benchmark (25 families), it achieves <strong className="text-ink font-semibold tabular-nums">98.77% accuracy</strong> and <strong className="text-ink font-semibold tabular-nums">96.91% Macro-F1</strong> at <strong className="text-ink font-semibold tabular-nums">3.4–3.8 ms</strong> per image on an RTX 4050 laptop GPU.
              </p>
              <p>
                Because a <code className="text-ink bg-surface-2 px-1.5 py-0.5 rounded-chip border border-line font-mono text-[13px]">[CLS]</code>-pooled ViT passes zero gradient to final-layer patch tokens, we compute Grad-CAM on the penultimate encoder layer to produce a 14×14 patch-level attribution map in a single backward pass. Furthermore, unaugmented ViTs collapse from 98.34% to <strong className="text-ink font-semibold tabular-nums">9.10%</strong> under 40% end-of-file zero-byte overlays; <strong className="text-ink font-semibold">Overlay-Invariant Augmentation (X-MalViT-OA)</strong> restores <strong className="text-ink font-semibold tabular-nums">93.68%</strong> accuracy under zero overlays and <strong className="text-ink font-semibold tabular-nums">95.29%</strong> under random-byte overlays.
              </p>
            </div>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Classification Performance Widget */}
          <Card className="p-6">
            <div className="text-[13px] font-medium text-muted mb-1">
              {typeof systemStatus?.checkpoint_accuracy === "number" ? "Active Checkpoint Accuracy" : "Paper Optimal Accuracy"}
            </div>
            <div className="text-[40px] leading-[1.2] font-semibold text-ink tabular-nums">
              <AnimatedNumber value={accuracyFormatted} />
            </div>
            
            <AnimatedBar
              percentage={accuracyPctValue}
              className="mt-3 mb-4"
              barClassName="bg-gradient-to-r from-accent via-indigo to-ok"
            />

            {/* 3-Column Row Split by Hairlines */}
            <div className="grid grid-cols-3 divide-x divide-line text-center pt-4 border-t border-line">
              <div className="px-2">
                <div className="text-ok-ink font-semibold text-[16px] leading-[1.2] tabular-nums">
                  <AnimatedNumber value={
                    typeof systemStatus?.checkpoint_macro_f1 === "number"
                      ? `${(systemStatus.checkpoint_macro_f1 * 100).toFixed(1)}%`
                      : "96.9%"
                  } />
                </div>
                <div className="text-[12px] text-muted font-medium mt-1">
                  {typeof systemStatus?.checkpoint_macro_f1 === "number" ? "Macro-F1" : "Paper Macro-F1"}
                </div>
              </div>
              <div className="px-2">
                <div className="text-ink font-semibold text-[16px] leading-[1.2] tabular-nums">
                  <AnimatedNumber value={overview?.total_families || 25} />
                </div>
                <div className="text-[12px] text-muted font-medium mt-1">Families</div>
              </div>
              <div className="px-2">
                <div className="text-ink font-semibold text-[16px] leading-[1.2] tabular-nums">
                  <AnimatedNumber value={systemStatus?.parameters ? systemStatus.parameters.replace(" Million", "M") : "1.44M"} />
                </div>
                <div className="text-[12px] text-muted font-medium mt-1">Weights</div>
              </div>
            </div>
          </Card>

          {/* Live Engine & Accelerator Telemetry Card */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-accent" />
                <h4 className="text-[13px] font-medium text-muted">
                  Engine &amp; checkpoint telemetry
                </h4>
              </div>
              <span className={`w-2 h-2 rounded-full ${systemStatus?.cuda_available ? "bg-ok" : "bg-accent"}`} />
            </div>

            <dl className="divide-y divide-line text-[13px]">
              <div className="py-2.5 first:pt-1 flex items-center justify-between gap-3 px-2 -mx-2 rounded-chip hover:bg-surface-2/80 transition-colors">
                <dt className="text-muted">Backend Compute</dt>
                <dd className="font-mono text-ink font-medium text-right tabular-nums">
                  {systemStatus?.device_name || "CPU Host"}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 px-2 -mx-2 rounded-chip hover:bg-surface-2/80 transition-colors">
                <dt className="text-muted">Your Device GPU</dt>
                <dd
                  title={
                    clientGpu
                      ? `${clientGpu.kindLabel}: ${clientGpu.fullName}${
                          clientGpu.secondaryName ? ` | Secondary: ${clientGpu.secondaryName}` : ""
                        }`
                      : undefined
                  }
                  className={`font-mono font-medium text-right truncate max-w-[210px] ${
                    clientGpu?.hasHardwareGpu ? "text-accent" : "text-muted"
                  }`}
                >
                  {clientGpu
                    ? clientGpu.hasHardwareGpu
                      ? `${clientGpu.kind === "dedicated" ? "Dedicated" : "Integrated"} • ${clientGpu.shortName}`
                      : clientGpu.shortName
                    : "Detecting..."}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 px-2 -mx-2 rounded-chip hover:bg-surface-2/80 transition-colors">
                <dt className="text-muted">Precision Mode</dt>
                <dd className="font-mono text-ink font-medium text-right">
                  {systemStatus?.cuda_available ? "FP16 AMP (CUDA)" : "FP32 Host Execution"}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3 px-2 -mx-2 rounded-chip hover:bg-surface-2/80 transition-colors">
                <dt className="text-muted">Memory Allocated</dt>
                <dd className="font-mono text-ink font-medium text-right tabular-nums">
                  {systemStatus?.vram_allocated || "0.0 MB"}
                </dd>
              </div>
              <div className="py-2.5 last:pb-1 flex items-center justify-between gap-3 px-2 -mx-2 rounded-chip hover:bg-surface-2/80 transition-colors">
                <dt className="text-muted">Active Checkpoint</dt>
                <dd className="font-mono text-ink font-medium text-right">
                  {systemStatus?.has_checkpoint ? "Weights Compiled" : "Standard ViT"}
                </dd>
              </div>
            </dl>
            {!systemStatus?.cuda_available && clientGpu?.hasHardwareGpu && (
              <p className="text-[11px] text-muted leading-[1.45]">
                Browser detected {clientGpu.kindLabel.toLowerCase()} <span className="font-mono text-ink">{clientGpu.fullName}</span>
                {clientGpu.secondaryName ? (
                  <> (plus <span className="font-mono text-ink">{clientGpu.secondaryName}</span>)</>
                ) : null}
                . Cloud inference runs on server CPU; run <span className="font-mono text-ink">api_server.py</span> locally to execute PyTorch on your GPU.
              </p>
            )}

            <button
              onClick={() => onNavigate && onNavigate("classifier")}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-chip bg-accent hover:bg-accent/90 hover:shadow-[0_2px_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] text-on-accent text-[13px] font-medium transition-all cursor-pointer active:scale-[0.98] group outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch Grad-CAM Classifier</span>
              <ChevronRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-[2px]" />
            </button>
          </Card>

          {/* Model Architecture Geometric Specifications */}
          <Card className="p-6 space-y-4">
            <div className="text-[16px] leading-[1.2] font-semibold text-ink">
              ViT Geometric Specifications
            </div>
            <dl className="divide-y divide-line text-[13px]">
              <div className="py-2.5 first:pt-0 flex items-center justify-between gap-3">
                <dt className="text-muted">Token Geometry</dt>
                <dd className="font-mono text-ink font-medium text-right tabular-nums">14 × 14 Grid (196 Tokens)</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-muted">Attention Heads</dt>
                <dd className="font-mono text-ink font-medium text-right tabular-nums">8 Heads (d_model=192)</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-3">
                <dt className="text-muted">Encoder Layers</dt>
                <dd className="font-mono text-ink font-medium text-right tabular-nums">
                  {systemStatus?.num_layers ?? 3} Transformer Blocks
                </dd>
              </div>
              <div className="py-2.5 last:pb-0 flex items-center justify-between gap-3">
                <dt className="text-muted">Input Format</dt>
                <dd className="font-mono text-ink font-medium text-right tabular-nums">224 × 224 Grayscale Byte Tensor</dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
};
