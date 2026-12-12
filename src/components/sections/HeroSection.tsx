'use client';

import { PortraitDepth } from '@/components/sections/PortraitDepth';

const basePath = process.env.NEXT_PUBLIC_SITE_BASE_PATH ?? '';

export function HeroSection() {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="site-shell hero-topline">
        <span className="inline-flex items-center gap-2">
          <img
            src="/evogrow.jpeg"
            alt="EvoGrow Logo"
            className="w-5 h-5 rounded object-cover shrink-0"
          />
          01 / Co-Founder (Software) · EvoGrow LLP
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <a className="hero-contact" href="tel:+917892347356">+91 7892347356 ↗</a>
          <a className="hero-contact" href="mailto:bezaleel321@gmail.com">BEZALEEL321@GMAIL.COM ↗</a>
        </div>
      </div>

      <div className="site-shell hero-main">
        <div className="hero-copy">
          <p className="hero-kicker">APPLIED AI · SOFTWARE ENGINEERING · BENGALURU</p>
          <h1 id="hero-title" className="display hero-title">
            <span>Bezaleel</span>
            <span className="second-line outline-text">Paul.</span>
          </h1>
          <p className="hero-subtitle">
            Co-Founder (Software) at EvoGrow LLP and CS &amp; Data Science undergraduate (CMR University · IIT Madras), engineering offline-first clinical AI and dependable software systems.
          </p>
          <div className="hero-actions">
            <a className="action-button primary" href="#projects">
              View selected work <span aria-hidden="true">↗</span>
            </a>
            <a className="action-button secondary" href={`${basePath}/resume/`}>
              View / Print Résumé <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero-stats" aria-label="Current focus">
            <div className="hero-stat"><strong>EvoGrow</strong><span>Co-Founder · Software</span></div>
            <div className="hero-stat"><strong>Drishti</strong><span>INT8 Edge Clinical AI</span></div>
            <div className="hero-stat"><strong>CS + DS</strong><span>CMR Univ · IIT Madras</span></div>
          </div>
        </div>

        <div
          className="hero-portrait-wrap"
          role="region"
          aria-label="Interactive portrait: move pointer to tilt, click to emit ripple"
        >
          <PortraitDepth />
        </div>
      </div>

      <div className="site-shell hero-bottomline">
        <span>ENGINEERED WITH INTENT</span>
        <span>SCROLL TO EXPLORE ↓</span>
      </div>
    </section>
  );
}
