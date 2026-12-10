import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cresco — Grow into your future',
  description: 'One life. Different choices. Endless possibilities. Discover where your money could take you.',
};

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en-CA"><body>{children}</body></html>;
}
