import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSkills } from '../hooks/useSkills';
import CompanyHeader from '../components/CompanyHeader';

const CURRENCY_OPTIONS = [
  { code: 'EUR', symbol: '€', label: 'Euro (€)' },
  { code: 'USD', symbol: '$', label: 'Dólar USD ($)' },
  { code: 'MXN', symbol: '$', label: 'Peso MXN ($)' },
  { code: 'COP', symbol: '$', label: 'Peso COP ($)' },
  { code: 'ARS', symbol: '$', label: 'Peso ARS ($)' },
  { code: 'CLP', symbol: '$', label: 'Peso CLP ($)' },
  { code: 'PEN', symbol: 'S/', label: 'Sol (S/)' },
  { code: 'BRL', symbol: 'R$', label: 'Real BRL (R$)' },
  { code: 'GBP', symbol: '£', label: 'Libra (£)' },
];

export default function JobEditorForm() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const companyId = 1; // MVP hardcoded
  const isEditing = !!jobId;
  const { skills: dbSkills, grouped: groupedSkills, loading: skillsLoading } = useSkills();
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    employment_type: 'Full-time',
    location: '',
    salary_min: '',
    salary_max: '',
    show_salary: true,
    currency: 'EUR',
    postal_code: '',
    status: 'active'
  });
  const [skills, setSkills] = useState([]);

  useEffect(() => {
    if (isEditing) {
      fetch(`/api/company/${companyId}/jobs/${jobId}`)
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            const j = data.data;
            setFormData({
              title: j.title || '',
              description: j.description || '',
              employment_type: j.employment_type || 'Full-time',
              location: j.location || '',
              salary_min: j.salary_min || '',
              salary_max: j.salary_max || '',
              show_salary: j.show_salary !== undefined ? Boolean(j.show_salary) : true,
              currency: j.currency || 'EUR',
              postal_code: j.postal_code || '',
              status: j.status || 'active'
            });
            setSkills(data.skills.map(s => ({
              skill_id: s.skill_id,
              is_mandatory: s.is_mandatory,
              importance_weight: s.importance_weight
            })));
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isEditing, jobId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const toggleSkill = (skillId) => {
    if (skills.find(s => s.skill_id === skillId)) {
      setSkills(skills.filter(s => s.skill_id !== skillId));
    } else {
      setSkills([...skills, { skill_id: skillId, is_mandatory: true, importance_weight: 1 }]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const url = isEditing
      ? `/api/company/${companyId}/jobs/${jobId}`
      : `/api/company/${companyId}/jobs`;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, skills })
      });
      const data = await res.json();
      if (data.success) {
        navigate('/company');
      } else {
        alert(data.message || 'Error al guardar vacante');
      }
    } catch (e) {
      console.error(e);
      alert('Error de conexión al guardar vacante');
    } finally {
      setSaving(false);
    }
  };

  const selectedCurrency = CURRENCY_OPTIONS.find(c => c.code === formData.currency);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'draft':
        return { bg: '#FEF3C7', color: '#B45309', border: '#F59E0B' };
      case 'closed':
        return { bg: '#FEE2E2', color: '#DC2626', border: '#EF4444' };
      case 'active':
      default:
        return { bg: '#E6F8F0', color: '#047857', border: '#10B981' };
    }
  };

  const currentStatusStyle = getStatusStyle(formData.status);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
        Cargando vacante...
      </div>
    );
  }

  return (
    <div>
      <CompanyHeader 
        subtitle={isEditing ? 'Modifica los requerimientos y condiciones de la oferta.' : 'Define el perfil del candidato ideal y las características del puesto.'} 
      />

      <div style={{ maxWidth: '680px', margin: '0 auto' }}>
        <Link to="/company" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: '20px', fontSize: '0.9rem', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Volver a Vacantes
        </Link>

        <div style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '20px', boxShadow: 'var(--shadow-card)', border: '1px solid var(--border-color)' }}>
          {/* Header con Estatus al Tope */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--podera-blue)', fontWeight: 800 }}>
                {isEditing ? 'Editar Vacante' : 'Nueva Vacante'}
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '4px', margin: 0 }}>
                {isEditing ? 'Modifica los datos de tu oferta de trabajo.' : 'Completa los datos para publicar una nueva oferta.'}
              </p>
            </div>

            {/* Selector de Estado al Tope */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Estado:
              </span>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                style={{
                  padding: '8px 16px',
                  borderRadius: '12px',
                  fontWeight: 800,
                  fontSize: '0.88rem',
                  background: currentStatusStyle.bg,
                  color: currentStatusStyle.color,
                  border: `1.5px solid ${currentStatusStyle.border}`,
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="active" style={{ background: '#fff', color: '#047857' }}>Activa</option>
                <option value="draft" style={{ background: '#fff', color: '#B45309' }}>Borrador</option>
                <option value="closed" style={{ background: '#fff', color: '#DC2626' }}>Cerrada</option>
              </select>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

            {/* Título */}
            <div>
              <label style={labelStyle}>Título del puesto *</label>
              <div className="input-group">
                <input name="title" value={formData.title} onChange={handleChange} placeholder="Ej: Desarrollador Full-Stack Senior" required />
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label style={labelStyle}>Descripción *</label>
              <div className="input-group" style={{ alignItems: 'flex-start', padding: '14px 16px' }}>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe el rol, responsabilidades, requisitos..."
                  required
                  style={{ width: '100%', minHeight: '110px', background: 'transparent', border: 'none', color: 'var(--text-main)', fontFamily: 'inherit', outline: 'none', resize: 'vertical', fontSize: '0.95rem' }}
                />
              </div>
            </div>

            {/* Ubicación + CP */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Ubicación *</label>
                <div className="input-group">
                  <input name="location" value={formData.location} onChange={handleChange} placeholder="Madrid, España" required />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Código Postal (opcional)</label>
                <div className="input-group">
                  <input name="postal_code" value={formData.postal_code} onChange={handleChange} placeholder="28001" maxLength={20} />
                </div>
              </div>
            </div>

            {/* Modalidad */}
            <div>
              <label style={labelStyle}>Modalidad</label>
              <div className="input-group">
                <select name="employment_type" value={formData.employment_type} onChange={handleChange} style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.95rem', cursor: 'pointer' }}>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Remote">Remoto</option>
                  <option value="Hybrid">Híbrido</option>
                  <option value="Contract">Contrato / Freelance</option>
                </select>
              </div>
            </div>

            {/* Salario */}
            <div>
              <label style={labelStyle}>Rango Salarial (opcional)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr 1fr', gap: '10px', alignItems: 'center' }}>
                {/* Selector de moneda */}
                <div className="input-group" style={{ padding: '10px 14px' }}>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.9rem', cursor: 'pointer' }}
                  >
                    {CURRENCY_OPTIONS.map(c => (
                      <option key={c.code} value={c.code}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <span style={{ color: 'var(--text-tertiary)', marginRight: '6px', fontWeight: 700 }}>{selectedCurrency?.symbol}</span>
                  <input
                    name="salary_min"
                    type="number"
                    value={formData.salary_min}
                    onChange={handleChange}
                    placeholder="Mínimo"
                    min={0}
                    style={{ flex: 1 }}
                  />
                </div>
                <div className="input-group">
                  <span style={{ color: 'var(--text-tertiary)', marginRight: '6px', fontWeight: 700 }}>{selectedCurrency?.symbol}</span>
                  <input
                    name="salary_max"
                    type="number"
                    value={formData.salary_max}
                    onChange={handleChange}
                    placeholder="Máximo"
                    min={0}
                    style={{ flex: 1 }}
                  />
                </div>
              </div>

              {/* Opción Mostrar/Ocultar Salario */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', cursor: 'pointer', fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600 }}>
                <input 
                  type="checkbox" 
                  name="show_salary" 
                  checked={formData.show_salary} 
                  onChange={e => setFormData({ ...formData, show_salary: e.target.checked })} 
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--podera-blue)' }}
                />
                <span>Mostrar rango salarial públicamente en la oferta</span>
              </label>
            </div>

            {/* Habilidades */}
            <div>
              <label style={labelStyle}>Habilidades Requeridas</label>
              {skillsLoading ? (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>Cargando habilidades de la base de datos...</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px', maxHeight: '350px', overflowY: 'auto', paddingRight: '6px' }}>
                  {Object.entries(groupedSkills).map(([category, catSkills]) => (
                    <div key={category}>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                        {category}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {catSkills.map(s => {
                          const isSelected = !!skills.find(sk => sk.skill_id === s.id);
                          return (
                            <span
                              key={s.id}
                              onClick={() => toggleSkill(s.id)}
                              title={s.description || ''}
                              style={{
                                padding: '6px 12px',
                                borderRadius: '16px',
                                background: isSelected ? 'var(--podera-blue)' : 'var(--bg-input)',
                                color: isSelected ? '#fff' : 'var(--text-secondary)',
                                border: `1.5px solid ${isSelected ? 'var(--podera-blue)' : 'var(--border-color)'}`,
                                cursor: 'pointer',
                                fontSize: '0.82rem',
                                fontWeight: isSelected ? 700 : 500,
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
                  ))}
                </div>
              )}
            </div>

            {/* Botones de Acción */}
            <div style={{ display: 'flex', gap: '14px', marginTop: '16px' }}>
              <button type="submit" className="btn-primary" disabled={saving} style={{ flex: 1, padding: '14px 24px', opacity: saving ? 0.7 : 1 }}>
                {saving ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Publicar Vacante'}
              </button>
              <Link 
                to="/company" 
                style={{ 
                  padding: '14px 24px', 
                  background: 'var(--bg-input)', 
                  color: 'var(--text-main)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '14px', 
                  fontWeight: 700, 
                  fontSize: '0.92rem', 
                  textDecoration: 'none', 
                  display: 'inline-flex', 
                  alignItems: 'center', 
                  justify: 'center' 
                }}
              >
                Cancelar
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block',
  fontSize: '0.82rem',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: '8px',
};
