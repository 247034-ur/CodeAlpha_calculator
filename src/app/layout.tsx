import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CodeAlpha - Calculator Task 2',
  description: 'A modern calculator app built with Next.js, TypeScript, and Tailwind CSS',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}