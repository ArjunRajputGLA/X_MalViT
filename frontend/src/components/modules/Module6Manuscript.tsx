"use client";

import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { 
  FileText, 
  Download, 
  Copy, 
  Check, 
  BookOpen, 
  Sparkles, 
  FileCode,
  LayoutGrid,
  Network,
  Flame,
  Cpu
} from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";

function renderHighlightedBibtex(code: string) {
  return code.split("\n").map((line, idx) => {
    // Entry header: @article{agrawal2026xmalvit,
    const entryMatch = line.match(/^(@[a-zA-Z]+)(\{)([^,]+)(,?)$/);
    if (entryMatch) {
      return (
        <div key={idx}>
          <span className="text-accent font-medium">{entryMatch[1]}</span>
          <span className="text-muted">{entryMatch[2]}</span>
          <span className="text-ink font-medium">{entryMatch[3]}</span>
          <span className="text-muted">{entryMatch[4]}</span>
        </div>
      );
    }

    // Field line:   title={...},
    const fieldMatch = line.match(/^(\s*)([a-zA-Z0-9_-]+)(=)(\{)(.*)(\})(,?)$/);
    if (fieldMatch) {
      return (
        <div key={idx}>
          <span>{fieldMatch[1]}</span>
          <span className="text-muted">{fieldMatch[2]}</span>
          <span className="text-muted">{fieldMatch[3]}</span>
          <span className="text-muted">{fieldMatch[4]}</span>
          <span className="text-ink">{fieldMatch[5]}</span>
          <span className="text-muted">{fieldMatch[6]}</span>
          <span className="text-muted">{fieldMatch[7]}</span>
        </div>
      );
    }

    return (
      <div key={idx} className="text-muted">
        {line}
      </div>
    );
  });
}

export const Module6Manuscript: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [copiedBibtex, setCopiedBibtex] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/manuscripts")
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error("Error loading manuscripts:", err));
  }, []);

  const manuscripts = data?.manuscripts || [
    {
      title: "X-MalViT Research Paper (6-Page IEEE Conference PDF)",
      filename: "X-MalViT_Research_Paper.pdf",
      size: "1.89 MB",
      description: "Complete 6-page IEEE manuscript covering 3-layer ViT architecture (1.44M params, 0.32 GMACs), Tables I–IV (clean benchmarks, ablations, overlay fragility & OA defense), penultimate-token Grad-CAM, and limitations.",
      url: "/api/documents/X-MalViT_Research_Paper.pdf"
    },
    {
      title: "Malware Research Project Guide (Executive Blueprint)",
      filename: "Malware_Research_Project_Guide.pdf",
      size: "374 KB",
      description: "Executive research roadmap detailing visual tokenization methodology and static malware classification pipeline.",
      url: "/api/documents/Malware_Research_Project_Guide.pdf"
    }
  ];

  const bibtexCode = `@inproceedings{agrawal2026xmalvit,
  title={X-MalViT: Compact, Explainable, and Overlay-Robust Vision Transformers for Malware Family Classification},
  author={Agrawal, Keshav and Rajput, Arjun Singh},
  booktitle={IEEE Conference Manuscript},
  institution={GLA University, Mathura},
  year={2026},
  pages={1--6},
  keywords={Malware classification, vision transformer, explainable AI, Grad-CAM, adversarial robustness, overlay injection, Malimg}
}`;

  const handleCopyBibtex = () => {
    navigator.clipboard.writeText(bibtexCode);
    setCopiedBibtex(true);
    setTimeout(() => setCopiedBibtex(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Research Paper Identity & Publication Hero */}
      <Card className="overflow-hidden relative">
        <div className="absolute inset-x-0 top-0 h-[3px] z-20 bg-gradient-to-r from-accent via-indigo to-cyan" />
        {/* Faint byte-texture motif on right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-0 w-72 sm:w-96 overflow-hidden"
        >
          <img
            src="/malimg-motif.png"
            alt=""
            style={{
              imageRendering: "pixelated",
              maskImage:
                "radial-gradient(ellipse 85% 90% at 85% 50%, rgba(0,0,0,1) 10%, rgba(0,0,0,0.4) 55%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 85% 90% at 85% 50%, rgba(0,0,0,1) 10%, rgba(0,0,0,0.4) 55%, transparent 100%)",
            }}
            className="w-full h-full object-cover opacity-[0.08] dark:opacity-[0.14] select-none"
          />
        </div>

        <div className="relative z-10 p-6">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-2.5 py-0.5 rounded-chip text-[12px] font-medium bg-accent-soft text-accent border border-accent/20">
              IEEE Conference Publication
            </span>
            <span className="px-2.5 py-0.5 rounded-chip text-[12px] font-medium bg-ok-soft text-ok-ink border border-ok/20">
              Camera-Ready Manuscript
            </span>
          </div>

          <h2 className="text-[32px] leading-[1.2] font-semibold text-ink max-w-4xl">
            X-MalViT: Compact, Explainable, and Overlay-Robust Vision Transformers for Malware Family Classification
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted font-medium">
            <div className="flex items-center gap-1.5">
              <span className="text-ink font-semibold">Authors:</span>
              <span>Keshav Agrawal &amp; Arjun Singh Rajput</span>
            </div>
            <div className="hidden sm:block text-line">&bull;</div>
            <div className="flex items-center gap-1.5">
              <span className="text-ink font-semibold">Affiliation:</span>
              <span>GLA University, Mathura</span>
            </div>
            <div className="hidden sm:block text-line">&bull;</div>
            <div className="flex items-center gap-1.5">
              <span className="text-ink font-semibold">Benchmark:</span>
              <span className="tabular-nums">Malimg (9,339 Binaries, 25 Families)</span>
            </div>
          </div>

          {/* Key Metrics Strip: Plain figures separated by hairlines */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-line mt-6 pt-6 border-t border-line">
            <div className="py-2 sm:py-1 sm:px-4 first:sm:pl-2 rounded-chip hover:bg-surface-2/60 transition-colors">
              <div className="text-[12px] text-muted font-medium">Clean acc / Macro-F1</div>
              <div className="text-[24px] leading-[1.2] font-semibold text-ink mt-1 tabular-nums">
                <AnimatedNumber value="98.77%" />
              </div>
            </div>
            <div className="py-2 sm:py-1 px-0 sm:px-4 rounded-chip hover:bg-surface-2/60 transition-colors">
              <div className="text-[12px] text-muted font-medium">Model footprint</div>
              <div className="text-[24px] leading-[1.2] font-semibold text-ink mt-1 tabular-nums">
                <AnimatedNumber value="1.44 M" />
              </div>
            </div>
            <div className="py-2 sm:py-1 px-0 sm:px-4 rounded-chip hover:bg-surface-2/60 transition-colors">
              <div className="text-[12px] text-muted font-medium">40% zero-overlay (OA)</div>
              <div className="text-[24px] leading-[1.2] font-semibold text-ink mt-1 tabular-nums">
                <AnimatedNumber value="93.68%" />
              </div>
            </div>
            <div className="py-2 sm:py-1 sm:px-4 rounded-chip hover:bg-surface-2/60 transition-colors">
              <div className="text-[12px] text-muted font-medium">GPU latency (RTX 4050)</div>
              <div className="text-[24px] leading-[1.2] font-semibold text-ink mt-1 tabular-nums">
                3.4–3.8 ms
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 2. Official Downloadable Manuscripts & Artifacts */}
      <div>
        <div className="flex items-center justify-between mb-4 gap-3">
          <div>
            <h3 className="text-[20px] leading-[1.2] font-semibold text-ink flex items-center gap-2">
              <FileText className="w-5 h-5 text-accent" />
              Published Manuscripts &amp; Technical Artifacts
            </h3>
            <p className="text-[13px] leading-[1.5] text-muted mt-1">
              Official camera-ready PDF publications, architectural specifications, and author preprints
            </p>
          </div>
          <span className="text-[12px] font-medium px-2.5 py-1 rounded-chip bg-surface-2 border border-line text-muted tabular-nums flex-shrink-0">
            {manuscripts.length} PDF Documents
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {manuscripts.map((doc: any, idx: number) => {
            const isPrimary = idx === 0;
            return (
              <Card
                key={idx}
                className="group p-6 flex flex-col justify-between hover:-translate-y-0.5 hover:border-accent/35"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-tile bg-surface-2 flex items-center justify-center text-accent border border-line group-hover:border-accent/30 group-hover:bg-accent-soft transition-colors">
                      <FileText className="w-5 h-5" />
                    </div>
                    <span className="text-[12px] px-2 py-0.5 rounded-chip bg-surface-2 border border-line text-muted font-mono font-medium tabular-nums">
                      {doc.size || "PDF"}
                    </span>
                  </div>
                  <h4 className="font-semibold text-[16px] leading-[1.2] text-ink">
                    {doc.title}
                  </h4>
                  <p className="text-[13px] text-muted mt-2 leading-[1.5]">
                    {doc.description || "Official project technical artifact and research publication."}
                  </p>
                  <div className="text-[12px] font-mono text-muted mt-3 flex items-center gap-1.5 truncate">
                    <FileCode className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{doc.filename}</span>
                  </div>
                </div>

                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group/btn inline-flex items-center justify-center gap-2 w-full mt-5 h-10 px-4 rounded-chip text-[13px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                    isPrimary
                      ? "bg-accent hover:bg-accent/90 hover:shadow-[0_2px_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] text-on-accent"
                      : "bg-surface border border-line text-ink hover:bg-surface-2 hover:border-accent/40"
                  }`}
                >
                  <Download className="w-4 h-4 transition-transform duration-150 group-hover/btn:translate-y-[1px]" />
                  Download / View PDF
                </a>
              </Card>
            );
          })}
        </div>
      </div>

      {/* 3. Core Contributions & Architectural Innovations */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4 border-b border-line bg-surface-2">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent" />
            Empirical Research Contributions
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="group p-4 rounded-tile bg-surface-2 border border-line hover:border-accent/40 hover:bg-surface hover:-translate-y-0.5 hover:shadow-panel transition-all duration-200">
              <div className="w-8 h-8 rounded-chip bg-accent-soft text-accent group-hover:bg-accent group-hover:text-on-accent group-hover:scale-105 transition-all duration-200 flex items-center justify-center mb-2.5">
                <LayoutGrid className="w-4 h-4" />
              </div>
              <div className="font-semibold text-[14px] text-ink">Compact 3-Layer ViT</div>
              <p className="text-[12px] text-muted mt-1.5 leading-[1.5]">
                1.44M parameters and 0.32 GMACs per 224×224 image—7.8× smaller than ResNet-18 while reaching 98.77% accuracy and 96.91% Macro-F1.
              </p>
            </div>

            <div className="group p-4 rounded-tile bg-surface-2 border border-line hover:border-violet/40 hover:bg-surface hover:-translate-y-0.5 hover:shadow-panel transition-all duration-200">
              <div className="w-8 h-8 rounded-chip bg-violet-soft text-violet-ink group-hover:bg-violet group-hover:text-white group-hover:scale-105 transition-all duration-200 flex items-center justify-center mb-2.5">
                <Network className="w-4 h-4" />
              </div>
              <div className="font-semibold text-[14px] text-ink">Overlay-Invariant Augmentation</div>
              <p className="text-[12px] text-muted mt-1.5 leading-[1.5]">
                Perturbing trailing rows (5%–28%) on 30% of each batch fixes ViT overlay collapse (9.10% &rarr; 93.68% at 40% zero-byte overlay).
              </p>
            </div>

            <div className="group p-4 rounded-tile bg-surface-2 border border-line hover:border-high/40 hover:bg-surface hover:-translate-y-0.5 hover:shadow-panel transition-all duration-200">
              <div className="w-8 h-8 rounded-chip bg-high-soft text-high-ink group-hover:bg-high group-hover:text-white group-hover:scale-105 transition-all duration-200 flex items-center justify-center mb-2.5">
                <Flame className="w-4 h-4" />
              </div>
              <div className="font-semibold text-[14px] text-ink">Penultimate-Token Grad-CAM</div>
              <p className="text-[12px] text-muted mt-1.5 leading-[1.5]">
                Computes 14×14 patch-level gradient attribution on layer L&minus;1 in one backward pass, mapped to 224×224 image byte offsets.
              </p>
            </div>

            <div className="group p-4 rounded-tile bg-surface-2 border border-line hover:border-ok/40 hover:bg-surface hover:-translate-y-0.5 hover:shadow-panel transition-all duration-200">
              <div className="w-8 h-8 rounded-chip bg-ok-soft text-ok-ink group-hover:bg-ok group-hover:text-white group-hover:scale-105 transition-all duration-200 flex items-center justify-center mb-2.5">
                <Cpu className="w-4 h-4" />
              </div>
              <div className="font-semibold text-[14px] text-ink">Transparent Benchmarking</div>
              <p className="text-[12px] text-muted mt-1.5 leading-[1.5] tabular-nums">
                Reports 95% Wilson CIs, error counts, and stronger clean baselines (Random Forest 99.14%, MobileNetV2 99.04%) alongside latency and robustness.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. BibTeX Citation Block */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-4 border-b border-line bg-surface-2 flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-accent" />
            Cite This Work (BibTeX)
          </CardTitle>
          <button
            onClick={handleCopyBibtex}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-chip text-[13px] font-medium bg-surface border border-line hover:border-accent/40 hover:text-accent text-ink transition-colors cursor-pointer"
          >
            {copiedBibtex ? (
              <>
                <Check className="w-3.5 h-3.5 text-ok-ink" />
                <span className="text-ok-ink">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-muted" />
                <span>Copy BibTeX</span>
              </>
            )}
          </button>
        </CardHeader>
        <CardContent className="pt-6">
          <pre className="p-4 rounded-tile bg-surface-2 text-ink font-mono text-[13px] leading-[1.6] overflow-x-auto border border-line">
            {renderHighlightedBibtex(bibtexCode)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
};

export default Module6Manuscript;
