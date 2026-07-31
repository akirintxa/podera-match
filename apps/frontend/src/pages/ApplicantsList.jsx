import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import CandidateRankingCard from '../components/CandidateRankingCard';
import CandidateDetailModal from '../components/CandidateDetailModal';
import CompanyHeader from '../components/CompanyHeader';
import { ArrowLeft, Users, Filter, ArrowUpDown, Award, Search, MapPin } from 'lucide-react';

export default function ApplicantsList() {
  const { jobId } = useParams();
  const companyId = 1;

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Sorting & Filtering State
  const [sortBy, setSortBy] = useState('match'); // 'match', 'recent', 'location'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'pending', 'reviewing', 'accepted', 'rejected'
  const [poderaOnly, setPoderaOnly] = useState(false);
  const [searchLocation, setSearchLocation] = useState('');

  // Modal State
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/company/${companyId}/jobs/${jobId}/applications`)
      .then(r => r.json())
      .then(data => {
        if (data.success) setApplications(data.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [jobId]);

  const updateStatus = async (appId, newStatus) => {
    const res = await fetch(`/api/company/${companyId}/applications/${appId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    if (res.ok) {
      setApplications(applications.map(a => a.application_id === appId ? { ...a, application_status: newStatus } : a));
    }
  };

  // Processed applications: filtered & sorted
  const processedApplications = useMemo(() => {
    let result = [...applications];

    // Filter by Status
    if (statusFilter !== 'all') {
      result = result.filter(a => a.application_status === statusFilter);
    }

    // Filter by Podera Verified
    if (poderaOnly) {
      result = result.filter(a => a.podera_verified_count > 0);
    }

    // Filter by Location search
    if (searchLocation.trim()) {
      const locKw = searchLocation.toLowerCase().trim();
      result = result.filter(a => a.location && a.location.toLowerCase().includes(locKw));
    }

    // Sort
    if (sortBy === 'match') {
      result.sort((a, b) => parseFloat(b.total_weighted_score || 0) - parseFloat(a.total_weighted_score || 0));
    } else if (sortBy === 'recent') {
      result.sort((a, b) => new Date(b.applied_at) - new Date(a.applied_at));
    } else if (sortBy === 'location') {
      result.sort((a, b) => (a.location || '').localeCompare(b.location || ''));
    }

    return result;
  }, [applications, statusFilter, poderaOnly, searchLocation, sortBy]);

  return (
    <div>
      <CompanyHeader 
        subtitle={`Gestión y evaluación de postulantes recibidos para la vacante #${jobId}.`} 
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <Link to="/company" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Volver a Vacantes
        </Link>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to={`/company/candidates?jobId=${jobId}`} className="btn-primary" style={{ fontSize: '0.85rem', padding: '6px 14px', textDecoration: 'none' }}>
            <Search size={15} /> Buscar Talentos para esta Vacante
          </Link>
          
          {/* Total Applications Counter Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--podera-blue-light)', padding: '6px 14px', borderRadius: '16px', color: 'var(--podera-blue)', fontWeight: 700, fontSize: '0.88rem' }}>
            <Users size={16} /> {applications.length} Postulaci{applications.length !== 1 ? 'ones' : 'ón'} Recibida{applications.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      {/* ── BARRA DE FILTROS & ORDENAMIENTO ── */}
      <div 
        style={{ 
          background: 'var(--bg-card)', 
          padding: '20px 24px', 
          borderRadius: '18px', 
          marginBottom: '24px', 
          border: '1px solid var(--border-color)', 
          boxShadow: 'var(--shadow-card)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          
          {/* Ordenar por */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowUpDown size={16} color="var(--podera-blue)" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Ordenar por:</span>
            <div className="input-group" style={{ padding: '6px 12px' }}>
              <select 
                value={sortBy} 
                onChange={e => setSortBy(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer' }}
              >
                <option value="match">Mejor Score de Match</option>
                <option value="recent">Más Recientes</option>
                <option value="location">Ubicación (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Filtrar por Estado */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={16} color="var(--podera-blue)" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Estado:</span>
            <div className="input-group" style={{ padding: '6px 12px' }}>
              <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer' }}
              >
                <option value="all">Todos los estados</option>
                <option value="pending">Pendientes</option>
                <option value="reviewing">En Revisión</option>
                <option value="accepted">Aceptados</option>
                <option value="rejected">Rechazados</option>
              </select>
            </div>
          </div>

          {/* Toggle Podera Verified */}
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: poderaOnly ? 'var(--podera-accent-light)' : 'var(--bg-input)', padding: '6px 14px', borderRadius: '12px', border: `1px solid ${poderaOnly ? 'var(--podera-accent)' : 'var(--border-subtle)'}`, transition: 'all 0.15s ease' }}>
            <Award size={15} color={poderaOnly ? 'var(--podera-accent)' : 'var(--text-tertiary)'} />
            <span style={{ fontSize: '0.85rem', fontWeight: poderaOnly ? 700 : 500, color: poderaOnly ? 'var(--podera-accent)' : 'var(--text-secondary)' }}>
              Solo Podera Verificados (★)
            </span>
            <input 
              type="checkbox" 
              checked={poderaOnly} 
              onChange={e => setPoderaOnly(e.target.checked)} 
              style={{ display: 'none' }}
            />
          </label>

        </div>

        {/* Buscador secundario por ubicación */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="input-group" style={{ flex: 1, padding: '8px 14px' }}>
            <MapPin size={15} color="var(--text-tertiary)" />
            <input 
              value={searchLocation} 
              onChange={e => setSearchLocation(e.target.value)} 
              placeholder="Filtrar por ciudad / zona (Ej: Madrid, Caracas...)" 
              style={{ fontSize: '0.88rem' }}
            />
          </div>
          {(statusFilter !== 'all' || poderaOnly || searchLocation || sortBy !== 'match') && (
            <button 
              onClick={() => { setStatusFilter('all'); setPoderaOnly(false); setSearchLocation(''); setSortBy('match'); }}
              style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', fontSize: '0.82rem' }}
            >
              Limpiar Filtros
            </button>
          )}
        </div>
      </div>

      {/* ── LISTADO DE CANDIDATOS ── */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          Cargando postulaciones...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {processedApplications.map((app, index) => (
            <CandidateRankingCard 
              key={app.application_id}
              candidate={app} 
              rank={index + 1} 
              onClick={() => setSelectedCandidate(app)}
              statusSelector={
                <div onClick={e => e.stopPropagation()}>
                  <select 
                    value={app.application_status} 
                    onChange={(e) => updateStatus(app.application_id, e.target.value)}
                    style={{ 
                      padding: '5px 10px', 
                      borderRadius: '8px', 
                      border: '1px solid var(--border-color)', 
                      background: app.application_status === 'accepted' ? '#E6F8F0' : app.application_status === 'rejected' ? '#FEE2E2' : 'var(--bg-card)', 
                      color: app.application_status === 'accepted' ? '#10B981' : app.application_status === 'rejected' ? '#FF3B30' : 'var(--text-main)',
                      fontWeight: 700,
                      fontSize: '0.82rem',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="pending">Pendiente</option>
                    <option value="reviewing">En Revisión</option>
                    <option value="accepted">Aceptado</option>
                    <option value="rejected">Rechazado</option>
                  </select>
                </div>
              }
            />
          ))}

          {processedApplications.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)', borderRadius: '18px', border: '1px dashed var(--border-color)' }}>
              <Users size={36} color="var(--podera-blue)" style={{ marginBottom: '10px' }} />
              <h3 style={{ color: 'var(--podera-blue)', marginBottom: '6px' }}>No hay postulaciones que coincidan</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {applications.length === 0 ? 'Aún no se ha postulado ningún candidato a esta vacante.' : 'Intenta ajustar los filtros de estado u ordenamiento.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Modal Expediente Completo del Candidato */}
      <CandidateDetailModal 
        isOpen={!!selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        candidateId={selectedCandidate?.candidate_profile_id}
        matchScore={
          selectedCandidate 
            ? (selectedCandidate.matched_skills !== undefined && selectedCandidate.total_job_skills > 0
                ? `${selectedCandidate.matched_skills}/${selectedCandidate.total_job_skills} Skills (${Math.round((selectedCandidate.matched_skills / selectedCandidate.total_job_skills) * 100)}%)`
                : selectedCandidate.total_weighted_score ? `${selectedCandidate.total_weighted_score} pts` : null)
            : null
        }
      />
    </div>
  );
}
