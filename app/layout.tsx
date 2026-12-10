import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './globals.css';

export const metadata: Metadata = {
  title: 'Cresco — A wishlist for your life',
  description: 'Everything you want. Everything you’re working towards. Every possibility in between.',
};

export default function Layout({children}: {children: React.ReactNode}) {
  return <html lang="en-CA"><body>{children}</body></html>;
}
