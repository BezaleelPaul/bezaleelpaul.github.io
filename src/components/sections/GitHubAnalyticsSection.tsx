'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { GitHubAnalyticsData } from '@/types/portfolio';
import { useCompetitiveStats } from '@/hooks/useCompetitiveStats';

interface GitHubAnalyticsSectionProps {
  data: GitHubAnalyticsData;
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const formatDay = (date: string) => {
  const [, month, day] = date.split('-').map(Number);
  return `${String(day).padStart(2, '0')} ${months[month - 1]}`;
};

export const GitHubAnalyticsSection: React.FC<GitHubAnalyticsSectionProps> = ({ data }) => {
  const initialIndex = Math.max(0, data.series.length - 1);
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const selectedPoint = data.series[selectedIndex];
  const cpStats = useCompetitiveStats();

  const chart = useMemo(() => {
    const width = 720;
    const height = 150;
    const pad = 10;
    const max = Math.max(...data.series.map((point) => point.count), 1);
    const points = data.series.map((point, index) => {
      const x = pad + (index / Math.max(1, data.series.length - 1)) * (width - pad * 2);
      const y = pad + (1 - point.count / max) * (height - pad * 2);
      return { x, y };
    });
    return {
      polyline: points.map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' '),
      area: `${pad},${height - pad} ${points
        .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
        .join(' ')} ${width - pad},${height - pad}`,
    };
  }, [data.series]);

  return (
    <section id="github" className="border-t border-white/15 bg-[#0a0a0f] py-24 sm:py-32 text-[#f7f8f2]">
      <div className="site-shell">
        <header
          className="grid gap-8 border-b border-white/15 pb-10 lg:grid-cols-12 lg:items-end"
          data-reveal
        >
          <div className="lg:col-span-8">
            <p className="orbital-eyebrow"><span>07</span> / ACTIVITY</p>
            <h2 className="mt-5 max-w-3xl font-[var(--display)] text-5xl uppercase tracking-tight text-[#f7f8f2] sm:text-7xl">
              A record of <span className="text-[#d7ff00]">steady,</span> visible work.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#aeb3a5] lg:col-span-4 lg:ml-auto">
            A recent 30-day snapshot of commits, public repositories, and competitive programming.
          </p>
        </header>

        <div
          className="grid grid-cols-2 border-b border-white/15 sm:grid-cols-5"
          data-reveal-group
        >
          {[
            ['30d commits', data.stats.total30d],
            ['Public repos', data.stats.repos],
            ['Stars earned', data.stats.stars],
            ['LeetCode', cpStats.leetcode.solved],
            ['Codeforces', cpStats.codeforces.rating],
          ].map(([label, value]) => (
            <div
              key={label}
              className="border-r border-white/10 py-7 pr-4 last:border-r-0 sm:px-5 sm:first:pl-0"
              data-reveal-item
            >
              <span
                className="block font-mono text-2xl font-medium text-[#d7ff00] sm:text-3xl"
                data-count={value}
              >
                {value}
              </span>
              <span className="mt-2 block font-mono text-[9px] uppercase tracking-[0.14em] text-[#aeb3a5]">{label}</span>
            </div>
          ))}
        </div>

        <div className="grid gap-12 pt-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8" data-reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#aeb3a5]">Daily commit cadence</p>
                <p className="mt-3 font-mono text-sm text-[#f7f8f2]" aria-live="polite">
                  {formatDay(selectedPoint.date)} · {selectedPoint.count} commit
                  {selectedPoint.count === 1 ? '' : 's'}
                </p>
              </div>
              <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#aeb3a5]/75">
                Select a day to inspect
              </p>
            </div>

            <div className="mt-8 overflow-hidden rounded border border-white/10 bg-[#101016] p-3">
              <svg
                viewBox="0 0 720 150"
                className="h-32 w-full overflow-visible"
                aria-hidden="true"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="commit-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d7ff00" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#d7ff00" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon points={chart.area} fill="url(#commit-area)" />
                <polyline
                  data-draw
                  points={chart.polyline}
                  fill="none"
                  stroke="#d7ff00"
                  strokeWidth="1.75"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            <div
              className="mt-4 grid grid-cols-10 gap-1.5"
              role="group"
              aria-label="Daily commit activity"
            >
              {data.series.map((point, index) => {
                const dayLabel = formatDay(point.date);
                const commitLabel = `${point.count} commit${point.count === 1 ? '' : 's'}`;
                const selected = index === selectedIndex;
                const tone =
                  point.count === 0
                    ? 'bg-white/10'
                    : point.count <= 2
                      ? 'bg-[#d7ff00]/30'
                      : point.count <= 5
                        ? 'bg-[#d7ff00]/65'
                        : 'bg-[#d7ff00]';
                return (
                  <button
                    key={point.date}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    aria-label={`${dayLabel}: ${commitLabel}`}
                    aria-pressed={selected}
                    title={`${dayLabel}: ${commitLabel}`}
                    className={`h-5 rounded-[2px] transition-all sm:h-6 ${tone} ${
                      selected ? 'ring-2 ring-[#d7ff00] ring-offset-2 ring-offset-[#0a0a0f]' : 'hover:opacity-75'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4" data-reveal data-reveal-delay="80">
            <div className="border-t border-white/20 pt-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#aeb3a5]">Repositories</p>
                <a
                  href="https://github.com/BezaleelPaul"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.1em] text-[#d7ff00] hover:underline"
                >
                  GitHub
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
              <div className="mt-4">
                {data.topRepos.map((repo) => (
                  <a
                    key={repo.name}
                    href={`https://github.com/BezaleelPaul/${repo.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block border-b border-white/10 py-4 last:border-b-0"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-mono text-[11px] font-semibold text-[#f7f8f2] group-hover:text-[#d7ff00] group-hover:underline">
                        {repo.name}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[9px] text-[#aeb3a5]">
                        <Star className="h-3 w-3 text-[#d7ff00]" />
                        {repo.stars}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#aeb3a5]">{repo.description}</p>
                    <span className="mt-2 block font-mono text-[8px] uppercase tracking-[0.1em] text-white/45">
                      {repo.language}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
