import React, { useState, useEffect } from 'react';
import SearchBar from '../components/SearchBar';
import JobCard from '../components/JobCard';
import { CheckCircle } from 'lucide-react';

export default function JobSearchPortal() {
  const candidateId = 101; // Hardcoded para MVP
  const [searchParams, setSearchParams] = useState({ query: '', location: '', employmentType: 'all', poderaOnly: false });
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());

  const fetchJobs = async () => {
    try {
      const queryStr = new URLSearchParams({
        query: searchParams.query || '',
        location: searchParams.location || '',
        employmentType: searchParams.employmentType || 'all',
        poderaOnly: searchParams.poderaOnly ? 'true' : 'false',
        candidateId
      }).toString();

      const response = await fetch(`/api/jobs/search?${queryStr}`);
      const data = await response.json();
      if (response.ok && data.success) {
        setJobs(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await fetch(`/api/candidate/${candidateId}/applications`);
      const data = await res.json();
      if (data.success) {
        const appliedSet = new Set(data.data.map(app => app.job_id));
        setAppliedJobIds(appliedSet);
      }
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchApplications();
  }, [searchParams]);

  const handleApply = async (job) => {
    try {
      const res = await fetch(`/api/candidate/${candidateId}/apply/${job.job_id || job.id}`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        alert('Te has postulado con éxito. Score de Match: ' + data.match_score);
        setAppliedJobIds(prev => new Set(prev).add(job.job_id || job.id));
      } else {
        alert(data.message);
      }
    } catch(e) {
      console.error(e);
    }
  };

  return (
    <div>
      <SearchBar 
        searchParams={searchParams}
        setSearchParams={setSearchParams}
        onSearch={fetchJobs}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--podera-blue)' }}>
          Vacantes Disponibles ({jobs.length})
        </h2>
        {searchParams.poderaOnly && (
          <span className="podera-badge">
            <CheckCircle size={14} /> Filtro Activo: Certificados PoderaGroup
          </span>
        )}
      </div>

      <div className="results-grid">
        {jobs.map(job => {
          const isApplied = appliedJobIds.has(job.job_id || job.id);
          return (
            <JobCard 
              key={job.job_id || job.id} 
              job={{ ...job, applied: isApplied, id: job.job_id || job.id }} 
              isCandidate={true}
              onApply={handleApply} 
            />
          );
        })}
      </div>
    </div>
  );
}
