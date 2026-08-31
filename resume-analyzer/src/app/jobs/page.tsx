'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';

function JobsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryResumeId = searchParams.get('resumeId') || '';

  const [jobs, setJobs] = useState<any[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState(queryResumeId);
  const [resumeSkills, setResumeSkills] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Post Job Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('');
  const [jobLocation, setJobLocation] = useState('');
  const [jobSkillsReq, setJobSkillsReq] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [submittingJob, setSubmittingJob] = useState(false);

  useEffect(() => {
    // Sync state with URL parameter changes
    setSelectedResumeId(queryResumeId);
  }, [queryResumeId]);

  // Fetch resumes for the selector
  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const res = await fetch('/api/resumes');
        const data = await res.json();
        if (data.resumes) {
          setResumes(data.resumes);
        }
      } catch (error) {
        console.error('Error fetching resumes:', error);
      }
    };
    fetchResumes();
  }, []);

  // Fetch jobs and matching scores
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const url = selectedResumeId ? `/api/jobs?resumeId=${selectedResumeId}` : '/api/jobs';
      const res = await fetch(url);
      const data = await res.json();
      if (data.jobs) {
        setJobs(data.jobs);
        if (data.resumeSkills) {
          setResumeSkills(data.resumeSkills);
        } else {
          setResumeSkills('');
        }
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [selectedResumeId]);

  const handleResumeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const resumeId = e.target.value;
    setSelectedResumeId(resumeId);
    if (resumeId) {
      router.push(`/jobs?resumeId=${resumeId}`);
    } else {
      router.push('/jobs');
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle || !jobCompany || !jobSkillsReq) {
      alert('Please fill out all required fields.');
      return;
    }

    setSubmittingJob(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: jobTitle,
          company: jobCompany,
          location: jobLocation,
          skillsReq: jobSkillsReq,
          description: jobDesc,
        }),
      });

      const data = await res.json();
      if (data.success) {
        alert('Job posted successfully!');
        // Reset form
        setJobTitle('');
        setJobCompany('');
        setJobLocation('');
        setJobSkillsReq('');
        setJobDesc('');
        setShowAddForm(false);
        // Refetch listings
        fetchJobs();
      } else {
        alert(data.error || 'Failed to post job');
      }
    } catch (error) {
      console.error('Error posting job:', error);
      alert('Failed to post job. Please try again.');
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;

    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        // Remove from list
        setJobs(jobs.filter(j => j.id !== jobId));
      } else {
        alert(data.error || 'Failed to delete job');
      }
    } catch (error) {
      console.error('Error deleting job:', error);
      alert('Failed to delete job. Please try again.');
    }
  };

  // Process matching visual list
  const getSkillMatchList = (jobSkillsReqStr: string) => {
    if (!resumeSkills) return { matched: [], missing: jobSkillsReqStr.split(',').map(s => s.trim()) };
    
    const candidateSkills = resumeSkills.toLowerCase().split(',').map(s => s.trim());
    const requiredSkills = jobSkillsReqStr.split(',').map(s => s.trim());
    
    const matched: string[] = [];
    const missing: string[] = [];
    
    requiredSkills.forEach(skill => {
      if (candidateSkills.includes(skill.toLowerCase())) {
        matched.push(skill);
      } else {
        missing.push(skill);
      }
    });

    return { matched, missing };
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 70) return 'score-high';
    if (score >= 40) return 'score-medium';
    return 'score-low';
  };

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', marginBottom: '3rem' }}>
        <div>
          <h1 className="heading-1">Job Recommendation Module</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Match candidate resumes against job descriptions using NLP token analysis.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button 
            type="button" 
            className="btn btn-outline" 
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{marginRight: '0.25rem'}}>
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Post a New Job
          </button>
        </div>
      </div>

      {/* Post a Job Form Panel */}
      {showAddForm && (
        <div className="card glass-panel" style={{ marginBottom: '3rem', borderLeft: '4px solid var(--accent-color)' }}>
          <h2 className="heading-2" style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Post a New Job Opening</h2>
          <form onSubmit={handlePostJob} style={{ display: 'grid', gap: '1.5rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Job Title *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Frontend Developer" 
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Company Name *</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Acme Corporation" 
                  value={jobCompany}
                  onChange={(e) => setJobCompany(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Remote / Chicago, IL" 
                  value={jobLocation}
                  onChange={(e) => setJobLocation(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Required Skills (Comma-separated) *</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. React, TypeScript, Redux, Node.js" 
                value={jobSkillsReq}
                onChange={(e) => setJobSkillsReq(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Job Description</label>
              <textarea 
                className="form-input" 
                placeholder="Describe the job roles, responsibilities, and benefits..." 
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                rows={3}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submittingJob}>
                {submittingJob ? 'Posting...' : 'Create Job Listing'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Candidate Profile Selector */}
      <div className="card glass-panel" style={{ marginBottom: '3rem', display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ flex: '1', minWidth: '280px' }}>
          <label className="form-label" style={{ marginBottom: '0.5rem' }}>Select Profile to Match</label>
          <select 
            className="form-input" 
            value={selectedResumeId} 
            onChange={handleResumeChange}
            style={{ backgroundColor: 'var(--bg-primary)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            <option value="">-- View All Jobs (No active candidate) --</option>
            {resumes.map(r => (
              <option key={r.id} value={r.id}>{r.name} ({r.fileName})</option>
            ))}
          </select>
        </div>

        {resumeSkills && (
          <div style={{ flex: '2', minWidth: '320px' }}>
            <span className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Active Candidate Skills:</span>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {resumeSkills.split(',').map((skill, i) => (
                <span key={i} className="badge" style={{ backgroundColor: 'var(--accent-light)', borderColor: 'var(--accent-color)' }}>
                  {skill.trim()}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendation Listings */}
      <div style={{ display: 'grid', gap: '2rem' }}>
        {loading ? (
          // Skeletons
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card" style={{ height: '180px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="skeleton" style={{ width: '40%', height: '24px' }}></div>
              <div className="skeleton" style={{ width: '25%', height: '16px' }}></div>
              <div className="skeleton" style={{ width: '80%', height: '16px' }}></div>
              <div className="skeleton" style={{ width: '60%', height: '16px' }}></div>
            </div>
          ))
        ) : jobs.length === 0 ? (
          <div className="card glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <h3 className="heading-3" style={{ marginBottom: '0.5rem' }}>No Jobs Listed</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              There are no job postings in the database. Use "Post a New Job" to create one.
            </p>
          </div>
        ) : (
          jobs.map(job => {
            const { matched, missing } = getSkillMatchList(job.skillsReq);
            return (
              <div key={job.id} className="card glass-panel" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '2rem' }}>
                <div style={{ flex: '1', minWidth: '300px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 className="heading-2" style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>{job.title}</h3>
                      <p style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>
                        {job.company} • <span style={{ color: 'var(--accent-color)' }}>{job.location || 'Remote'}</span>
                      </p>
                    </div>
                    
                    <button 
                      type="button" 
                      className="btn btn-danger" 
                      onClick={() => handleDeleteJob(job.id)}
                      style={{ padding: '0.4rem', borderRadius: '8px', minWidth: '32px', height: '32px' }}
                      title="Delete Job"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        <line x1="10" y1="11" x2="10" y2="17"/>
                        <line x1="14" y1="11" x2="14" y2="17"/>
                      </svg>
                    </button>
                  </div>

                  <p style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6' }}>
                    {job.description}
                  </p>

                  <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {selectedResumeId ? (
                      <>
                        {matched.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success-color)', textTransform: 'uppercase', minWidth: '100px' }}>Matched Skills:</span>
                            {matched.map((s, idx) => (
                              <span key={idx} className="badge badge-success">{s}</span>
                            ))}
                          </div>
                        )}
                        {missing.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f87171', textTransform: 'uppercase', minWidth: '100px' }}>Missing Skills:</span>
                            {missing.map((s, idx) => (
                              <span key={idx} className="badge-danger" style={{ display: 'inline-block', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600 }}>{s}</span>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', minWidth: '100px' }}>Required Skills:</span>
                        {job.skillsReq.split(',').map((req: string, idx: number) => (
                          <span key={idx} className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.04)', color: 'var(--text-secondary)', borderColor: 'rgba(255,255,255,0.06)' }}>
                            {req.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {job.matchScore !== undefined && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minWidth: '120px' }}>
                    <div 
                      className={`score-ring ${getScoreColorClass(job.matchScore)}`} 
                      style={{ '--percentage': `${job.matchScore * 3.6}deg` } as React.CSSProperties}
                    >
                      <div className="score-text">
                        <span>{job.matchScore}%</span>
                      </div>
                    </div>
                    <span style={{ marginTop: '0.75rem', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                      Skill Match
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="container">Loading recommendations...</div>}>
      <JobsContent />
    </Suspense>
  );
}
