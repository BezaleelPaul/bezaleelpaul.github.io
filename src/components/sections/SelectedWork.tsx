'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Github, Lock } from 'lucide-react';
import { INITIAL_PROJECTS } from '@/data/profileData';

const featured = INITIAL_PROJECTS.filter((project) => project.featured)
  .sort((a, b) => {
    const priority = [
      'drishti-ai',
      'voxera',
      'celestial-observatory-3d',
      'nadicare-twin-engine',
      'file-organizer-ecosystem',
    ];
    return priority.indexOf(a.id) - priority.indexOf(b.id);
  })
  .slice(0, 5);

const visualClasses = [
  'work-visual-drishti',
  'work-visual-observatory',
  'work-visual-observatory',
  'work-visual-nadicare',
  'work-visual-mise',
];

const visualLabels = [
  'EXPLAINABLE AI / 01',
  'VOICE & 22 LANGUAGES / 02',
  'ORBITAL MECHANICS / 03',
  'PHYSIOLOGICAL MODEL / 04',
  'LOCAL-FIRST SYSTEM / 05',
];

export function SelectedWork() {
  const [activeProject, setActiveProject] = useState<(typeof featured)[number] | null>(null);

  useEffect(() => {
    if (!activeProject) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveProject(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeProject]);

  return (
    <section id="projects" className="selected-work" aria-labelledby="selected-work-title">
      <div id="work" className="site-shell">
        <header className="selected-work-heading" data-reveal>
          <div>
            <p className="orbital-eyebrow"><span>02</span> / SELECTED WORK</p>
            <h2 id="selected-work-title" className="selected-work-title">
              SYSTEMS <span>BUILT</span><br />WITH EVIDENCE.
            </h2>
          </div>
          <div className="selected-work-intro">
            <p>
              Five engineering projects across clinical edge AI, multilingual voice AI, simulation, predictive modeling, and local-first tools.
            </p>
            <Link href="/projects/" className="selected-work-hint">
              OPEN FULL ARCHIVE <ArrowUpRight size={14} />
            </Link>
          </div>
        </header>
      </div>

      <div className="site-shell selected-work-stage">
        <div className="selected-work-track">
          {featured.map((project, index) => (
            <article
              className={`selected-work-card orbital-project-card orbital-project-card-${index + 1}`}
              key={project.id}
              data-reveal
            >
              <div
                className={`selected-work-visual orbital-project-art ${visualClasses[index]}`}
                aria-hidden="true"
              >
                {(project.imageUrl || !project.repoPrivate) && (
                  <img
                    className="project-art-image"
                    src={
                      project.imageUrl ||
                      `https://opengraph.githubassets.com/1/BezaleelPaul/${project.repoUrl.split('/').pop()}`
                    }
                    alt=""
                    loading="lazy"
                    decoding="async"
                    onError={(event) => {
                      const image = event.currentTarget;
                      const fallback = project.repoPrivate
                        ? ''
                        : `https://opengraph.githubassets.com/1/BezaleelPaul/${project.repoUrl.split('/').pop()}`;
                      if (fallback && image.src !== fallback) image.src = fallback;
                      else image.style.display = 'none';
                    }}
                  />
                )}
                <div className="project-art-image-shade" />
                <div className="project-art-topline">
                  <span>CASE 0{index + 1}</span>
                  <span className="project-art-live">
                    <i /> {project.status.toUpperCase()}
                  </span>
                </div>
                <span className="work-visual-index">0{index + 1} / 0{featured.length}</span>
                <span className="work-visual-label">{visualLabels[index]}</span>
                {project.id === 'voxera' && (
                  <div className="work-mise-mark">
                    <span>VOXERA</span>
                    <i /><i /><i />
                    <small>22 SCHEDULED LANGUAGES · VOICE &amp; AAC</small>
                  </div>
                )}
                {project.id === 'celestial-observatory-3d' && (
                  <div className="work-planet-system">
                    <i /><i /><i /><b />
                  </div>
                )}
                {project.id === 'nadicare-twin-engine' && (
                  <div className="work-vitals">
                    <span>HR</span>
                    <strong>↗</strong>
                    <svg viewBox="0 0 520 150" role="presentation">
                      <path d="M0 92 H82 L105 92 L128 34 L154 127 L180 70 L203 92 H286 L309 92 L330 51 L351 110 L372 78 L395 92 H520" />
                    </svg>
                    <small>MODEL / RECOVERY RESPONSE</small>
                  </div>
                )}
                {project.id === 'file-organizer-ecosystem' && (
                  <div className="work-mise-mark">
                    <span>MISE</span>
                    <i /><i /><i />
                    <small>LOCAL-FIRST · CROSS-PLATFORM</small>
                  </div>
                )}
                <span className="work-visual-caption">ENGINEERING STUDY</span>
              </div>

              <div className="selected-work-detail orbital-project-detail">
                <div className="selected-work-meta">
                  <span>0{index + 1}</span>
                  <span>{project.category}</span>
                  <span className="work-status">
                    <i /> {project.status}
                  </span>
                </div>
                <h3>{project.title}</h3>
                <p className="selected-work-tagline">{project.tagline}</p>
                <div className="selected-work-outcome">
                  <span className="orbital-eyebrow">ENGINEERING FOCUS</span>
                  <p>{project.metrics || project.description}</p>
                </div>

                <details className="mt-4 border-t border-white/10 pt-3 text-sm text-white/75">
                  <summary className="cursor-pointer select-none font-mono text-[11px] uppercase tracking-[0.14em] text-[#D7FF00] hover:opacity-85">
                    Read the case notes
                  </summary>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                        The problem
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-white/80">
                        {project.problem}
                      </p>
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                        The approach
                      </span>
                      <p className="mt-1 text-xs leading-relaxed text-white/80">
                        {project.solution}
                      </p>
                    </div>
                  </div>
                </details>

                <div className="selected-work-stack">
                  {project.stack.slice(0, 7).map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <div className="selected-work-links">
                  {project.repoPrivate ? (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/50">
                      <Lock size={13} /> PRIVATE REPO · CASE STUDY
                    </span>
                  ) : (
                    <a href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                      <Github size={15} /> SOURCE CODE <ArrowUpRight size={13} />
                    </a>
                  )}
                  {project.demoUrl && (
                    <Link href={project.demoUrl}>
                      LIVE EXPERIENCE <ArrowUpRight size={13} />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    aria-label={'Open ' + project.title + ' case study'}
                  >
                    EXPAND CASE STUDY <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
              <span className="project-card-corner project-card-corner-one" aria-hidden="true" />
              <span className="project-card-corner project-card-corner-two" aria-hidden="true" />
            </article>
          ))}
        </div>
      </div>

      <div className="site-shell selected-work-footer">
        <span>4 FEATURED CASE STUDIES</span>
        <Link href="/projects/">
          EXPLORE ALL {INITIAL_PROJECTS.length} PROJECTS <ArrowUpRight size={14} />
        </Link>
      </div>

      {activeProject && (
        <div
          className="case-study-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveProject(null);
          }}
        >
          <section
            className="case-study-expanded"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            <div className="case-study-expanded-top">
              <span>PROJECT CASE STUDY / {activeProject.category.toUpperCase()}</span>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close case study"
              >
                CLOSE <span aria-hidden="true">×</span>
              </button>
            </div>
            <div className="case-study-expanded-body">
              <p className="orbital-eyebrow">
                THE ENGINEERING / {activeProject.status.toUpperCase()}
              </p>
              <h2 id="case-study-title">{activeProject.title}</h2>
              <p className="case-study-expanded-tagline">{activeProject.tagline}</p>
              <div className="case-study-columns">
                <div>
                  <span>THE PROBLEM</span>
                  <p>{activeProject.problem}</p>
                </div>
                <div>
                  <span>THE APPROACH</span>
                  <p>{activeProject.solution}</p>
                </div>
              </div>
              <div className="case-study-highlights">
                <span>IMPLEMENTATION NOTES</span>
                <ul>
                  {activeProject.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="case-study-tech">
                {activeProject.stack.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
              <div className="case-study-actions">
                {activeProject.repoPrivate ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-white/55">
                    <Lock size={13} /> PRIVATE REPOSITORY · CASE STUDY ONLY
                  </span>
                ) : (
                  <a
                    href={activeProject.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github size={15} /> VIEW SOURCE <ArrowUpRight size={13} />
                  </a>
                )}
                {activeProject.demoUrl && (
                  <Link href={activeProject.demoUrl}>
                    OPEN LIVE PROJECT <ArrowUpRight size={13} />
                  </Link>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
