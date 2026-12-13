'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Activity, ArrowLeft, ArrowUpRight, HeartPulse, ShieldAlert } from 'lucide-react';

export default function NadicareDemoPage() {
  const [restingHr, setRestingHr] = useState(66);
  const [exertionMets, setExertionMets] = useState(8.5);
  const [durationMin, setDurationMin] = useState(35);
  const [thermalStress, setThermalStress] = useState(25); // 0 - 100

  const simulation = useMemo(() => {
    const peakHr = Math.min(
      196,
      Math.round(restingHr + exertionMets * 9.8 + thermalStress * 0.18)
    );
    const reserve = Math.max(20, peakHr - restingHr);
    const tauMin = 6.5 + (exertionMets * 0.75) + (thermalStress * 0.045);

    const points: { t: number; hr: number }[] = [];
    const totalWindow = durationMin + 30;
    for (let t = 0; t <= totalWindow; t += 2) {
      let hr: number;
      if (t <= durationMin) {
        const ramp = 1 - Math.exp(-t / Math.max(6, durationMin * 0.28));
        hr = restingHr + reserve * ramp;
      } else {
        const dt = t - durationMin;
        hr = restingHr + reserve * Math.exp(-dt / tauMin);
      }
      points.push({ t, hr: Math.round(hr) });
    }

    const recovery1Min = Math.round(peakHr - (restingHr + reserve * Math.exp(-1 / tauMin)));
    const recoveryTimeToZone = Math.round(tauMin * Math.log(reserve / 15));

    const width = 680;
    const height = 210;
    const pad = 20;
    const minY = Math.max(45, restingHr - 10);
    const maxY = Math.max(185, peakHr + 10);

    const coords = points.map((p) => {
      const x = pad + (p.t / totalWindow) * (width - pad * 2);
      const y = pad + (1 - (p.hr - minY) / (maxY - minY)) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    const splitX = pad + (durationMin / totalWindow) * (width - pad * 2);

    return {
      peakHr,
      recovery1Min,
      recoveryTimeToZone,
      polyline: coords.join(' '),
      area: `${pad},${height - pad} ${coords.join(' ')} ${width - pad},${height - pad}`,
      splitX,
      totalWindow,
      strainIndex: Math.min(100, Math.round((exertionMets * durationMin) / 4.2 + thermalStress * 0.2)),
    };
  }, [restingHr, exertionMets, durationMin, thermalStress]);

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#f7f8f2] px-5 py-8 sm:px-10">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#aeb3a5] hover:text-[#d7ff00]"
          >
            <ArrowLeft size={15} /> Back to portfolio
          </Link>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#d7ff00]">
            <HeartPulse size={13} /> EXPLORATORY DIGITAL TWIN · NADICARE / SOMYTHRA
          </span>
        </header>

        <section className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d7ff00]">
              NADICARE TWIN ENGINE / INTERACTIVE SIMULATION
            </p>
            <h1 className="mt-3 font-[var(--display)] text-5xl uppercase leading-[0.9] tracking-tight sm:text-7xl">
              PHYSIOLOGICAL{' '}
              <span className="stripe-accent-text">DIGITAL TWIN</span> LAB.
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-[#aeb3a5] lg:col-span-4">
            Interactive cardiovascular load &amp; parasympathetic recovery curve simulator based on the BNMIT
            Hackathon NadiCare prototype (now evolving under <strong className="text-[#f7f8f2]">SOMYTHRA</strong>).
          </p>
        </section>

        <section className="grid gap-8 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-6 border border-white/15 bg-[#101016] p-6 lg:col-span-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d7ff00]">
              PHYSIOLOGICAL PARAMETERS
            </p>

            {[
              {
                label: 'Resting Baseline HR',
                unit: 'bpm',
                value: restingHr,
                min: 48,
                max: 90,
                step: 1,
                onChange: setRestingHr,
              },
              {
                label: 'Exertion Load',
                unit: 'METs',
                value: exertionMets,
                min: 2,
                max: 14,
                step: 0.5,
                onChange: setExertionMets,
              },
              {
                label: 'Session Duration',
                unit: 'min',
                value: durationMin,
                min: 10,
                max: 90,
                step: 5,
                onChange: setDurationMin,
              },
              {
                label: 'Ambient Heat / Strain',
                unit: '%',
                value: thermalStress,
                min: 0,
                max: 100,
                step: 5,
                onChange: setThermalStress,
              },
            ].map((ctrl) => (
              <label key={ctrl.label} className="block space-y-2">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[#aeb3a5]">{ctrl.label}</span>
                  <span className="text-[#d7ff00]">
                    {ctrl.value} {ctrl.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={ctrl.min}
                  max={ctrl.max}
                  step={ctrl.step}
                  value={ctrl.value}
                  onChange={(e) => ctrl.onChange(Number(e.target.value))}
                  className="w-full accent-[#d7ff00]"
                />
              </label>
            ))}

            <div className="flex items-start gap-2.5 border-t border-white/15 pt-4 text-[11px] leading-relaxed text-[#aeb3a5]">
              <ShieldAlert size={15} className="mt-0.5 shrink-0 text-[#d7ff00]" />
              <span>
                Exploratory synthetic simulation for research demonstration — not clinical diagnosis. The full Python
                XGBoost + Streamlit source is private under active SOMYTHRA R&amp;D.
              </span>
            </div>
          </div>

          {/* Chart & Metrics */}
          <div className="space-y-6 lg:col-span-8">
            <div className="grid grid-cols-2 gap-px border border-white/15 bg-white/15 sm:grid-cols-4">
              {[
                [`${simulation.peakHr} bpm`, 'Projected Peak HR'],
                [`${simulation.recovery1Min} bpm`, '1-Min HRR Drop'],
                [`${simulation.recoveryTimeToZone} min`, 'Est. Recovery Window'],
                [`${simulation.strainIndex} / 100`, 'Composite Strain Index'],
              ].map(([val, label]) => (
                <div key={label} className="bg-[#101016] p-4">
                  <strong className="block font-mono text-xl text-[#d7ff00]">{val}</strong>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.1em] text-[#aeb3a5]">
                    {label}
                  </span>
                </div>
              ))}
            </div>

            <div className="border border-white/15 bg-[#101016] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                <span>LOAD &amp; PARASYMPATHETIC RECOVERY TRAJECTORY</span>
                <span className="text-[#d7ff00]">
                  EXERTION (0–{durationMin}m) · RECOVERY ({durationMin}–{simulation.totalWindow}m)
                </span>
              </div>
              <svg viewBox="0 0 680 210" className="h-56 w-full overflow-visible">
                <defs>
                  <linearGradient id="nadi-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d7ff00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#d7ff00" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line
                  x1={simulation.splitX}
                  y1={12}
                  x2={simulation.splitX}
                  y2={194}
                  stroke="rgba(255,255,255,0.28)"
                  strokeDasharray="4 4"
                />
                <polygon points={simulation.area} fill="url(#nadi-grad)" />
                <polyline
                  points={simulation.polyline}
                  fill="none"
                  stroke="#d7ff00"
                  strokeWidth="2.2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-[#aeb3a5]">
          <span className="inline-flex items-center gap-2">
            <Activity size={13} className="text-[#d7ff00]" /> NADICARE · SOMYTHRA RESEARCH
          </span>
          <Link href="/projects/" className="inline-flex items-center gap-1 hover:text-[#d7ff00]">
            ALL PROJECTS <ArrowUpRight size={12} />
          </Link>
        </footer>
      </div>
    </main>
  );
}
