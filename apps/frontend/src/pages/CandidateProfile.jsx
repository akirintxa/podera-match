import React, { useState, useEffect } from 'react';
import CertificateVerifierModal from '../components/CertificateVerifierModal';
import { useSkills } from '../hooks/useSkills';
import { Award, CheckCircle, GraduationCap, Briefcase, Plus, Trash2, Heart, User, MapPin, Phone, Mail } from 'lucide-react';

const DEGREE_TYPES = ['Grado', 'Máster', 'Bootcamp', 'Curso', 'Bachillerato', 'Doctorado', 'Otro'];

export default function CandidateProfile() {
  const candidateId = 101; // Hardcoded para MVP
  const { skills: allDbSkills, grouped: groupedDbSkills, loading: skillsLoading } = useSkills();

  const [profile, setProfile] = useState({});
  const [skills, setSkills] = useState([]);
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // Forms states for new items
  const [showEduForm, setShowEduForm] = useState(false);
  const [newEdu, setNewEdu] = useState({ degree_type: 'Grado', title: '', institution: '', year_completed: '' });

  const [showExpForm, setShowExpForm] = useState(false);
  const [newExp, setNewExp] = useState({ title: '', company: '', period: '', description: '' });

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/candidate/${candidateId}/profile`);
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile || {});
        setSkills(data.skills || []);
        setEducation(data.education || []);
        setExperience(data.experience || []);
      }
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch(`/api/candidate/${candidateId}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile)
      });
      if (res.ok) alert('Perfil actualizado con éxito');
    } catch(e) {
      console.error(e);
    } finally {
      setSavingProfile(false);
    }
  };

  // Education Handlers
  const handleAddEducation = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/candidate/${candidateId}/education`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEdu)
      });
      const data = await res.json();
      if (data.success) {
        setEducation([{ id: data.id, ...newEdu }, ...education]);
        setNewEdu({ degree_type: 'Grado', title: '', institution: '', year_completed: '' });
        setShowEduForm(false);
      }
    } catch(e) {
      console.error(e);
    }
  };

  const handleDeleteEducation = async (id) => {
    if (!confirm('¿Eliminar este registro académico?')) return;
    try {
      await fetch(`/api/candidate/${candidateId}/education/${id}`, { method: 'DELETE' });
      setEducation(education.filter(e => e.id !== id));
    } catch(e) {
      console.error(e);
    }
  };

  // Experience Handlers
  const handleAddExperience = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/candidate/${candidateId}/experience`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExp)
      });
      const data = await res.json();
      if (data.success) {
        setExperience([{ id: data.id, ...newExp }, ...experience]);
        setNewExp({ title: '', company: '', period: '', description: '' });
        setShowExpForm(false);
      }
    } catch(e) {
      console.error(e);
    }
  };

  const handleDeleteExperience = async (id) => {
    if (!confirm('¿Eliminar esta experiencia laboral?')) return;
    try {
      await fetch(`/api/candidate/${candidateId}/experience/${id}`, { method: 'DELETE' });
      setExperience(experience.filter(ex => ex.id !== id));
    } catch(e) {
      console.error(e);
    }
  };

  // Skills Toggling
  const handleToggleSkill = async (skillId) => {
    try {
      const res = await fetch(`/api/candidate/${candidateId}/skills/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ skillId })
      });
      const data = await res.json();
      if (data.success) {
        fetchProfile(); // Refresh skills list
      } else {
        alert(data.message);
      }
    } catch(e) {
      console.error(e);
    }
  };

  const mySkillIds = new Set(skills.map(s => s.skill_id));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px', alignItems: 'start' }}>
      
      {/* ── COLUMNA PRINCIPAL ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>

        {/* 1. INFORMACIÓN GENERAL & BIO */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <User size={22} color="var(--podera-blue)" />
              <h2 style={{ fontSize: '1.35rem', color: 'var(--podera-blue)', margin: 0 }}>Información General</h2>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Nombre *</label>
                <div className="input-group">
                  <input name="first_name" value={profile.first_name || ''} onChange={handleChange} placeholder="Carlos" required />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Apellidos *</label>
                <div className="input-group">
                  <input name="last_name" value={profile.last_name || ''} onChange={handleChange} placeholder="Mendoza" required />
                </div>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Titular Profesional *</label>
              <div className="input-group">
                <input name="headline" value={profile.headline || ''} onChange={handleChange} placeholder="Ej: Desarrollador Full-Stack Senior" required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Ubicación *</label>
                <div className="input-group">
                  <MapPin size={16} color="var(--text-tertiary)" />
                  <input name="location" value={profile.location || ''} onChange={handleChange} placeholder="Madrid, España" required />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Código Postal (CP)</label>
                <div className="input-group">
                  <MapPin size={16} color="var(--text-tertiary)" />
                  <input name="postal_code" value={profile.postal_code || ''} onChange={handleChange} placeholder="28001" />
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Correo Electrónico (Email) *</label>
                <div className="input-group">
                  <Mail size={16} color="var(--text-tertiary)" />
                  <input name="email" value={profile.email || ''} onChange={handleChange} placeholder="carlos.mendoza@email.com" required />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Teléfono de contacto</label>
                <div className="input-group">
                  <Phone size={16} color="var(--text-tertiary)" />
                  <input name="phone" value={profile.phone || ''} onChange={handleChange} placeholder="+34 600 000 000" />
                </div>
              </div>
            </div>

            <div>
              <label style={labelStyle}>Cuéntanos de ti (Bio)</label>
              <div className="input-group" style={{ padding: '12px 16px' }}>
                <textarea 
                  name="bio" 
                  value={profile.bio || ''} 
                  onChange={handleChange} 
                  placeholder="Escribe una breve presentación sobre tus logros, motivaciones y enfoque profesional..." 
                  style={{ width: '100%', minHeight: '90px', background: 'transparent', border: 'none', color: 'var(--text-main)', fontFamily: 'inherit', outline: 'none', resize: 'vertical', fontSize: '0.92rem' }}
                />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Hobbies e Intereses</label>
              <div className="input-group" style={{ padding: '12px 16px' }}>
                <Heart size={16} color="var(--podera-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <input 
                  name="hobbies" 
                  value={profile.hobbies || ''} 
                  onChange={handleChange} 
                  placeholder="Ej: Programación Open Source, Ciclismo, Fotografía, Lectura de ciencia ficción..." 
                  style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none', fontSize: '0.92rem' }}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={savingProfile} style={{ alignSelf: 'flex-start', marginTop: '6px' }}>
              {savingProfile ? 'Guardando...' : 'Guardar Datos Generales'}
            </button>
          </form>
        </div>

        {/* 2. ESTUDIOS / FORMACIÓN ACADÉMICA */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <GraduationCap size={22} color="var(--podera-blue)" />
              <h2 style={{ fontSize: '1.35rem', color: 'var(--podera-blue)', margin: 0 }}>Estudios y Formación</h2>
            </div>
            <button 
              onClick={() => setShowEduForm(!showEduForm)} 
              className="btn-podera" 
              style={{ fontSize: '0.82rem', padding: '6px 14px' }}
            >
              <Plus size={15} /> {showEduForm ? 'Cancelar' : 'Agregar Estudio'}
            </button>
          </div>

          {/* Formulario Agregar Estudio */}
          {showEduForm && (
            <form onSubmit={handleAddEducation} style={{ background: 'var(--bg-input)', padding: '18px', borderRadius: '14px', border: '1px solid var(--border-color)', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '10px' }}>
                <div className="input-group">
                  <select 
                    value={newEdu.degree_type} 
                    onChange={e => setNewEdu({ ...newEdu, degree_type: e.target.value })}
                    style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text-main)', outline: 'none' }}
                  >
                    {DEGREE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <input 
                    value={newEdu.title} 
                    onChange={e => setNewEdu({ ...newEdu, title: e.target.value })} 
                    placeholder="Título o Nombre de la carrera / curso *" 
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '10px' }}>
                <div className="input-group">
                  <input 
                    value={newEdu.institution} 
                    onChange={e => setNewEdu({ ...newEdu, institution: e.target.value })} 
                    placeholder="Institución o Universidad *" 
                    required 
                  />
                </div>
                <div className="input-group">
                  <input 
                    type="number" 
                    value={newEdu.year_completed} 
                    onChange={e => setNewEdu({ ...newEdu, year_completed: e.target.value })} 
                    placeholder="Año" 
                    min={1970} 
                    max={2030} 
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', padding: '7px 16px', fontSize: '0.85rem' }}>
                Guardar Estudio
              </button>
            </form>
          )}

          {/* Listado de Estudios */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {education.map(edu => (
              <div key={edu.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '14px 18px', background: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: 'var(--podera-blue-light)', color: 'var(--podera-blue)' }}>
                      {edu.degree_type}
                    </span>
                    {edu.year_completed && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                        • {edu.year_completed}
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '4px' }}>
                    {edu.title}
                  </h4>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {edu.institution}
                  </p>
                </div>

                <button 
                  onClick={() => handleDeleteEducation(edu.id)} 
                  style={{ background: 'none', border: 'none', color: 'var(--system-red)', cursor: 'pointer', padding: '4px' }}
                  title="Eliminar estudio"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {education.length === 0 && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)', italic: 'true' }}>
                No has añadido estudios aún. Haz clic en "+ Agregar Estudio".
              </p>
            )}
          </div>
        </div>

        {/* 3. EXPERIENCIA LABORAL */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Briefcase size={22} color="var(--podera-blue)" />
              <h2 style={{ fontSize: '1.35rem', color: 'var(--podera-blue)', margin: 0 }}>Experiencia Laboral</h2>
            </div>
            <button 
              onClick={() => setShowExpForm(!showExpForm)} 
              className="btn-podera" 
              style={{ fontSize: '0.82rem', padding: '6px 14px' }}
            >
              <Plus size={15} /> {showExpForm ? 'Cancelar' : 'Agregar Experiencia'}
            </button>
          </div>

          {/* Formulario Agregar Experiencia */}
          {showExpForm && (
            <form onSubmit={handleAddExperience} style={{ background: 'var(--bg-input)', padding: '18px', borderRadius: '14px', border: '1px solid var(--border-color)', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div className="input-group">
                  <input 
                    value={newExp.title} 
                    onChange={e => setNewExp({ ...newExp, title: e.target.value })} 
                    placeholder="Cargo / Puesto *" 
                    required 
                  />
                </div>
                <div className="input-group">
                  <input 
                    value={newExp.company} 
                    onChange={e => setNewExp({ ...newExp, company: e.target.value })} 
                    placeholder="Empresa *" 
                    required 
                  />
                </div>
              </div>

              <div className="input-group">
                <input 
                  value={newExp.period} 
                  onChange={e => setNewExp({ ...newExp, period: e.target.value })} 
                  placeholder="Periodo (Ej: 2021 - 2023 o 2022 - Actualidad) *" 
                  required 
                />
              </div>

              <div className="input-group" style={{ padding: '10px 14px' }}>
                <textarea 
                  value={newExp.description} 
                  onChange={e => setNewExp({ ...newExp, description: e.target.value })} 
                  placeholder="Descripción de responsabilidades y logros..." 
                  style={{ width: '100%', minHeight: '70px', background: 'transparent', border: 'none', color: 'var(--text-main)', fontFamily: 'inherit', outline: 'none', resize: 'vertical', fontSize: '0.9rem' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ alignSelf: 'flex-start', padding: '7px 16px', fontSize: '0.85rem' }}>
                Guardar Experiencia
              </button>
            </form>
          )}

          {/* Listado de Experiencias */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {experience.map(exp => (
              <div key={exp.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '16px 18px', background: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    {exp.title}
                  </h4>
                  <p style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--podera-blue)' }}>
                    {exp.company} <span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}>• {exp.period}</span>
                  </p>
                  {exp.description && (
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '6px', whiteSpace: 'pre-line' }}>
                      {exp.description}
                    </p>
                  )}
                </div>

                <button 
                  onClick={() => handleDeleteExperience(exp.id)} 
                  style={{ background: 'none', border: 'none', color: 'var(--system-red)', cursor: 'pointer', padding: '4px' }}
                  title="Eliminar experiencia"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {experience.length === 0 && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)' }}>
                No has añadido experiencia laboral aún. Haz clic en "+ Agregar Experiencia".
              </p>
            )}
          </div>
        </div>

        {/* 4. HABILIDADES SELECCIONABLES (CATEGORIZADAS) */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div>
              <h2 style={{ fontSize: '1.35rem', color: 'var(--podera-blue)', margin: 0 }}>Mis Habilidades</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Selecciona tus habilidades de la lista de la plataforma. Las certificadas por PoderaGroup otorgan bonus de visibilidad.
              </p>
            </div>
          </div>

          {skillsLoading ? (
            <p style={{ color: 'var(--text-tertiary)' }}>Cargando catálogo de habilidades...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {Object.entries(groupedDbSkills).map(([category, catSkills]) => (
                <div key={category}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                    {category}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {catSkills.map(s => {
                      const isSelected = mySkillIds.has(s.id);
                      const skillObj = skills.find(sk => sk.skill_id === s.id);
                      const isVerified = Boolean(skillObj?.is_podera_verified);

                      return (
                        <span
                          key={s.id}
                          onClick={() => handleToggleSkill(s.id)}
                          title={s.description || ''}
                          style={{
                            padding: '6px 13px',
                            borderRadius: '16px',
                            background: isVerified 
                              ? 'var(--podera-accent-light)' 
                              : isSelected 
                                ? 'var(--podera-blue)' 
                                : 'var(--bg-main)',
                            color: isVerified 
                              ? 'var(--podera-accent)' 
                              : isSelected 
                                ? '#fff' 
                                : 'var(--text-secondary)',
                            border: `1.5px solid ${
                              isVerified 
                                ? 'var(--podera-accent)' 
                                : isSelected 
                                  ? 'var(--podera-blue)' 
                                  : 'var(--border-color)'
                            }`,
                            cursor: isVerified ? 'default' : 'pointer',
                            fontSize: '0.82rem',
                            fontWeight: (isSelected || isVerified) ? 700 : 400,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            transition: 'all 0.15s ease',
                            userSelect: 'none',
                          }}
                        >
                          {s.name}
                          {isVerified && <CheckCircle size={13} color="var(--podera-accent)" />}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* ── COLUMNA LATERAL (STICKY) ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '90px' }}>
        
        {/* Card Validación de Certificados Podera */}
        <div style={{ ...cardStyle, textAlign: 'center' }}>
          <div style={{ background: 'var(--podera-accent-light)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
            <Award size={30} color="var(--podera-accent)" />
          </div>
          <h3 style={{ fontSize: '1.15rem', color: 'var(--podera-blue)', fontWeight: 800, marginBottom: '6px' }}>
            Validar Certificado Podera
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: 1.45 }}>
            Ingresa tu código único de PoderaGroup para verificar oficialmente tus habilidades y obtener prioridad en búsquedas.
          </p>
          <button className="btn-podera" onClick={() => setIsModalOpen(true)} style={{ width: '100%', justifyContent: 'center' }}>
            <Award size={16} /> Validar Código
          </button>
        </div>

        {/* Card Resumen de Estado */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--podera-blue)', marginBottom: '12px' }}>
            Resumen de Perfil
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>Estudios:</span>
              <strong style={{ color: 'var(--text-main)' }}>{education.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>Experiencias:</span>
              <strong style={{ color: 'var(--text-main)' }}>{experience.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>Habilidades totales:</span>
              <strong style={{ color: 'var(--text-main)' }}>{skills.length}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--podera-accent)', fontWeight: 700 }}>
              <span>Verificadas Podera:</span>
              <span>{skills.filter(s => s.is_podera_verified).length} ★</span>
            </div>
          </div>
        </div>

      </div>

      {/* Modal Verificador */}
      <CertificateVerifierModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        candidateId={candidateId}
        onVerifiedSuccess={fetchProfile}
      />
    </div>
  );
}

const cardStyle = {
  background: 'var(--bg-card)',
  padding: '28px',
  borderRadius: '20px',
  border: '1px solid var(--border-color)',
  boxShadow: 'var(--shadow-card)',
};

const cardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
  paddingBottom: '12px',
  borderBottom: '1px solid var(--border-color)',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.78rem',
  fontWeight: 700,
  color: 'var(--text-secondary)',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: '6px',
};
