import React from 'react';
import { MapPin, Building, Award, Calendar, DollarSign } from 'lucide-react';

export default function JobCard({ job, onSelectJob, onApply, isCandidate }) {
  const skillsArray = job.required_skills_list 
    ? job.required_skills_list.split(', ') 
    : ['React', 'Node.js'];

  return (
    <div className="job-card">
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
              {job.company_name || 'Tech Solutions Inc.'}
            </span>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--podera-blue)', marginTop: '2px' }}>
              {job.title}
            </h3>
          </div>
          {job.podera_verified_matches > 0 && (
            <div className="podera-badge" title="Tus habilidades validadas por PoderaGroup te otorgan prioridad">
              <Award size={14} /> Podera Boost
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '16px', fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={16} /> {job.location}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Building size={16} /> {job.employment_type || 'Full-time'}
          </span>
        </div>

        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {job.description}
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
          {skillsArray.map((skill, index) => (
            <span 
              key={index}
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                padding: '4px 10px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.78rem',
                color: 'var(--text-main)',
                fontWeight: 500
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)', gap: '10px' }}>
        <span 
          style={{ 
            fontSize: '0.85rem', 
            fontWeight: 700, 
            color: (job.show_salary === 0 || job.show_salary === false) ? 'var(--text-tertiary)' : '#047857', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '3px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}
          title={
            (job.show_salary === 0 || job.show_salary === false)
              ? 'Salario a convenir (No mostrado públicamente)'
              : (job.salary_min && job.salary_max ? `${job.salary_min} - ${job.salary_max}` : 'Salario Competitivo')
          }
        >
          <DollarSign size={15} style={{ flexShrink: 0 }} />
          <span>
            {(job.show_salary === 0 || job.show_salary === false)
              ? 'Salario a convenir'
              : (job.salary_min && job.salary_max ? `${job.salary_min} - ${job.salary_max}` : 'Salario Competitivo')}
          </span>
        </span>
        {isCandidate ? (
          <button 
            className="btn-primary" 
            style={{ padding: '7px 14px', fontSize: '0.82rem', whiteSpace: 'nowrap', flexShrink: 0, opacity: job.applied ? 0.6 : 1, cursor: job.applied ? 'not-allowed' : 'pointer' }}
            onClick={() => { if (!job.applied && onApply) onApply(job); }}
            disabled={job.applied}
          >
            {job.applied ? 'Postulado' : 'Postularme'}
          </button>
        ) : (
          <button 
            className="btn-primary" 
            style={{ padding: '7px 14px', fontSize: '0.82rem', whiteSpace: 'nowrap', flexShrink: 0 }}
            onClick={() => onSelectJob && onSelectJob(job)}
          >
            Ver Candidatos Top
          </button>
        )}
      </div>
    </div>
  );
}
