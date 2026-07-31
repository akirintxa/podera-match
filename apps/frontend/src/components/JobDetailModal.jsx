import React from 'react';
import { X, Building, MapPin, DollarSign, Briefcase, Award, CheckCircle, Calendar } from 'lucide-react';

export default function JobDetailModal({ isOpen, onClose, job, applicationStatus }) {
  if (!isOpen || !job) return null;

  const skills = job.required_skills_list ? job.required_skills_list.split(', ') : [];

  const getApplicationStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return { label: 'Postulación Aceptada', bg: '#E6F8F0', color: '#10B981', border: '#10B981' };
      case 'rejected':
        return { label: 'No Seleccionado', bg: '#FEE2E2', color: '#FF3B30', border: '#FF3B30' };
      case 'reviewing':
        return { label: 'En Revisión por la Empresa', bg: '#EAF4FF', color: 'var(--podera-blue)', border: 'var(--podera-blue)' };
      case 'pending':
      default:
        return { label: 'Pendiente de Revisión', bg: '#FEF3C7', color: '#D97706', border: '#D97706' };
    }
  };

  const getJobStatusBadge = (status) => {
    switch (status) {
      case 'paused':
        return { label: 'Oferta Pausada', bg: '#FEF3C7', color: '#B45309' };
      case 'closed':
        return { label: 'Oferta Cerrada', bg: '#FEE2E2', color: '#DC2626' };
      case 'active':
      default:
        return { label: 'Oferta Activa', bg: '#E6F8F0', color: '#047857' };
    }
  };

  const appBadge = applicationStatus ? getApplicationStatusBadge(applicationStatus) : null;
  const jobBadge = getJobStatusBadge(job.job_status);
  const matchedCount = job.matched_skills !== undefined ? job.matched_skills : null;
  const totalCount = job.total_job_skills !== undefined ? job.total_job_skills : null;
  const matchPct = (matchedCount !== null && totalCount > 0) ? Math.round((matchedCount / totalCount) * 100) : null;

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '680px', 
          width: '90%', 
          maxHeight: '88vh', 
          overflowY: 'auto', 
          padding: '32px',
          borderRadius: '24px'
        }}
      >
        {/* Header Modal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--podera-blue)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {job.company_name || 'Tech Solutions'}
              </span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '8px', background: jobBadge.bg, color: jobBadge.color }}>
                {jobBadge.label}
              </span>
            </div>

            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--podera-blue)', margin: '4px 0 8px 0' }}>
              {job.title}
            </h2>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={15} /> {job.location}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Briefcase size={15} /> {job.employment_type || 'Tiempo completo'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: (job.show_salary === 0 || job.show_salary === false) ? 'var(--text-tertiary)' : '#047857', fontWeight: 700 }}>
                <DollarSign size={15} /> 
                {(job.show_salary === 0 || job.show_salary === false)
                  ? 'Salario a convenir'
                  : (job.salary_min && job.salary_max ? `${job.salary_min} - ${job.salary_max} €` : 'Salario Competitivo')}
              </span>
            </div>
          </div>

          <button 
            onClick={onClose} 
            style={{ background: 'var(--bg-input)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Status Badge & Match score */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '22px', padding: '14px 18px', background: 'var(--bg-input)', borderRadius: '16px', border: '1px solid var(--border-color)', alignItems: 'center', justifyContent: 'space-between' }}>
          {appBadge && (
            <div style={{ padding: '6px 14px', borderRadius: '12px', background: appBadge.bg, color: appBadge.color, border: `1px solid ${appBadge.border}`, fontWeight: 800, fontSize: '0.88rem' }}>
              {appBadge.label}
            </div>
          )}

          {matchedCount !== null && totalCount > 0 && (
            <div style={{ background: 'var(--podera-blue-light)', color: 'var(--podera-blue)', padding: '6px 14px', borderRadius: '12px', fontWeight: 800, fontSize: '0.88rem', border: '1px solid var(--podera-blue)30' }}>
              Match con tu perfil: {matchedCount}/{totalCount} Skills ({matchPct}%)
            </div>
          )}
        </div>

        {/* Descripción de la Vacante */}
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--podera-blue)', marginBottom: '8px' }}>
            Descripción de la Oferta
          </h4>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
            {job.description || 'Sin descripción detallada.'}
          </p>
        </div>

        {/* Habilidades requeridas */}
        {skills.length > 0 && (
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--podera-blue)', marginBottom: '10px' }}>
              Requisitos & Habilidades Buscadas
            </h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {skills.map((skill, idx) => (
                <span 
                  key={idx} 
                  style={{ 
                    padding: '6px 14px', 
                    borderRadius: '14px', 
                    background: 'var(--bg-input)', 
                    color: 'var(--text-main)', 
                    border: '1px solid var(--border-color)', 
                    fontSize: '0.84rem', 
                    fontWeight: 600 
                  }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
