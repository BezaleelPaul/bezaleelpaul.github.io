'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Eye,
  Github,
  Loader2,
  ShieldAlert,
  Upload,
} from 'lucide-react';

const MODEL_URL = '/models/drishti-efficientnet-b0.onnx';
const ORT_WASM_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';
const INPUT_SIZE = 512;
const DARK_BORDER_TOL = 7;
const IMAGENET_MEAN = [0.485, 0.456, 0.406] as const;
const IMAGENET_STD = [0.229, 0.224, 0.225] as const;

// Calibrated thresholds from Drishti drdetect_contract.py
const CALIBRATED_THRESHOLDS = [0.0035, 0.38, 2.15, 3.1] as const;
const CALIBRATED_REFERABLE_CUT = 0.38;

const ICDR_GRADES = [
  { grade: 0, label: 'No Diabetic Retinopathy', triage: 'Non-Referable', color: '#34d399' },
  { grade: 1, label: 'Mild NPDR', triage: 'Monitor / Annual Follow-up', color: '#a3e635' },
  { grade: 2, label: 'Moderate NPDR', triage: 'Referable DR', color: '#facc15' },
  { grade: 3, label: 'Severe NPDR', triage: 'Urgent Referral', color: '#fb923c' },
  { grade: 4, label: 'Proliferative DR', triage: 'Immediate Specialist Referral', color: '#f87171' },
] as const;

const SAMPLES = [
  { id: 'good', label: 'Clinical Sample 01 (Clear Fundus)', src: '/drishti-samples/scenario_1_good.jpg' },
  { id: 'borderline', label: 'Clinical Sample 02 (Borderline)', src: '/drishti-samples/scenario_3_borderline.jpg' },
  { id: 'uncertain', label: 'Clinical Sample 03 (Lesion Focus)', src: '/drishti-samples/scenario_4_uncertain.jpg' },
  { id: 'bad', label: 'Clinical Sample 04 (Low Quality)', src: '/drishti-samples/scenario_2_bad.jpg' },
];

interface InferenceResult {
  score: number;
  grade: number;
  gradeLabel: string;
  triage: string;
  referable: boolean;
  color: string;
  latencyMs: number;
  preprocessMs: number;
}

function scoreToGrade(score: number): number {
  let grade = 0;
  for (const t of CALIBRATED_THRESHOLDS) {
    if (score > t) grade += 1;
  }
  return grade;
}

/**
 * Mirrors Drishti's drdetect_contract.py preprocessing:
 * Dark-border crop -> circular mask -> Ben Graham illumination subtraction -> 512x512 -> ImageNet NCHW float32.
 */
function preprocessFundus(img: HTMLImageElement): {
  tensorData: Float32Array;
  previewDataUrl: string;
} {
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.naturalWidth || img.width;
  srcCanvas.height = img.naturalHeight || img.height;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) throw new Error('Canvas 2D context unavailable');
  srcCtx.drawImage(img, 0, 0);

  const { width: w0, height: h0 } = srcCanvas;
  const raw = srcCtx.getImageData(0, 0, w0, h0).data;

  // 1. Dark border crop
  let minX = w0;
  let maxX = -1;
  let minY = h0;
  let maxY = -1;
  for (let y = 0; y < h0; y++) {
    for (let x = 0; x < w0; x++) {
      const idx = (y * w0 + x) * 4;
      const gray = 0.299 * raw[idx] + 0.587 * raw[idx + 1] + 0.114 * raw[idx + 2];
      if (gray > DARK_BORDER_TOL) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    minX = 0;
    minY = 0;
    maxX = w0 - 1;
    maxY = h0 - 1;
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const radius = Math.floor(Math.min(cropW, cropH) / 2);
  const cx = minX + Math.floor(cropW / 2);
  const cy = minY + Math.floor(cropH / 2);

  // 2. Circle crop + 512x512 resize
  const sharpCanvas = document.createElement('canvas');
  sharpCanvas.width = INPUT_SIZE;
  sharpCanvas.height = INPUT_SIZE;
  const sharpCtx = sharpCanvas.getContext('2d', { willReadFrequently: true });
  if (!sharpCtx) throw new Error('Canvas 2D context unavailable');

  sharpCtx.fillStyle = '#000';
  sharpCtx.fillRect(0, 0, INPUT_SIZE, INPUT_SIZE);
  sharpCtx.save();
  sharpCtx.beginPath();
  sharpCtx.arc(INPUT_SIZE / 2, INPUT_SIZE / 2, INPUT_SIZE / 2, 0, Math.PI * 2);
  sharpCtx.clip();
  sharpCtx.drawImage(
    srcCanvas,
    cx - radius,
    cy - radius,
    radius * 2,
    radius * 2,
    0,
    0,
    INPUT_SIZE,
    INPUT_SIZE
  );
  sharpCtx.restore();

  // 3. Gaussian blur (sigma ~ 20) for Ben Graham local illumination subtraction
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = INPUT_SIZE;
  blurCanvas.height = INPUT_SIZE;
  const blurCtx = blurCanvas.getContext('2d', { willReadFrequently: true });
  if (!blurCtx) throw new Error('Canvas 2D context unavailable');
  blurCtx.filter = 'blur(20px)';
  blurCtx.drawImage(sharpCanvas, 0, 0);

  const sharpData = sharpCtx.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE);
  const blurData = blurCtx.getImageData(0, 0, INPUT_SIZE, INPUT_SIZE);
  const s = sharpData.data;
  const b = blurData.data;

  const previewCanvas = document.createElement('canvas');
  previewCanvas.width = INPUT_SIZE;
  previewCanvas.height = INPUT_SIZE;
  const previewCtx = previewCanvas.getContext('2d');
  const outImg = previewCtx!.createImageData(INPUT_SIZE, INPUT_SIZE);
  const o = outImg.data;

  const pixelCount = INPUT_SIZE * INPUT_SIZE;
  const tensorData = new Float32Array(3 * pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    const p = i * 4;
    const r = Math.min(255, Math.max(0, Math.round(4 * s[p] - 4 * b[p] + 128)));
    const g = Math.min(255, Math.max(0, Math.round(4 * s[p + 1] - 4 * b[p + 1] + 128)));
    const bl = Math.min(255, Math.max(0, Math.round(4 * s[p + 2] - 4 * b[p + 2] + 128)));

    o[p] = r;
    o[p + 1] = g;
    o[p + 2] = bl;
    o[p + 3] = 255;

    tensorData[i] = (r / 255 - IMAGENET_MEAN[0]) / IMAGENET_STD[0];
    tensorData[pixelCount + i] = (g / 255 - IMAGENET_MEAN[1]) / IMAGENET_STD[1];
    tensorData[2 * pixelCount + i] = (bl / 255 - IMAGENET_MEAN[2]) / IMAGENET_STD[2];
  }

  previewCtx!.putImageData(outImg, 0, 0);
  return {
    tensorData,
    previewDataUrl: previewCanvas.toDataURL('image/jpeg', 0.9),
  };
}

export default function DrishtiDemoPage() {
  const [selectedSrc, setSelectedSrc] = useState(SAMPLES[0].src);
  const [enhancedPreview, setEnhancedPreview] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<'idle' | 'loading' | 'ready' | 'running' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('Click "Run Live ONNX Inference" to load EfficientNet-B0 (16 MB) in your browser.');
  const [result, setResult] = useState<InferenceResult | null>(null);

  const sessionRef = useRef<import('onnxruntime-web').InferenceSession | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const initialRunDone = useRef(false);

  useEffect(() => {
    return () => {
      if (selectedSrc.startsWith('blob:')) URL.revokeObjectURL(selectedSrc);
    };
  }, [selectedSrc]);

  const runInference = useCallback(async (imgSrc: string) => {
    try {
      setResult(null);
      const ort = await import('onnxruntime-web');
      ort.env.wasm.wasmPaths = ORT_WASM_CDN;
      ort.env.wasm.numThreads = 1;

      if (!sessionRef.current) {
        setModelStatus('loading');
        setStatusMessage('Downloading Drishti EfficientNet-B0 ONNX weights (16 MB) to browser...');
        sessionRef.current = await ort.InferenceSession.create(MODEL_URL, {
          executionProviders: ['wasm'],
        });
      }

      setModelStatus('running');
      setStatusMessage('Running Ben Graham preprocessing + 512×512 ONNX inference...');

      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Failed to load fundus image'));
        img.src = imgSrc;
      });

      const t0 = performance.now();
      const { tensorData, previewDataUrl } = preprocessFundus(img);
      const t1 = performance.now();
      setEnhancedPreview(previewDataUrl);

      const inputTensor = new ort.Tensor('float32', tensorData, [1, 3, INPUT_SIZE, INPUT_SIZE]);
      const outputs = await sessionRef.current.run({ image: inputTensor });
      const t2 = performance.now();

      const logits = outputs.logits.data as Float32Array;
      const rawScore = Number(logits[0]);
      const grade = scoreToGrade(rawScore);
      const gradeMeta = ICDR_GRADES[grade];

      setResult({
        score: rawScore,
        grade,
        gradeLabel: gradeMeta.label,
        triage: gradeMeta.triage,
        referable: rawScore > CALIBRATED_REFERABLE_CUT,
        color: gradeMeta.color,
        preprocessMs: Math.round(t1 - t0),
        latencyMs: Math.round(t2 - t1),
      });
      setModelStatus('ready');
      setStatusMessage('Inference completed 100% locally in WebAssembly — zero server calls.');
    } catch (err) {
      setModelStatus('error');
      setStatusMessage(err instanceof Error ? err.message : 'Inference failed');
    }
  }, []);

  const handleUpload = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setSelectedSrc(url);
    setEnhancedPreview(null);
    setResult(null);
    void runInference(url);
  };

  useEffect(() => {
    if (initialRunDone.current) return;
    initialRunDone.current = true;
    void runInference(SAMPLES[0].src);
  }, [runInference]);

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#f7f8f2] px-5 py-8 sm:px-10">
      <div className="mx-auto max-w-6xl space-y-12">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#aeb3a5] hover:text-[#d7ff00]"
          >
            <ArrowLeft size={15} /> Back to portfolio
          </Link>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#d7ff00]">
              <Cpu size={13} /> 100% CLIENT-SIDE ONNX WEBASSEMBLY
            </span>
            <a
              href="https://github.com/BezaleelPaul/Drishti"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] hover:border-[#d7ff00] hover:text-[#d7ff00]"
            >
              <Github size={13} /> Repo <ArrowUpRight size={12} />
            </a>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d7ff00]">
              DRISHTI CLINICAL AI / LIVE BROWSER INFERENCE
            </p>
            <h1 className="mt-3 font-[var(--display)] text-5xl uppercase leading-[0.9] tracking-tight sm:text-7xl">
              DIABETIC RETINOPATHY{' '}
              <span className="stripe-accent-text">LIVE ONNX</span> DEMO.
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-[#aeb3a5] lg:col-span-4">
            Runs the actual <code className="text-[#d7ff00]">efficientnet_b0_regression_512px.onnx</code> model
            directly inside your browser via WebAssembly — no backend server, no data leaves your device.
          </p>
        </section>

        {/* Audited Clinical Scorecard */}
        <section className="grid grid-cols-2 gap-px border border-white/15 bg-white/15 sm:grid-cols-5">
          {[
            ['96.28%', 'Referable Sensitivity'],
            ['91.03%', 'Referable Specificity'],
            ['0.8739', 'Quadratic Kappa (QWK)'],
            ['97.30%', 'Neg. Predictive Value'],
            ['5.08 MB', 'INT8 Edge Footprint'],
          ].map(([val, label]) => (
            <div key={label} className="bg-[#101016] p-5">
              <strong className="block font-mono text-2xl text-[#d7ff00]">{val}</strong>
              <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                {label}
              </span>
            </div>
          ))}
        </section>

        {/* Interactive Inference Deck */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#aeb3a5]">
                1. SELECT A SAMPLE OR UPLOAD FUNDUS IMAGE
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] hover:border-[#d7ff00] hover:text-[#d7ff00]"
              >
                <Upload size={13} /> Upload Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {SAMPLES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setSelectedSrc(sample.src);
                    setEnhancedPreview(null);
                    setResult(null);
                    void runInference(sample.src);
                  }}
                  className={`border p-2 text-left transition ${
                    selectedSrc === sample.src
                      ? 'border-[#d7ff00] bg-[#d7ff00]/10'
                      : 'border-white/15 bg-[#101016] hover:border-white/40'
                  }`}
                >
                  <img
                    src={sample.src}
                    alt={sample.label}
                    className="aspect-square w-full object-cover"
                  />
                  <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.08em] text-[#f7f8f2]">
                    {sample.label}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="border border-white/15 bg-[#101016] p-3">
                <span className="mb-2 block font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                  ORIGINAL INPUT
                </span>
                <img src={selectedSrc} alt="Selected retinal fundus" className="aspect-square w-full bg-black object-contain" />
              </div>
              <div className="border border-white/15 bg-[#101016] p-3">
                <span className="mb-2 block font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                  BEN GRAHAM ENHANCED (512×512)
                </span>
                {enhancedPreview ? (
                  <img
                    src={enhancedPreview}
                    alt="Ben Graham preprocessed fundus"
                    className="aspect-square w-full bg-black object-contain"
                  />
                ) : (
                  <div className="flex aspect-square items-center justify-center border border-dashed border-white/15 text-center font-mono text-[10px] text-[#aeb3a5]">
                    Generated during inference
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between border border-white/15 bg-[#101016] p-6 lg:col-span-5">
            <div className="space-y-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d7ff00]">
                  2. RUN ONNX INFERENCE
                </p>
                <button
                  type="button"
                  disabled={modelStatus === 'loading' || modelStatus === 'running'}
                  onClick={() => runInference(selectedSrc)}
                  className="mt-3 flex w-full items-center justify-center gap-2 bg-[#d7ff00] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#0a0a0f] transition hover:opacity-90 disabled:opacity-50"
                >
                  {modelStatus === 'loading' || modelStatus === 'running' ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      {modelStatus === 'loading' ? 'Loading 16 MB Model...' : 'Running Inference...'}
                    </>
                  ) : (
                    <>
                      <Eye size={15} /> Run Live ONNX Inference
                    </>
                  )}
                </button>
                <p className="mt-3 font-mono text-[10px] leading-relaxed text-[#aeb3a5]">{statusMessage}</p>
              </div>

              {result && (
                <div className="space-y-4 border-t border-white/15 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                      ICDR GRADING
                    </span>
                    <span
                      className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase"
                      style={{ color: result.color }}
                    >
                      <CheckCircle2 size={13} /> {result.triage}
                    </span>
                  </div>

                  <div>
                    <strong className="block font-[var(--display)] text-4xl uppercase" style={{ color: result.color }}>
                      GRADE {result.grade} · {result.gradeLabel}
                    </strong>
                    <p className="mt-2 font-mono text-xs text-[#aeb3a5]">
                      Raw Ordinal Score: <span className="text-[#f7f8f2]">{result.score.toFixed(4)}</span> (Cut-point:{' '}
                      {CALIBRATED_REFERABLE_CUT})
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 font-mono text-[10px]">
                    <div className="border border-white/10 bg-[#0a0a0f] p-3">
                      <span className="block text-[#aeb3a5]">PREPROCESS</span>
                      <strong className="mt-1 block text-sm text-[#f7f8f2]">{result.preprocessMs} ms</strong>
                    </div>
                    <div className="border border-white/10 bg-[#0a0a0f] p-3">
                      <span className="block text-[#aeb3a5]">ONNX INFERENCE</span>
                      <strong className="mt-1 block text-sm text-[#d7ff00]">{result.latencyMs} ms</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-start gap-2.5 border-t border-white/15 pt-4 text-[11px] leading-relaxed text-[#aeb3a5]">
              <ShieldAlert size={15} className="mt-0.5 shrink-0 text-[#d7ff00]" />
              <span>
                Audited on 731 APTOS-2019 holdout images (<code className="text-[#f7f8f2]">clinical_scorecard.json</code>).
                Browser demo is for engineering verification only — not a substitute for clinical diagnosis.
              </span>
            </div>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-[#aeb3a5]">
          <span className="inline-flex items-center gap-2">
            <Activity size={13} className="text-[#d7ff00]" /> DRISHTI-AI · EVOGROW LLP
          </span>
          <Link href="/projects/" className="hover:text-[#d7ff00]">
            ALL PROJECTS ↗
          </Link>
        </footer>
      </div>
    </main>
  );
}
