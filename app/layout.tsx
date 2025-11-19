import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Agentic Presenter',
  description: 'Generate presentation slides from a prompt',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="header">
            <h1>Agentic Presenter</h1>
            <nav>
              <a href="/" className="brand">Home</a>
              <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="footer">? {new Date().getFullYear()} Agentic Presenter</footer>
        </div>
      </body>
    </html>
  );
}
