import React from 'react';
import { Search, MapPin, Award, Briefcase } from 'lucide-react';

export default function SearchBar({ searchParams, setSearchParams, onSearch }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <div className="search-box-card">
      <form onSubmit={handleSubmit}>
        <div className="search-inputs-grid" style={{ gridTemplateColumns: '1.2fr 1fr 1fr auto' }}>
          <div className="input-group">
            <Search size={20} color="#9CA3AF" />
            <input 
              type="text" 
              name="query" 
              placeholder="Puesto, habilidades (Ej: React, Node.js)" 
              value={searchParams.query || ''}
              onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <MapPin size={20} color="#9CA3AF" />
            <input 
              type="text" 
              name="location" 
              placeholder="Ubicación (Ej: Madrid, CDMX)" 
              value={searchParams.location || ''}
              onChange={handleChange}
            />
          </div>

          {/* Selector de Tipo de Empleo */}
          <div className="input-group">
            <Briefcase size={20} color="#9CA3AF" />
            <select
              name="employmentType"
              value={searchParams.employmentType || 'all'}
              onChange={handleChange}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', width: '100%', fontSize: '0.9rem', cursor: 'pointer' }}
            >
              <option value="all">Cualquier Empleo</option>
              <option value="Remote">Solo Remoto</option>
              <option value="Full-time">Full-time (Tiempo completo)</option>
              <option value="Hybrid">Híbrido</option>
              <option value="Part-time">Part-time (Medio tiempo)</option>
              <option value="Freelance">Freelance / Contrato</option>
            </select>
          </div>

          <button type="submit" className="btn-primary">
            Buscar Vacantes
          </button>
        </div>

        <div className="filters-row">
          <label className="podera-toggle-label">
            <input 
              type="checkbox" 
              name="poderaOnly" 
              checked={!!searchParams.poderaOnly}
              onChange={handleChange}
            />
            <Award size={18} color="#10B981" />
            <span>Mostrar sólo con habilidades certificadas por PoderaGroup</span>
          </label>
        </div>
      </form>
    </div>
  );
}
