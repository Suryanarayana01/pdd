export default function AboutPage() {
  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <h1 className="heading-1" style={{ textAlign: 'center', marginBottom: '2rem' }}>About the Project</h1>
      
      <div className="card glass-panel" style={{ marginBottom: '2rem' }}>
        <h2 className="heading-2">Project Overview</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          The <strong>Intelligent Resume Analyzer and Job Recommendation System</strong> is a capstone project built using Natural Language Processing (NLP). It is designed to bridge the gap between job seekers and available opportunities by automatically analyzing resumes and recommending the most suitable jobs based on skill matching.
        </p>
        <p style={{ color: 'var(--text-secondary)' }}>
          This system completely automates the traditional manual screening process, saving time for both applicants and recruiters.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 className="heading-2" style={{ fontSize: '1.25rem' }}>Resume Analysis Module</h3>
          <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.5rem', marginTop: '1rem' }}>
            <li style={{ marginBottom: '0.5rem' }}>PDF Upload & Text Extraction</li>
            <li style={{ marginBottom: '0.5rem' }}>Automated Entity Recognition (Name, Contact)</li>
            <li style={{ marginBottom: '0.5rem' }}>Keyword-based NLP Skill Extraction</li>
            <li>Detailed Analysis Reporting</li>
          </ul>
        </div>
        
        <div className="card">
          <h3 className="heading-2" style={{ fontSize: '1.25rem' }}>Job Recommendation Module</h3>
          <ul style={{ color: 'var(--text-secondary)', paddingLeft: '1.5rem', marginTop: '1rem' }}>
            <li style={{ marginBottom: '0.5rem' }}>Database of Available Jobs</li>
            <li style={{ marginBottom: '0.5rem' }}>Intelligent Skill Matching Algorithm</li>
            <li style={{ marginBottom: '0.5rem' }}>Percentage-based Match Scoring</li>
            <li>Top 5 Personalized Recommendations</li>
          </ul>
        </div>
      </div>

      <div className="card glass-panel" style={{ marginTop: '2rem', textAlign: 'center' }}>
        <h3 className="heading-2" style={{ fontSize: '1.25rem' }}>Technology Stack</h3>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1rem' }}>
          <span className="badge">Next.js (React)</span>
          <span className="badge">TypeScript</span>
          <span className="badge">Node.js</span>
          <span className="badge">Compromise (NLP)</span>
          <span className="badge">PDF-Parse</span>
          <span className="badge">SQLite</span>
          <span className="badge">Prisma ORM</span>
        </div>
      </div>
    </div>
  );
}
