import Link from 'next/link';

export default function Home() {
  return (
    <div className="container animate-fade-in">
      <div style={{ textAlign: 'center', maxWidth: '900px', margin: '5rem auto 4rem auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '0.4rem 1rem', borderRadius: '9999px', fontSize: '0.875rem', color: '#a5b4fc', marginBottom: '2rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', marginRight: '4px' }}></span>
          NLP Capstone Project
        </div>
        
        <h1 className="heading-1" style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>
          Intelligent <span className="text-gradient">Resume Analyzer</span> <br />& Job Recommendation System
        </h1>
        
        <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '3rem', maxWidth: '750px', margin: '0 auto 3rem auto', lineHeight: '1.7' }}>
          An advanced NLP-powered platform that automates resume screening, extracts key candidate profile metrics (Name, Contact info, Education, and Skills), and matches candidates against job descriptions in real time.
        </p>
        
        <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center' }}>
          <Link href="/analysis" className="btn btn-primary" style={{ padding: '1rem 2.25rem', fontSize: '1.05rem' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.25rem'}}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Upload & Analyze Resume
          </Link>
          <Link href="/dashboard" className="btn btn-outline" style={{ padding: '1rem 2.25rem', fontSize: '1.05rem' }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.25rem'}}>
              <rect x="3" y="3" width="7" height="9"/>
              <rect x="14" y="3" width="7" height="5"/>
              <rect x="14" y="12" width="7" height="9"/>
              <rect x="3" y="16" width="7" height="5"/>
            </svg>
            View Dashboard
          </Link>
        </div>

        <div className="dashboard-grid" style={{ marginTop: '6rem', textAlign: 'left' }}>
          <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <h3 className="heading-3">Module 1: Resume Analysis</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
              Upload resumes in PDF or DOCX format. The NLP engine extracts candidate details including name, contact details, structured education, and filters 100+ technical/soft skills.
            </p>
          </div>

          <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#c084fc', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
            </div>
            <h3 className="heading-3">Module 2: Job Recommendations</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
              Calculates semantic skill alignment and generates percentage matching scores. Shows detailed visual lists of matched and missing skills for candidate profiles.
            </p>
          </div>

          <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: 'rgba(236, 72, 153, 0.1)', color: '#f472b6', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 2 7 12 12 22 7 12 2"/>
                <polyline points="2 17 12 22 22 17"/>
                <polyline points="2 12 12 17 22 12"/>
              </svg>
            </div>
            <h3 className="heading-3">SQLite DB Storage & CRUD</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6' }}>
              Persists candidate profile data and matches. Allows full user editing of extracted NLP details, dynamic job listing management, and historical tracking via a sleek dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

