import React, { useState, useEffect } from 'react';
import { Building, MapPin, Eye, Calendar, FileText } from 'lucide-react';
import JobDetailModal from '../components/JobDetailModal';

export default function CandidateApplications() {
  const candidateId = 101; // Hardcoded para MVP
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/candidate/${candidateId}/applications`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setApplications(data.data);
        }
      })
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  const getApplicationStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return { label: 'Postulación Aceptada', bg: '#E6F8F0', color: '#10B981', border: '#10B981' };
      case 'rejected':
        return { label: 'No Seleccionado', bg: '#FEE2E2', color: '#FF3B30', border: '#FF3B30' };
      case 'reviewing':
        return { label: 'En Revisión', bg: '#EAF4FF', color: 'var(--podera-blue)', border: 'var(--podera-blue)' };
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--podera-blue)', fontWeight: 800, margin: 0 }}>
            Mis Postulaciones
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Revisa el estado en tiempo real de tus candidaturas y el estado activo de las ofertas.
          </p>
        </div>
        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--podera-blue)', background: 'var(--bg-card)', padding: '6px 14px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          {applications.length} Postulación{applications.length !== 1 ? 'es' : ''} activa{applications.length !== 1 ? 's' : ''}
        </span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          Cargando tus postulaciones...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {applications.map(app => {
            const appBadge = getApplicationStatusBadge(app.status);
            const jobBadge = getJobStatusBadge(app.job_status);
            const matchedCount = app.matched_skills;
            const totalCount = app.total_job_skills;
            const matchPct = (matchedCount !== undefined && totalCount > 0) ? Math.round((matchedCount / totalCount) * 100) : null;

            return (
              <div 
                key={app.application_id} 
                onClick={() => setSelectedJob(app)}
                style={{ 
                  background: 'var(--bg-card)', 
                  padding: '24px 28px', 
                  borderRadius: '18px', 
                  border: '1px solid var(--border-color)', 
                  boxShadow: 'var(--shadow-card)', 
                  display: 'flex', 
                  justify: 'space-between', 
                  alignItems: 'center',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease'
                }}
              >
                {/* LADO IZQUIERDO: Info de la Vacante */}
                <div style={{ flex: 1, paddingRight: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ fontSize: '1.25rem', color: 'var(--podera-blue)', fontWeight: 800, margin: 0 }}>
                      {app.title}
                    </h3>
                    
                    {/* Estatus de la Oferta */}
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '10px', background: jobBadge.bg, color: jobBadge.color }}>
                      {jobBadge.label}
                    </span>

                    <span style={{ fontSize: '0.78rem', color: 'var(--podera-blue)', background: 'var(--podera-blue-light)', padding: '3px 10px', borderRadius: '10px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Eye size={12} /> Ver Detalle
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      <Building size={16} /> {app.company_name}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={16} /> {app.location}
                    </span>
                  </div>

                  {/* Coincidencia de Skills */}
                  {matchedCount !== undefined && totalCount > 0 ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 800, color: 'var(--podera-blue)', background: 'var(--podera-blue-light)', padding: '4px 12px', borderRadius: '12px', border: '1px solid var(--podera-blue)30' }}>
                      Coincidencia de Skills: {matchedCount}/{totalCount} ({matchPct}%)
                    </div>
                  ) : app.match_score ? (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 800, color: 'var(--podera-blue)', background: 'var(--podera-blue-light)', padding: '4px 12px', borderRadius: '12px' }}>
                      Match Score: {app.match_score} pts
                    </div>
                  ) : null}
                </div>
                
                {/* LADO DERECHO: Estatus de la Candidatura */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'center', gap: '8px', flexShrink: 0 }}>
                  <div style={{ 
                    padding: '8px 16px', 
                    borderRadius: '12px', 
                    fontWeight: 800, 
                    fontSize: '0.88rem',
                    background: appBadge.bg,
                    color: appBadge.color,
                    border: `1.5px solid ${appBadge.border}`,
                    whiteSpace: 'nowrap'
                  }}>
                    {appBadge.label}
                  </div>

                  <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={13} /> Enviado el: {new Date(app.applied_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            );
          })}

          {applications.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)', borderRadius: '18px', border: '1px dashed var(--border-color)' }}>
              <FileText size={36} color="var(--podera-blue)" style={{ marginBottom: '10px' }} />
              <h3 style={{ color: 'var(--podera-blue)', marginBottom: '6px' }}>Aún no te has postulado a ninguna vacante</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Explora el portal de empleos y presiona "Postularme" para enviar tu expediente con tus habilidades certificadas.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Modal Ver Detalle Completo de la Oferta */}
      <JobDetailModal 
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        job={selectedJob}
        applicationStatus={selectedJob?.status}
      />
    </div>
  );
}
