import type { Metadata } from 'next';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { ScrollAnimations } from '@/components/motion/ScrollAnimations';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bezaleel Paul — Co-Founder (Software) at EvoGrow · Applied AI & Systems',
  description:
    'Co-Founder (Software) at EvoGrow LLP. B.Tech CSE at CMR University and BS Data Science at IIT Madras. Building Drishti Clinical AI, edge inference pipelines, and scalable software.',
  keywords: [
    'Bezaleel Paul',
    'EvoGrow',
    'Drishti Clinical AI',
    'Applied AI',
    'Software Engineering',
    'CMR University',
    'IIT Madras',
  ],
  authors: [{ name: 'Bezaleel Paul N', url: 'https://github.com/BezaleelPaul' }],
  openGraph: {
    title: 'Bezaleel Paul — Co-Founder (Software) at EvoGrow · Applied AI & Systems',
    description: 'EvoGrow Co-Founder (Software) · Applied AI · Full-Stack & Mobile Engineering',
    url: 'https://bezaleelpaul.github.io/',
    siteName: 'Bezaleel Paul',
    type: 'website',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <meta name="theme-color" content="#0A0A0F" />
      </head>
      <body>
        <div id="scroll-progress" aria-hidden="true" />
        <SmoothScroll />
        <ScrollAnimations />
        {children}
      </body>
    </html>
  );
}
