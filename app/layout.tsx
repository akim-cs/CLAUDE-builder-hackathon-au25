import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Grade Calculator',
  description: 'Calculate your current grade, required scores, and track performance',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

