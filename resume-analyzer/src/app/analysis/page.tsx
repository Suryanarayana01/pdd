'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AnalysisPage() {
  const router = useRouter();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'upload' | 'review'>('upload');
  
  // Extracted details states for editing
  const [fileName, setFileName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [education, setEducation] = useState('');
  const [skills, setSkills] = useState('');
  const [rawText, setRawText] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      await processFile(droppedFile);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      await processFile(selectedFile);
    }
  };

  const processFile = async (selectedFile: File) => {
    const ext = selectedFile.name.split('.').pop()?.toLowerCase();
    if (ext !== 'pdf' && ext !== 'docx') {
      alert('Only PDF and DOCX files are supported.');
      return;
    }

    setFile(selectedFile);
    setLoading(true);

    const formData = new FormData();
    formData.append('resume', selectedFile);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      
      if (data.success) {
        const extData = data.extractedData;
        setFileName(data.fileName);
        setName(extData.name || '');
        setEmail(extData.email || '');
        setPhone(extData.phone || '');
        setEducation(extData.education || '');
        setSkills(extData.skills || '');
        setRawText(extData.rawText || '');
        setStep('review');
      } else {
        alert(data.error || 'Failed to parse resume');
        setFile(null);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('An error occurred during file upload and analysis.');
      setFile(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndRecommend = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName,
          name,
          email,
          phone,
          education,
          skills,
          rawText
        })
      });
      
      const data = await res.json();
      if (data.success) {
        router.push(`/jobs?resumeId=${data.resume.id}`);
      } else {
        alert(data.error || 'Failed to save resume details');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save resume details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '800px' }}>
      {step === 'upload' ? (
        <div style={{ textAlign: 'center' }}>
          <h1 className="heading-1" style={{ marginBottom: '1rem' }}>Resume Analysis Module</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '3rem' }}>
            Upload your resume in PDF or DOCX format. Our NLP engine will analyze the document, extract key metadata, and prepare recommendations.
          </p>

          <div 
            className={`card glass-panel uploader-area ${dragActive ? 'dragging' : ''}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" 
              onChange={handleFileChange} 
              style={{ display: 'none' }}
            />
            
            <div className="uploader-icon">
              {loading ? (
                <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1.5s linear infinite' }}>
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/>
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              )}
            </div>

            {loading ? (
              <div>
                <h3 className="heading-3" style={{ marginBottom: '0.5rem' }}>Analyzing Resume...</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Using Natural Language Processing to extract name, education, and skills.
                </p>
              </div>
            ) : (
              <div>
                <h3 className="heading-3" style={{ marginBottom: '0.5rem' }}>Drag & Drop your resume here</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Supports PDF or Word DOCX files (Max 5MB)
                </p>
                <button type="button" className="btn btn-primary" onClick={onButtonClick}>
                  Browse Files
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
            <div>
              <h1 className="heading-1">Review Profile</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                We extracted the following details. Please review and modify any errors before continuing.
              </p>
            </div>
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={() => { setStep('upload'); setFile(null); }}
              style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}
            >
              Upload Another
            </button>
          </div>

          <form onSubmit={handleSaveAndRecommend} className="card glass-panel" style={{ display: 'grid', gap: '1.5rem' }}>
            <div className="form-group">
              <label className="form-label">Candidate Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter candidate name"
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-input" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (123) 456-7890"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Education / Academic Background</label>
              <textarea 
                className="form-input" 
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                placeholder="e.g. Bachelor of Science in Computer Science - University of Maryland | GPA: 3.8"
                rows={2}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Extracted Skills (Comma-separated)</label>
              <textarea 
                className="form-input" 
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, TypeScript, SQL, Node.js, Project Management"
                rows={3}
              />
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                {skills ? skills.split(',').map((skill, idx) => (
                  skill.trim() && <span key={idx} className="badge">{skill.trim()}</span>
                )) : (
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                    No skills entered yet.
                  </span>
                )}
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <Link href="/dashboard" className="btn btn-outline">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving & Matching...' : 'Save & Match Jobs'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Animation CSS Helper */}
      <style jsx global>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
