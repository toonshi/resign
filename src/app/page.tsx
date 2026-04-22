'use client';

import { useState, useEffect, useRef } from 'react';
import { useCompletion } from 'ai/react';
import { Github, Loader2, Download, FileText, Layout, ChevronRight, Zap, Search, Edit3, CheckCircle2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import mermaid from 'mermaid';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { ReportDocument } from '@/components/ReportDocument';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: true,
  theme: 'dark',
  securityLevel: 'loose',
});

const Mermaid = ({ chart }: { chart: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) {
      mermaid.render(`mermaid-${Math.random().toString(36).substr(2, 9)}`, chart).then(({ svg }) => {
        if (ref.current) ref.current.innerHTML = svg;
      });
    }
  }, [chart]);
  return <div ref={ref} className="mermaid-chart" />;
};

const SECTIONS = [
  { id: 'analysis', label: 'Chapter 4: Requirements Analysis', icon: <Search size={18} /> },
  { id: 'design', label: 'Chapter 5: System Design', icon: <Layout size={18} /> },
  { id: 'implementation', label: 'Chapter 6: Implementation', icon: <Zap size={18} /> },
  { id: 'final', label: 'Conclusion & References', icon: <CheckCircle2 size={18} /> },
];

export default function Home() {
  const [repoUrl, setRepoUrl] = useState('');
  const [studentName, setStudentName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [refinement, setRefinement] = useState('');
  const workspaceRef = useRef<HTMLDivElement>(null);
  
  const { completion, complete, isLoading, setCompletion } = useCompletion({
    api: '/api/generate',
    onResponse: () => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  useEffect(() => { setIsMounted(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl) return;
    setCompletion('');
    setActiveSection('analysis');
    await complete('', { body: { repoUrl, studentName, registrationNumber } });
  };

  const handleRefine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refinement) return;
    await complete(refinement, { body: { repoUrl, isRefinement: true, currentReport: completion } });
    setRefinement('');
  };

  return (
    <div className="app-container">
      <div className="hyper-bg"></div>
      
      <nav className="glass-nav">
        <div className="logo">
          <div className="logo-icon"><Zap size={20} fill="currentColor" /></div>
          <span>CUK <span className="text-hyper">CORE</span></span>
        </div>
        <div className="nav-links">
          <a href="#">Guidelines</a>
          <a href="#">Examples</a>
          <button className="btn-primary-sm">Get Help</button>
        </div>
      </nav>

      <main className="content">
        <div className="hero-section">
          <h1 className="hyper-title">Project <span className="text-gradient">Transcend</span></h1>
          <p className="subtitle">High-fidelity academic engineering for SCM students.</p>
          
          <div className="glass-card main-form">
            <form onSubmit={handleSubmit}>
              <div className="input-row">
                <div className="input-group flex-2">
                  <label>Repository</label>
                  <div className="input-wrapper">
                    <Github className="icon" size={18} />
                    <input type="text" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="github.com/..." required />
                  </div>
                </div>
                <div className="input-group">
                  <label>Student Name</label>
                  <input type="text" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="John Doe" />
                </div>
              </div>
              <div className="input-row">
                <div className="input-group">
                  <label>Reg Number</label>
                  <input type="text" value={registrationNumber} onChange={(e) => setRegistrationNumber(e.target.value)} placeholder="BIT-001/2022" />
                </div>
                <div className="input-group">
                  <label>Style Example (Optional)</label>
                  <input type="file" className="file-input" />
                </div>
              </div>
              <button type="submit" className="hyper-btn" disabled={isLoading}>
                {isLoading ? <Loader2 className="spinner" size={20} /> : 'GENERATE TECHNICAL REPORT'}
              </button>
            </form>
          </div>
        </div>

        {/* WORKSPACE SECTION */}
        {(completion || isLoading) && (
          <div className="report-workspace" ref={workspaceRef}>
            <aside className="status-sidebar">
              <div className="sidebar-group">
                <label className="group-label">Generation Pipeline</label>
                {SECTIONS.map((s) => (
                  <div key={s.id} className={`status-item ${activeSection === s.id ? 'active' : ''}`}>
                    <div className="status-icon">{s.icon}</div>
                    <span>{s.label}</span>
                    {activeSection === s.id && isLoading && <div className="pulse-dot"></div>}
                  </div>
                ))}
              </div>
              
              <div className="refine-box">
                <label><Edit3 size={14} /> Refine Report</label>
                <textarea 
                  value={refinement}
                  onChange={(e) => setRefinement(e.target.value)}
                  placeholder="e.g. 'Expand Chapter 5 with more detail'"
                />
                <button onClick={handleRefine} className="refine-btn" disabled={isLoading}>
                  {isLoading ? 'Processing...' : 'Apply Changes'}
                </button>
              </div>
              
              {isMounted && completion && (
                <PDFDownloadLink
                  document={<ReportDocument data={{ title: repoUrl.split('/').pop() || 'Report', studentName, regNo: registrationNumber, supervisor: 'Dr. Supervisor', projectType: 'FINAL REPORT', monthYear: 'APRIL 2026', content: completion }} />}
                  fileName="Technical_Report.pdf"
                  className="download-btn-hyper"
                >
                  {({ loading }) => loading ? 'Preparing...' : 'EXPORT OFFICIAL PDF'}
                </PDFDownloadLink>
              )}
            </aside>

            <section className="glass-card editor-preview">
              <div className="preview-header">
                <Edit3 size={16} /> <span>Live Technical Preview</span>
                {isLoading && <span className="streaming-indicator">AI is writing...</span>}
              </div>
              <div className="preview-content">
                {completion ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                    code({ node, inline, className, children, ...props }: any) {
                      const match = /language-mermaid/.exec(className || '');
                      return !inline && match ? <Mermaid chart={String(children)} /> : <code className={className} {...props}>{children}</code>;
                    }
                  }}>{completion}</ReactMarkdown>
                ) : (
                  <div className="loading-placeholder">
                    <Loader2 className="spinner" size={40} />
                    <p>Analyzing repository architecture...</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </main>

      <style jsx>{`
        .app-container {
          min-height: 100vh;
          background: #050505;
          color: #e5e7eb;
          font-family: 'Inter', system-ui, sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        .hyper-bg {
          position: fixed;
          top: -10%;
          right: -10%;
          width: 50%;
          height: 50%;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, rgba(0, 0, 0, 0) 70%);
          z-index: 0;
          pointer-events: none;
        }

        .glass-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem 4rem;
          background: rgba(10, 10, 10, 0.8);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: 800;
          font-size: 1.25rem;
          letter-spacing: -0.05em;
        }

        .logo-icon {
          background: #3b82f6;
          padding: 0.4rem;
          border-radius: 0.5rem;
          color: white;
          box-shadow: 0 0 15px rgba(59, 130, 246, 0.5);
        }

        .text-hyper { color: #3b82f6; }

        .nav-links { display: flex; align-items: center; gap: 2rem; }
        .nav-links a { font-size: 0.9rem; font-weight: 500; opacity: 0.6; transition: 0.2s; }
        .nav-links a:hover { opacity: 1; color: #3b82f6; }

        .content {
          position: relative;
          z-index: 1;
          max-width: 1400px;
          margin: 0 auto;
          padding: 4rem 2rem;
        }

        .hero-section { text-align: center; margin-bottom: 6rem; }
        
        .hyper-title {
          font-size: 4.5rem;
          font-weight: 900;
          letter-spacing: -0.05em;
          margin-bottom: 1rem;
          line-height: 1;
        }

        .text-gradient {
          background: linear-gradient(to right, #3b82f6, #8b5cf6, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .subtitle { font-size: 1.25rem; opacity: 0.5; margin-bottom: 3rem; }

        .glass-card {
          background: rgba(20, 20, 20, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 1.5rem;
          padding: 2.5rem;
        }

        .main-form { max-width: 800px; margin: 0 auto; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5); }

        .input-row { display: flex; gap: 1.5rem; margin-bottom: 1.5rem; }
        .flex-2 { flex: 2; }

        .input-group { flex: 1; }
        .input-group label { display: block; font-size: 0.75rem; text-transform: uppercase; font-weight: 700; color: #6b7280; margin-bottom: 0.5rem; letter-spacing: 0.05em; text-align: left; }

        .input-wrapper { position: relative; display: flex; align-items: center; }
        .input-wrapper .icon { position: absolute; left: 1rem; color: #4b5563; }

        input, .file-input {
          width: 100%;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          color: white;
          font-size: 0.95rem;
          transition: 0.2s;
        }

        .input-wrapper input { padding-left: 3rem; }
        input:focus { outline: none; border-color: #3b82f6; box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1); }

        .hyper-btn {
          width: 100%;
          background: #3b82f6;
          color: white;
          padding: 1.25rem;
          border-radius: 1rem;
          font-weight: 800;
          font-size: 1.1rem;
          letter-spacing: 0.05em;
          border: none;
          cursor: pointer;
          transition: 0.3s;
          box-shadow: 0 10px 20px rgba(59, 130, 246, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
        }

        .hyper-btn:hover:not(:disabled) { background: #2563eb; transform: translateY(-2px); box-shadow: 0 15px 30px rgba(59, 130, 246, 0.4); }

        .report-workspace { display: grid; grid-template-columns: 350px 1fr; gap: 2rem; margin-top: 4rem; scroll-margin-top: 100px; }

        .status-sidebar { display: flex; flex-direction: column; gap: 1.5rem; }
        .sidebar-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .group-label { font-size: 0.65rem; font-weight: 800; text-transform: uppercase; color: #4b5563; margin-bottom: 0.5rem; letter-spacing: 0.1em; }

        .status-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 0.75rem;
          border: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 0.85rem;
        }

        .status-item.active { background: rgba(59, 130, 246, 0.1); border-color: rgba(59, 130, 246, 0.3); color: #3b82f6; }

        .refine-box {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 1.25rem;
          border-radius: 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .refine-box label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; color: #6b7280; display: flex; align-items: center; gap: 0.5rem; }

        .refine-box textarea {
          width: 100%;
          height: 100px;
          background: rgba(0, 0, 0, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 0.5rem;
          padding: 0.75rem;
          color: white;
          font-size: 0.875rem;
          resize: none;
        }

        .refine-btn {
          background: rgba(255, 255, 255, 0.1);
          color: white;
          padding: 0.6rem;
          border: none;
          border-radius: 0.5rem;
          font-weight: 600;
          font-size: 0.8rem;
          cursor: pointer;
          transition: 0.2s;
        }

        .refine-btn:hover:not(:disabled) { background: #3b82f6; }

        .pulse-dot {
          width: 6px;
          height: 6px;
          background: #3b82f6;
          border-radius: 50%;
          margin-left: auto;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(2.5); opacity: 0; }
        }

        .download-btn-hyper {
          background: #10b981;
          color: white;
          padding: 1.25rem;
          border-radius: 1rem;
          text-align: center;
          font-weight: 800;
          text-decoration: none;
          transition: 0.3s;
          box-shadow: 0 10px 20px rgba(16, 185, 129, 0.2);
          font-size: 0.9rem;
        }

        .download-btn-hyper:hover { background: #059669; transform: translateY(-2px); }

        .editor-preview { padding: 0; overflow: hidden; display: flex; flex-direction: column; min-height: 800px; box-shadow: 0 30px 60px -12px rgba(0, 0, 0, 0.5); }

        .preview-header {
          padding: 1rem 2rem;
          background: rgba(0, 0, 0, 0.2);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          color: #6b7280;
        }

        .streaming-indicator { margin-left: auto; color: #3b82f6; font-size: 0.7rem; animation: blink 1s infinite; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

        .preview-content {
          flex: 1;
          padding: 4rem;
          overflow-y: auto;
          background: #ffffff;
          color: #1f2937;
          font-family: 'Times New Roman', serif;
          line-height: 2;
        }

        .loading-placeholder { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #9ca3af; gap: 1.5rem; }

        .preview-content :global(h1), .preview-content :global(h2) {
          text-transform: uppercase;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 0.5rem;
          margin-top: 2rem;
        }

        .mermaid-chart { background: #1a1a1a; padding: 2rem; border-radius: 1rem; margin: 2rem 0; }
        
        .spinner { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
