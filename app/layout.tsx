import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cresco — Grow into your future',
  description: 'Explore your financial multiverse. Discover who you are, who you could become, and the little choices that connect the two.',
};

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en-CA"><body>{children}</body></html>;
}
