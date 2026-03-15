import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-heading',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Clareo CRM',
  description: 'CRM for Clareo fractional CFO consultancy',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv">
      <head>
        <meta charSet="utf-8" />
      </head>
      <body className={`${montserrat.variable} font-body bg-oat text-graphite antialiased`}>
        {children}
      </body>
    </html>
  );
}
