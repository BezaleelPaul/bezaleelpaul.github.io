'use client';

const phrases = [
  'BUILD WITH INTENT',
  'MAKE THE COMPLEX USEFUL',
  'EVOGROW · SOFTWARE & AI',
  'SHIP · MEASURE · IMPROVE',
];

export function OrbitalMarquee() {
  return (
    <div
      className="orbital-marquee"
      aria-label="Build with intent. Make the complex useful. EvoGrow Software and AI. Ship, measure, improve."
    >
      <div className="orbital-marquee-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="orbital-marquee-group" key={copy}>
            {phrases.map((phrase) => (
              <span className="orbital-marquee-item" key={`${copy}-${phrase}`}>
                {phrase}
                <span className="orbital-marquee-star">✳</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
