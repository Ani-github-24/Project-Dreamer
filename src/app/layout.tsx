import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Project Dreamer — Recursive Domain & Research Explorer',
  description:
    'Interactive infinite-drilldown radial orbital explorer for Computer Science domains, frontier research, and hardware co-design.',
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem('project-dreamer-theme-v1');
    var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="h-full w-full overflow-hidden bg-[#FAFAFC] text-slate-900 selection:bg-blue-500/15 selection:text-blue-900 dark:bg-[#070B14] dark:text-slate-100 dark:selection:bg-cyan-500/25 dark:selection:text-cyan-200">
        {children}
      </body>
    </html>
  );
}
