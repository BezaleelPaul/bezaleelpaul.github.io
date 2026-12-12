export function OrbitalAbout() {
  const principles = [
    'Start with the problem and the people using the product.',
    'Prefer clear, verifiable architecture over unnecessary complexity.',
    'Treat offline reliability, performance, and accessibility as core features.',
    'Build in public, ship real systems, and keep sharpening fundamentals.',
  ];

  return (
    <section id="about" className="orbital-about" aria-labelledby="about-title">
      <div className="site-shell">
        <div className="orbital-about-heading" data-reveal>
          <p className="orbital-eyebrow"><span>01</span> / PROFILE &amp; DIRECTION</p>
          <h2 id="about-title" className="orbital-about-title">
            ENGINEERING <span className="accent">SYSTEMS</span><br />
            BUILT TO <span className="outline-text">SHIP.</span>
          </h2>
        </div>

        <div className="orbital-about-grid">
          <div className="orbital-about-aside">
            <span className="orbital-coordinate">12°58&apos; N / 77°36&apos; E</span>
            <span className="orbital-status"><i /> BENGALURU, INDIA · EVOGROW CO-FOUNDER</span>
          </div>
          <div className="orbital-about-copy">
            <p className="orbital-about-lead" data-reveal>
              I&apos;m Bezaleel Paul N — Co-Founder (Software) at EvoGrow LLP and a software engineer building practical products across edge AI, mobile, and full-stack web.
            </p>
            <p data-reveal data-reveal-delay="80">
              Alongside leading software architecture and Drishti Clinical AI at EvoGrow, I study Computer Science and Engineering at CMR University and pursue the BS in Data Science programme at IIT Madras.
            </p>
            <p data-reveal data-reveal-delay="160">
              I care about the engineering behind the interface: calibrated on-device inference, clean APIs, 60 FPS responsiveness, and dependable behaviour in real-world environments.
            </p>
          </div>
        </div>

        <div className="orbital-education">
          <div className="orbital-subhead">
            <span>EDUCATION</span><span>01 — 02</span>
          </div>
          <article className="orbital-education-card" data-reveal>
            <div className="orbital-education-index">01</div>
            <div>
              <h3>CMR UNIVERSITY</h3>
              <p>B.Tech · Computer Science and Engineering</p>
            </div>
            <span className="orbital-education-period">2025 — 2029</span>
          </article>
          <article className="orbital-education-card" data-reveal data-reveal-delay="120">
            <div className="orbital-education-index">02</div>
            <div>
              <h3>IIT MADRAS</h3>
              <p>BS · Data Science and Applications</p>
            </div>
            <span className="orbital-education-period">2026 — PRESENT</span>
          </article>
        </div>

        <div className="orbital-principles">
          <div className="orbital-subhead">
            <span>OPERATING PRINCIPLES</span><span>HOW I WORK</span>
          </div>
          <div className="orbital-principle-grid">
            {principles.map((principle, index) => (
              <div className="orbital-principle" key={principle} data-reveal data-reveal-delay={String(index * 80)}>
                <span>0{index + 1}</span><p>{principle}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
