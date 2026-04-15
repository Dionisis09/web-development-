import './globals.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'Thesis Admin', description: 'A tiny thesis admin demo' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="el">
      <body>
        <div className="container">
          {children}
        </div>
      </body>
    </html>
  );
}
