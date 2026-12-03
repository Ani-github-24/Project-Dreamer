import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Project Dreamer — Recursive Domain & Research Explorer',
  description:
    'Interactive infinite-drilldown radial orbital explorer for Computer Science domains, frontier research, and hardware co-design.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full w-full overflow-hidden bg-[#FAFAFC] text-slate-900 selection:bg-blue-500/15 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
