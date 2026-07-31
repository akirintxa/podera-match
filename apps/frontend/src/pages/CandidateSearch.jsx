import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Award, User, Filter, X, Briefcase, GraduationCap, UserX } from 'lucide-react';
import { useSkills } from '../hooks/useSkills';
import CompanyHeader from '../components/CompanyHeader';
import CandidateDetailModal from '../components/CandidateDetailModal';

export default function CandidateSearch() {
  const companyId = 1;
  const { skills, grouped, loading: skillsLoading } = useSkills();
  const [candidates, setCandidates] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  const [searchParamsUrl, setSearchParamsUrl] = useSearchParams();
  const targetJobId = searchParamsUrl.get('jobId');
  const [activeJobInfo, setActiveJobInfo] = useState(null);

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [poderaOnly, setPoderaOnly] = useState(false);
  const [skillSearchQuery, setSkillSearchQuery] = useState('');

  // Auto pre-fill filters if jobId is in URL query parameters
  useEffect(() => {
    if (targetJobId) {
      fetch(`/api/company/${companyId}/jobs/${targetJobId}`)
        .then(r => r.json())
        .then(data => {
          if (data.success && data.data) {
            const job = data.data;
            const requiredSkillIds = data.skills ? data.skills.map(s => s.skill_id) : [];
            setActiveJobInfo(job);
            setKeyword('');
            setLocation(job.location || '');
            setSelectedSkills(requiredSkillIds);
          }
        })
        .catch(console.error);
    } else {
      setActiveJobInfo(null);
    }
  }, [targetJobId]);

  const toggleSkill = (id) => {
    setSelectedSkills(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const clearFilters = () => {
    setKeyword('');
    setLocation('');
    setSelectedSkills([]);
    setPoderaOnly(false);
    setCandidates([]);
    setSearched(false);
    setActiveJobInfo(null);
    setSearchParamsUrl({});
  };

  const handleSearch = useCallback(async () => {
    setLoading(true);
    setSearched(true);
    try {
      const params = new URLSearchParams();
      if (keyword.trim()) params.set('keyword', keyword.trim());
      if (location.trim()) params.set('location', location.trim());
      if (selectedSkills.length > 0) params.set('skills', selectedSkills.join(','));
      if (poderaOnly) params.set('poderaOnly', 'true');

      const res = await fetch(`/api/company/${companyId}/candidates/search?${params}`);
      const data = await res.json();
      if (data.success) {
        setCandidates(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [keyword, location, selectedSkills, poderaOnly]);

  React.useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const activeFiltersCount = [
    keyword, location, poderaOnly ? '1' : ''
  ].filter(Boolean).length + selectedSkills.length;

  return (
    <div>
      <CompanyHeader 
        subtitle="Encuentra profesionales calificados filtrando por cargo, habilidades y certificación oficial." 
      />

      {activeJobInfo && (
        <div style={{ background: 'var(--podera-blue-light)', border: '1px solid var(--border-color)', borderRadius: '18px', padding: '16px 22px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'var(--podera-blue)', color: '#fff', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Briefcase size={20} />
            </div>
            <div>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--podera-blue)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Candidatos Pre-filtrados para la Vacante:
              </span>
              <h3 style={{ margin: '2px 0 0 0', fontSize: '1.15rem', fontWeight: 800, color: 'var(--podera-blue)' }}>
                {activeJobInfo.title} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)' }}>({activeJobInfo.location})</span>
              </h3>
            </div>
          </div>

          <button 
            onClick={clearFilters}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '8px 16px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 700, color: 'var(--podera-blue)', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <X size={14} /> Ver Todos los Candidatos
          </button>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '28px', alignItems: 'start' }}>

      {/* ── PANEL IZQUIERDO: FILTROS ── */}
      <aside style={{ position: 'sticky', top: '90px' }}>
        <div style={{ background: 'var(--bg-card)', borderRadius: '18px', border: '1px solid var(--border-color)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' }}>
          {/* Header filtros */}
          <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, color: 'var(--podera-blue)' }}>
              <Filter size={18} /> Filtros
              {activeFiltersCount > 0 && (
                <span style={{ background: 'var(--podera-blue)', color: '#fff', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                  {activeFiltersCount}
                </span>
              )}
            </div>
            {activeFiltersCount > 0 && (
              <button onClick={clearFilters} style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer', fontSize: '0.82rem' }}>
                <X size={14} /> Limpiar
              </button>
            )}
          </div>

          <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Keyword */}
            <div>
              <label style={labelStyle}>Cargo / Nombre</label>
              <div className="input-group" style={{ padding: '10px 14px' }}>
                <Search size={16} color="var(--text-tertiary)" style={{ marginRight: '8px', flexShrink: 0 }} />
                <input
                  value={keyword}
                  onChange={e => setKeyword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="Ej: Frontend Engineer"
                  style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            {/* Ubicación */}
            <div>
              <label style={labelStyle}>Zona / Ubicación</label>
              <div className="input-group" style={{ padding: '10px 14px' }}>
                <MapPin size={16} color="var(--text-tertiary)" style={{ marginRight: '8px', flexShrink: 0 }} />
                <input
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="Ej: Madrid, México"
                  style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.9rem' }}
                />
              </div>
            </div>

            {/* Certificado Podera */}
            <div>
              <label style={labelStyle}>Certificación</label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', padding: '10px 14px', background: poderaOnly ? 'var(--podera-accent-light)' : 'var(--bg-input)', borderRadius: '12px', border: `1.5px solid ${poderaOnly ? 'var(--podera-accent)' : 'var(--border-color)'}`, transition: 'all 0.2s ease' }}>
                <Award size={16} color={poderaOnly ? 'var(--podera-accent)' : 'var(--text-tertiary)'} />
                <span style={{ fontSize: '0.88rem', fontWeight: poderaOnly ? 700 : 400, color: poderaOnly ? 'var(--podera-accent)' : 'var(--text-secondary)', flex: 1 }}>Solo Podera Verificados</span>
                <div style={{ width: '36px', height: '20px', borderRadius: '10px', background: poderaOnly ? 'var(--podera-accent)' : 'var(--border-color)', position: 'relative', transition: 'background 0.2s ease', flexShrink: 0 }}
                  onClick={() => setPoderaOnly(p => !p)}>
                  <div style={{ position: 'absolute', top: '3px', left: poderaOnly ? '18px' : '3px', width: '14px', height: '14px', borderRadius: '50%', background: '#fff', transition: 'left 0.2s ease' }} />
                </div>
              </label>
            </div>

            {/* Skills agrupadas por categoría */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ ...labelStyle, margin: 0 }}>Habilidades</label>
                {selectedSkills.length > 0 && (
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--podera-blue)' }}>
                    {selectedSkills.length} seleccionada{selectedSkills.length !== 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {/* Buscador Rápido de Skills */}
              <div className="input-group" style={{ padding: '8px 12px', marginBottom: '12px' }}>
                <Search size={14} color="var(--text-tertiary)" style={{ marginRight: '6px', flexShrink: 0 }} />
                <input
                  value={skillSearchQuery}
                  onChange={e => setSkillSearchQuery(e.target.value)}
                  placeholder="Buscar skill o idioma... (Ej: React, Inglés)"
                  style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.82rem' }}
                />
                {skillSearchQuery && (
                  <button onClick={() => setSkillSearchQuery('')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', padding: 0 }}>
                    <X size={13} />
                  </button>
                )}
              </div>

              {skillsLoading ? (
                <p style={{ fontSize: '0.82rem', color: 'var(--text-tertiary)' }}>Cargando habilidades...</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxHeight: '350px', overflowY: 'auto', paddingRight: '4px' }}>
                  {Object.entries(grouped).map(([category, catSkills]) => {
                    const filteredCatSkills = catSkills.filter(s => 
                      s.name.toLowerCase().includes(skillSearchQuery.toLowerCase().trim())
                    );
                    if (filteredCatSkills.length === 0) return null;

                    return (
                      <div key={category}>
                        <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>{category}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {filteredCatSkills.map(s => {
                            const active = selectedSkills.includes(s.id);
                            return (
                              <span
                                key={s.id}
                                onClick={() => toggleSkill(s.id)}
                                title={s.description || ''}
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: '14px',
                                  background: active ? 'var(--podera-blue)' : 'var(--bg-input)',
                                  color: active ? '#fff' : 'var(--text-secondary)',
                                  border: `1.5px solid ${active ? 'var(--podera-blue)' : 'var(--border-color)'}`,
                                  cursor: 'pointer',
                                  fontSize: '0.78rem',
                                  fontWeight: active ? 700 : 400,
                                  transition: 'all 0.15s ease',
                                  userSelect: 'none',
                                }}
                              >
                                {s.name}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Botón buscar */}
            <button
              onClick={handleSearch}
              disabled={loading}
              className="btn-primary"
              style={{ width: '100%', opacity: loading ? 0.7 : 1, justifyContent: 'center' }}
            >
              {loading ? 'Buscando...' : <><Search size={16} /> Buscar Candidatos</>}
            </button>
          </div>
        </div>
      </aside>

      {/* ── PANEL DERECHO: RESULTADOS ── */}
      <main>
        {/* Header resultados */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', color: 'var(--podera-blue)', fontWeight: 800, marginBottom: '4px' }}>
              Búsqueda de Candidatos
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {!searched
                ? 'Usa los filtros para encontrar el perfil ideal.'
                : loading
                  ? 'Buscando...'
                  : `${candidates.length} candidato${candidates.length !== 1 ? 's' : ''} encontrado${candidates.length !== 1 ? 's' : ''}`
              }
            </p>
          </div>
          {poderaOnly && (
            <span className="podera-badge"><Award size={14} /> Solo Podera Verificados</span>
          )}
        </div>

        {/* Estado vacío / loading */}
        {!searched && !loading && (
          <div style={{ textAlign: 'center', padding: '80px 40px', background: 'var(--bg-card)', borderRadius: '20px', border: '2px dashed var(--border-color)' }}>
            <Search size={48} color="var(--podera-blue)" style={{ marginBottom: '16px' }} />
            <h3 style={{ color: 'var(--podera-blue)', marginBottom: '8px' }}>Encuentra tu candidato ideal</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              Filtra por cargo, ubicación, habilidades técnicas o certificación Podera y ordena por relevancia automáticamente.
            </p>
          </div>
        )}

        {searched && !loading && candidates.length === 0 && (
          <div style={{ textAlign: 'center', padding: '80px 40px', background: 'var(--bg-card)', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            <UserX size={48} color="var(--text-tertiary)" style={{ marginBottom: '16px' }} />
            <h3 style={{ color: 'var(--podera-blue)', marginBottom: '8px' }}>Sin resultados</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Prueba con otros filtros o amplía los criterios de búsqueda.</p>
          </div>
        )}

        {/* Lista de candidatos */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {candidates.map((c, i) => (
            <CandidateCard 
              key={c.candidate_profile_id} 
              candidate={c} 
              rank={i + 1} 
              searchLocation={location}
              onClick={() => setSelectedCandidate(c)} 
            />
          ))}
        </div>
      </main>
    </div>

    {/* Modal Expediente Completo */}
    <CandidateDetailModal 
      isOpen={!!selectedCandidate}
      onClose={() => setSelectedCandidate(null)}
      candidateId={selectedCandidate?.candidate_profile_id}
      matchScore={
        selectedCandidate && selectedCandidate.matched_filter_skills !== undefined && selectedCandidate.total_filter_skills > 0
          ? `${selectedCandidate.matched_filter_skills}/${selectedCandidate.total_filter_skills} Skills (${Math.round((selectedCandidate.matched_filter_skills / selectedCandidate.total_filter_skills) * 100)}%)`
          : null
      }
    />
    </div>
  );
}

function CandidateCard({ candidate: c, rank, searchLocation, onClick }) {
  const skills = c.skill_list ? c.skill_list.split(', ') : [];
  const hasPodera = c.podera_verified_count > 0;
  const isSameLocation = searchLocation && searchLocation.trim() && c.location.toLowerCase().includes(searchLocation.trim().toLowerCase());

  return (
    <div 
      onClick={onClick}
      style={{ 
        background: 'var(--bg-card)', 
        borderRadius: '18px', 
        border: `1px solid ${hasPodera ? 'var(--podera-accent)' : 'var(--border-color)'}`, 
        boxShadow: hasPodera ? '0 0 0 1px var(--podera-accent)20' : 'var(--shadow-card)', 
        padding: '22px 26px', 
        display: 'flex', 
        gap: '20px', 
        alignItems: 'flex-start', 
        transition: 'all 0.15s ease', 
        position: 'relative',
        cursor: 'pointer'
      }}
    >

      {/* Rank */}
      <div style={{ background: rank === 1 ? 'linear-gradient(135deg, #FFD700, #FFA500)' : rank === 2 ? 'linear-gradient(135deg, #C0C0C0, #A0A0A0)' : rank === 3 ? 'linear-gradient(135deg, #CD7F32, #A0522D)' : 'var(--bg-input)', borderRadius: '50%', width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1rem', color: rank <= 3 ? '#fff' : 'var(--text-tertiary)', flexShrink: 0 }}>
        #{rank}
      </div>

      {/* Avatar */}
      <div style={{ width: '52px', height: '52px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--podera-blue), var(--podera-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <User size={24} color="#fff" />
      </div>

      {/* Info */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '6px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {c.first_name} {c.last_name}
              {c.has_university_degree == 1 && (
                <span style={{ fontSize: '0.72rem', fontWeight: 700, background: 'var(--podera-blue-light)', color: 'var(--podera-blue)', padding: '2px 8px', borderRadius: '10px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  <GraduationCap size={12} /> Título Universitario
                </span>
              )}
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Briefcase size={14} /> {c.headline || 'Sin titular'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: isSameLocation ? '#10B981' : 'var(--text-secondary)', fontWeight: isSameLocation ? 700 : 400 }}>
                <MapPin size={14} color={isSameLocation ? '#10B981' : 'var(--text-tertiary)'} /> 
                {isSameLocation ? `Misma Zona: ${c.location}` : c.location}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0, marginLeft: '12px' }}>
            {c.matched_filter_skills !== undefined && c.total_filter_skills > 0 && (
              <span className="score-badge" style={{ fontSize: '0.84rem', padding: '4px 12px', borderRadius: '12px', background: 'var(--podera-blue-light)', color: 'var(--podera-blue)', border: '1px solid var(--podera-blue)30', fontWeight: 800 }}>
                Match: {c.matched_filter_skills}/{c.total_filter_skills} Skills ({Math.round((c.matched_filter_skills / c.total_filter_skills) * 100)}%)
              </span>
            )}
            {hasPodera && (
              <span className="podera-badge">
                <Award size={13} /> {c.podera_verified_count} Certificado Podera
              </span>
            )}
          </div>
        </div>

        {c.bio && (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '8px 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {c.bio}
          </p>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            {skills.map((skill, idx) => {
              const isVerified = skill.includes('★');
              return (
                <span key={idx} style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '0.78rem', fontWeight: isVerified ? 700 : 500, background: isVerified ? 'var(--podera-accent-light)' : 'var(--bg-input)', color: isVerified ? 'var(--podera-accent)' : 'var(--text-secondary)', border: `1px solid ${isVerified ? 'var(--podera-accent)' : 'var(--border-color)'}` }}>
                  {skill.trim()}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: '8px',
};
