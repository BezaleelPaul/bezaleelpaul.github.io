'use client';

import { useEffect, useState } from 'react';
import { INITIAL_GITHUB_DATA } from '@/data/profileData';

export interface CompetitiveStats {
  leetcode: {
    solved: number;
    easy: number;
    medium: number;
    hard: number;
    live: boolean;
  };
  codeforces: {
    handle: string;
    rating: number;
    maxRating: number;
    rank: string;
    solved?: number;
    live: boolean;
  };
}

const INITIAL_STATS: CompetitiveStats = {
  leetcode: {
    solved: INITIAL_GITHUB_DATA.cp.leetcode.solved,
    easy: INITIAL_GITHUB_DATA.cp.leetcode.easy,
    medium: INITIAL_GITHUB_DATA.cp.leetcode.medium,
    hard: INITIAL_GITHUB_DATA.cp.leetcode.hard,
    live: false,
  },
  codeforces: {
    handle: INITIAL_GITHUB_DATA.cp.codeforces.handle,
    rating: INITIAL_GITHUB_DATA.cp.codeforces.rating,
    maxRating: INITIAL_GITHUB_DATA.cp.codeforces.maxRating,
    rank: INITIAL_GITHUB_DATA.cp.codeforces.rank,
    live: false,
  },
};

export function useCompetitiveStats(): CompetitiveStats {
  const [stats, setStats] = useState<CompetitiveStats>(INITIAL_STATS);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function fetchCodeforces() {
      try {
        const [infoRes, statusRes] = await Promise.all([
          fetch('https://codeforces.com/api/user.info?handles=BezaleelPaulN', { signal }),
          fetch('https://codeforces.com/api/user.status?handle=BezaleelPaulN&from=1&count=1000', { signal }),
        ]);

        let ratingUpdate: Partial<CompetitiveStats['codeforces']> = {};

        if (infoRes.ok) {
          const infoJson = await infoRes.json();
          const user = infoJson?.status === 'OK' ? infoJson.result?.[0] : null;
          if (user && typeof user.rating === 'number') {
            ratingUpdate = {
              rating: user.rating,
              maxRating: typeof user.maxRating === 'number' ? user.maxRating : user.rating,
              rank: typeof user.rank === 'string' ? user.rank : 'rated',
              live: true,
            };
          }
        }

        if (statusRes.ok) {
          const statusJson = await statusRes.json();
          if (statusJson?.status === 'OK' && Array.isArray(statusJson.result)) {
            const solvedSet = new Set<string>();
            for (const sub of statusJson.result) {
              if (sub?.verdict === 'OK' && sub?.problem) {
                solvedSet.add(`${sub.problem.contestId ?? 'x'}-${sub.problem.index ?? sub.problem.name}`);
              }
            }
            if (solvedSet.size > 0) {
              ratingUpdate.solved = solvedSet.size;
              ratingUpdate.live = true;
            }
          }
        }

        if (Object.keys(ratingUpdate).length > 0) {
          setStats((prev) => ({
            ...prev,
            codeforces: { ...prev.codeforces, ...ratingUpdate },
          }));
        }
      } catch {
        // Keep static fallback if aborted or offline
      }
    }

    async function fetchLeetCode() {
      try {
        const res = await fetch('https://alfa-leetcode-api.onrender.com/BezaleelPaulN/solved', { signal });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data?.solvedProblem === 'number' && data.solvedProblem > 0) {
          setStats((prev) => ({
            ...prev,
            leetcode: {
              solved: data.solvedProblem,
              easy: typeof data.easySolved === 'number' ? data.easySolved : prev.leetcode.easy,
              medium: typeof data.mediumSolved === 'number' ? data.mediumSolved : prev.leetcode.medium,
              hard: typeof data.hardSolved === 'number' ? data.hardSolved : prev.leetcode.hard,
              live: true,
            },
          }));
        }
      } catch {
        // Keep static fallback if rate-limited or offline
      }
    }

    fetchCodeforces();
    fetchLeetCode();

    return () => controller.abort();
  }, []);

  return stats;
}
