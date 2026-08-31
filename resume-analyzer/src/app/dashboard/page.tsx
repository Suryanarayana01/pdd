'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function DashboardPage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const resumesRes = await fetch('/api/resumes');
      const resumesData = await resumesRes.json();
      if (resumesData.resumes) {
        setResumes(resumesData.resumes);
      }

      const jobsRes = await fetch('/api/jobs');
      const jobsData = await jobsRes.json();
      if (jobsData.jobs) {
        setTotalJobs(jobsData.jobs.length);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteResume = async (resumeId: string) => {
    if (!confirm('Are you sure you want to delete this resume analysis record? This will also delete all associated recommendations.')) {
      return;
    }

    try {
      const res = await fetch(`/api/resumes/${resumeId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        // Remove from local state
        setResumes(resumes.filter(r => r.id !== resumeId));
      } else {
        alert(data.error || 'Failed to delete resume');
      }
    } catch (error) {
      console.error('Error deleting resume:', error);
      alert('An error occurred. Please try again.');
    }
  };

  // Calculate statistics
  const totalResumes = resumes.length;
  
  // Calculate average matching score across all recommendations
  let matchScoresSum = 0;
  let recommendationsCount = 0;
  resumes.forEach(r => {
    if (r.recommendations && r.recommendations.length > 0) {
      r.recommendations.forEach((rec: any) => {
        matchScoresSum += rec.matchScore;
        recommendationsCount++;
      });
    }
  });
  const avgMatchScore = recommendationsCount > 0 ? Math.round(matchScoresSum / recommendationsCount) : 0;

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '3rem' }}>
        <div>
          <h1 className="heading-1">Professional Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Monitor and manage analyzed resumes and job recommendation scores.
          </p>
        </div>
        <Link href="/analysis" className="btn btn-primary">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.25rem'}}>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
          Analyze New Resume
        </Link>
      </div>

      {loading ? (
        <div>
          {/* Stats Skeletons */}
          <div className="stats-grid">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card" style={{ height: '120px' }}>
                <div className="skeleton" style={{ width: '50%', height: '16px', marginBottom: '1rem' }}></div>
                <div className="skeleton" style={{ width: '30%', height: '32px' }}></div>
              </div>
            ))}
          </div>
          {/* List Skeletons */}
          <div style={{ display: 'grid', gap: '2rem' }}>
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="card" style={{ height: '200px' }}>
                <div className="skeleton" style={{ width: '30%', height: '24px', marginBottom: '1rem' }}></div>
                <div className="skeleton" style={{ width: '80%', height: '16px', marginBottom: '0.5rem' }}></div>
                <div className="skeleton" style={{ width: '60%', height: '16px' }}></div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Stats Section */}
          <div className="stats-grid">
            <div className="card glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818cf8', width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg>
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Resumes</p>
                <h3 className="heading-1" style={{ fontSize: '2rem', marginBottom: 0 }}>{totalResumes}</h3>
              </div>
            </div>

            <div className="card glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#c084fc', width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
                </svg>
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Jobs</p>
                <h3 className="heading-1" style={{ fontSize: '2rem', marginBottom: 0 }}>{totalJobs}</h3>
              </div>
            </div>

            <div className="card glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34d399', width: '56px', height: '56px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Avg. Match Score</p>
                <h3 className="heading-1" style={{ fontSize: '2rem', marginBottom: 0 }}>{avgMatchScore}%</h3>
              </div>
            </div>
          </div>

          {/* Resumes List Section */}
          {resumes.length === 0 ? (
            <div className="card glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
              <h3 className="heading-2">No Resumes Analyzed Yet</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                Upload your first resume to get started and see NLP-based entity and skill extraction in action.
              </p>
              <Link href="/analysis" className="btn btn-primary">
                Go to Analysis Module
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '2rem' }}>
              {resumes.map(resume => (
                <div key={resume.id} className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
                    <div>
                      <h3 className="heading-2" style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>
                        {resume.name || 'Unknown Candidate'}
                      </h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        {resume.email ? <span>{resume.email} • </span> : null}
                        {resume.phone ? <span>{resume.phone} • </span> : null}
                        <span>Uploaded on {new Date(resume.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <Link href={`/jobs?resumeId=${resume.id}`} className="btn btn-outline" style={{ fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
                        Match Jobs
                      </Link>
                      <button 
                        type="button" 
                        className="btn btn-danger" 
                        onClick={() => handleDeleteResume(resume.id)}
                        style={{ fontSize: '0.85rem', padding: '0.5rem' }}
                        title="Delete Resume"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                          <line x1="10" y1="11" x2="10" y2="17"/>
                          <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Extracted Academic Background</span>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 500 }}>
                      {resume.education || 'No education information extracted.'}
                    </p>
                  </div>

                  <div>
                    <span className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Extracted Skills</span>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      {resume.skills ? resume.skills.split(',').map((skill: string, idx: number) => (
                        <span key={idx} className="badge">{skill.trim()}</span>
                      )) : (
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                          No skills detected.
                        </span>
                      )}
                    </div>
                  </div>

                  {resume.recommendations && resume.recommendations.length > 0 && (
                    <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
                      <span className="form-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Top Matching Job Offers</span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                        {resume.recommendations.map((rec: any) => (
                          <div 
                            key={rec.id} 
                            style={{ 
                              padding: '1rem', 
                              backgroundColor: 'rgba(255,255,255,0.02)', 
                              borderRadius: '10px', 
                              border: '1px solid rgba(255,255,255,0.04)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <div style={{ overflow: 'hidden', paddingRight: '0.5rem' }}>
                              <h4 style={{ fontWeight: 600, fontSize: '0.9rem', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {rec.job.title}
                              </h4>
                              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                {rec.job.company}
                              </p>
                            </div>
                            <span 
                              style={{ 
                                fontWeight: 800, 
                                fontSize: '0.95rem',
                                color: rec.matchScore >= 70 ? 'var(--success-color)' : rec.matchScore >= 40 ? 'var(--warning-color)' : 'var(--danger-color)'
                              }}
                            >
                              {rec.matchScore}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
