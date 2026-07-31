import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Users, Trash, Search, Filter, ArrowUpDown } from 'lucide-react';
import CompanyHeader from '../components/CompanyHeader';

export default function CompanyDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');

  const companyId = 1; // MVP hardcoded

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/company/${companyId}/jobs`);
      const data = await res.json();
      if (data.success) {
        setJobs(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleDelete = async (id) => {
    if (confirm('¿Eliminar esta vacante?')) {
      await fetch(`/api/company/${companyId}/jobs/${id}`, { method: 'DELETE' });
      fetchJobs();
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'draft':
        return { label: 'Borrador', bg: '#FEF3C7', color: '#B45309', border: '#F59E0B' };
      case 'closed':
        return { label: 'Cerrada', bg: '#FEE2E2', color: '#DC2626', border: '#EF4444' };
      case 'active':
      default:
        return { label: 'Activa', bg: '#E6F8F0', color: '#047857', border: '#10B981' };
    }
  };

  // Filtrar y ordenar vacantes
  const processedJobs = useMemo(() => {
    let result = [...jobs];

    // 1. Búsqueda por texto (título o ubicación)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(j => 
        j.title.toLowerCase().includes(q) || 
        j.location.toLowerCase().includes(q)
      );
    }

    // 2. Filtro por estatus
    if (statusFilter !== 'all') {
      result = result.filter(j => j.status === statusFilter);
    }

    // 3. Ordenamiento
    result.sort((a, b) => {
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      } else if (sortBy === 'status') {
        const priority = { active: 1, draft: 2, closed: 3 };
        return (priority[a.status] || 99) - (priority[b.status] || 99);
      } else {
        // recent
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      }
    });

    return result;
  }, [jobs, searchQuery, statusFilter, sortBy]);

  return (
    <div>
      <CompanyHeader 
        subtitle="Administra tus vacantes activas, organiza tus borradores y revisa candidatos." 
        actionButton={
          <Link to="/company/job/new" className="btn-primary">
            <Plus size={16} /> Nueva Vacante
          </Link>
        }
      />

      {/* ── BARRA DE BÚSQUEDA Y FILTROS DE VACANTES ── */}
      <div style={{ background: 'var(--bg-card)', padding: '16px 20px', borderRadius: '18px', border: '1px solid var(--border-color)', marginBottom: '24px', boxShadow: 'var(--shadow-card)', display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Buscador de vacante */}
        <div className="input-group" style={{ flex: 1, minWidth: '220px', padding: '8px 14px' }}>
          <Search size={16} color="var(--text-tertiary)" style={{ marginRight: '8px', flexShrink: 0 }} />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar vacante por título o ciudad..."
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.88rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Filtro por estatus */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={15} color="var(--podera-blue)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Estado:
            </span>
            <div className="input-group" style={{ padding: '6px 12px' }}>
              <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.88rem', fontWeight: 700, cursor: 'pointer' }}
              >
                <option value="all">Todas las vacantes</option>
                <option value="active">Activas</option>
                <option value="draft">Borradores</option>
                <option value="closed">Cerradas</option>
              </select>
            </div>
          </div>

          {/* Ordenar por */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ArrowUpDown size={15} color="var(--podera-blue)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Ordenar:
            </span>
            <div className="input-group" style={{ padding: '6px 12px' }}>
              <select 
                value={sortBy} 
                onChange={e => setSortBy(e.target.value)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.88rem', fontWeight: 600, cursor: 'pointer' }}
              >
                <option value="recent">Más recientes</option>
                <option value="status">Por Estado (Activas primero)</option>
                <option value="title">Por Título (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          Cargando vacantes...
        </div>
      ) : (
        <div className="results-grid">
          {processedJobs.map(job => {
            const badge = getStatusBadge(job.status);

            return (
              <div key={job.id} className="job-card">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--podera-blue)', fontWeight: 800 }}>
                      {job.title}
                    </h3>
                    <span 
                      style={{ 
                        padding: '4px 10px', 
                        borderRadius: '10px', 
                        background: badge.bg, 
                        color: badge.color, 
                        border: `1px solid ${badge.border}`, 
                        fontSize: '0.78rem', 
                        fontWeight: 800,
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {badge.label}
                    </span>
                  </div>

                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '16px' }}>
                    {job.location} • {job.employment_type}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
                  <Link to={`/company/job/${job.id}/applications`} className="btn-podera" style={{ flex: 1, textAlign: 'center', justifyContent: 'center' }}>
                    <Users size={16} /> Ver Postulados
                  </Link>
                  <Link to={`/company/candidates?jobId=${job.id}`} className="btn-podera" style={{ background: 'var(--podera-blue-light)', color: 'var(--podera-blue)', border: '1px solid var(--border-color)' }} title="Buscar candidatos pre-filtrados para esta vacante">
                    <Search size={16} /> Buscar Talentos
                  </Link>
                  <Link to={`/company/job/${job.id}/edit`} className="btn-podera" style={{ background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' }}>
                    <Edit2 size={16} />
                  </Link>
                  <button onClick={() => handleDelete(job.id)} className="btn-podera" style={{ background: 'transparent', color: '#FF3B30', border: '1px solid #FF3B30' }}>
                    <Trash size={16} />
                  </button>
                </div>
              </div>
            );
          })}

          {processedJobs.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 20px', background: 'var(--bg-card)', borderRadius: '18px', border: '1px dashed var(--border-color)' }}>
              <h3 style={{ color: 'var(--podera-blue)', marginBottom: '6px' }}>
                {jobs.length === 0 ? 'No has publicado vacantes aún' : 'No se encontraron vacantes con los filtros seleccionados'}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {jobs.length === 0 ? 'Presiona "Nueva Vacante" para publicar tu primera oferta de empleo.' : 'Prueba a cambiar el estatus seleccionado o borrar el texto de búsqueda.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
