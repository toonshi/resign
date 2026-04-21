'use client';

import { useState, useEffect, useRef } from 'react';
import { useCompletion } from 'ai/react';
import { Github, Loader2, Download, FileText, Layout } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: true,
  theme: 'default',
  securityLevel: 'loose',
});

const Mermaid = ({ chart }: { chart: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      mermaid.render(`mermaid-${Math.random().toString(36).substr(2, 9)}`, chart).then(({ svg }) => {
        if (ref.current) {
          ref.current.innerHTML = svg;
        }
      });
    }
  }, [chart]);

  return <div ref={ref} className="mermaid-chart" />;
};

export default function Home() {
  const [repoUrl, setRepoUrl] = useState('');
  const { completion, complete, isLoading, setCompletion } = useCompletion({
    api: '/api/generate',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl) return;
    setCompletion('');
    await complete('', { body: { repoUrl } });
  };

  return (
    <div className="container">
      <header>
        <div className="logo">
          <Layout size={24} />
          <span>Capstone Report Generator</span>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>Generate your Capstone Report in seconds</h1>
          <p>Paste your GitHub repository link and let AI do the heavy lifting of writing your academic report.</p>
          
          <form onSubmit={handleSubmit} className="input-group">
            <div className="input-wrapper">
              <Github className="icon" size={20} />
              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repo"
                disabled={isLoading}
              />
            </div>
            <button type="submit" disabled={isLoading || !repoUrl}>
              {isLoading ? (
                <>
                  <Loader2 className="spinner" size={20} />
                  Generating...
                </>
              ) : (
                'Generate Report'
              )}
            </button>
          </form>
        </section>

        {completion && (
          <section className="report-container">
            <div className="report-header">
              <h2>Generated Report</h2>
              <div className="actions">
                <button className="secondary" onClick={() => window.print()}>
                  <Download size={16} />
                  Export as PDF
                </button>
              </div>
            </div>
            <div className="report-content prose">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-mermaid/.exec(className || '');
                    const chart = String(children).replace(/\n$/, '');
                    if (!inline && match) {
                      return <Mermaid chart={chart} />;
                    }
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  },
                }}
              >
                {completion}
              </ReactMarkdown>
            </div>
          </section>
        )}
      </main>

      <style jsx>{`
        .container {
          max-width: 1000px;
          margin: 0 auto;
          padding: 2rem;
          font-family: var(--font-geist-sans), sans-serif;
          color: #1a1a1a;
        }

        header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4rem;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: 700;
          font-size: 1.25rem;
          color: #2563eb;
        }

        .hero {
          text-align: center;
          margin-bottom: 4rem;
        }

        h1 {
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 1rem;
          letter-spacing: -0.025em;
          color: #111827;
        }

        p {
          font-size: 1.25rem;
          color: #4b5563;
          margin-bottom: 2.5rem;
        }

        .input-group {
          display: flex;
          gap: 1rem;
          max-width: 700px;
          margin: 0 auto;
        }

        .input-wrapper {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-wrapper .icon {
          position: absolute;
          left: 1rem;
          color: #9ca3af;
        }

        input {
          width: 100%;
          padding: 1rem 1rem 1rem 3rem;
          border: 2px solid #e5e7eb;
          border-radius: 0.75rem;
          font-size: 1rem;
          transition: all 0.2s;
          background: #f9fafb;
        }

        input:focus {
          outline: none;
          border-color: #2563eb;
          background: white;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
        }

        button {
          padding: 0 2rem;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 0.75rem;
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s;
          white-space: nowrap;
        }

        button:hover:not(:disabled) {
          background: #1d4ed8;
          transform: translateY(-1px);
        }

        button:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        .report-container {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          padding: 3rem;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          margin-top: 4rem;
        }

        .report-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #f3f4f6;
          padding-bottom: 1.5rem;
          margin-bottom: 2rem;
        }

        .report-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
        }

        button.secondary {
          background: #f3f4f6;
          color: #374151;
          padding: 0.5rem 1rem;
        }

        button.secondary:hover {
          background: #e5e7eb;
        }

        .report-content {
          color: #374151;
          font-family: serif;
          line-height: 1.8;
          font-size: 1.1rem;
        }

        .report-content :global(h1) {
          font-size: 2rem;
          font-weight: 800;
          margin-top: 2rem;
          margin-bottom: 1rem;
          color: #111827;
        }

        .report-content :global(h2) {
          font-size: 1.5rem;
          font-weight: 700;
          margin-top: 1.5rem;
          margin-bottom: 0.75rem;
          color: #1f2937;
        }

        .report-content :global(p) {
          margin-bottom: 1.5rem;
          text-align: justify;
        }

        .report-content :global(ul) {
          margin-bottom: 1.5rem;
          padding-left: 1.5rem;
        }

        .mermaid-chart {
          margin: 2rem 0;
          display: flex;
          justify-content: center;
        }
      `}</style>
    </div>
  );
}
