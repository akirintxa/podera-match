import React, { useState, useEffect } from 'react';
import { X, MapPin, Phone, Award, GraduationCap, Briefcase, Heart, User, CheckCircle, Star, Mail } from 'lucide-react';

export default function CandidateDetailModal({ isOpen, onClose, candidateId, matchScore }) {
  const [loading, setLoading] = useState(true);
  const [candidateData, setCandidateData] = useState(null);

  useEffect(() => {
    if (isOpen && candidateId) {
      setLoading(true);
      fetch(`/api/candidate/${candidateId}/profile`)
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            setCandidateData(data);
          }
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [isOpen, candidateId]);

  if (!isOpen) return null;

  const profile = candidateData?.profile || {};
  const skills = candidateData?.skills || [];
  const education = candidateData?.education || [];
  const experience = candidateData?.experience || [];

  const verifiedCount = skills.filter(s => s.is_podera_verified).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={e => e.stopPropagation()} 
        style={{ 
          maxWidth: '720px', 
          width: '90%', 
          maxHeight: '90vh', 
          overflowY: 'auto', 
          padding: '32px',
          borderRadius: '24px'
        }}
      >
        {/* Header Modal */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--podera-blue), var(--podera-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0 }}>
              <User size={32} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--podera-blue)', margin: 0 }}>
                  {profile.first_name} {profile.last_name}
                </h2>
                {matchScore !== undefined && matchScore !== null && (
                  <span className="score-badge" style={{ fontSize: '0.85rem', fontWeight: 800 }}>
                    {typeof matchScore === 'string' && matchScore.startsWith('Match:') ? matchScore : `Match: ${matchScore}`}
                  </span>
                )}
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', fontWeight: 600, marginTop: '2px' }}>
                {profile.headline || 'Sin titular profesional'}
              </p>
              <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', color: 'var(--text-tertiary)', marginTop: '4px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={14} /> {profile.location || 'No especificada'} {profile.postal_code && `(CP: ${profile.postal_code})`}
                </span>
                {profile.email && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Mail size={14} /> {profile.email}
                  </span>
                )}
                {profile.phone && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Phone size={14} /> {profile.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button 
            onClick={onClose} 
            style={{ background: 'var(--bg-input)', border: 'none', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
            Cargando expediente completo...
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

            {/* Badges de Podera */}
            {verifiedCount > 0 && (
              <div style={{ background: 'var(--podera-accent-light)', border: '1px solid var(--podera-accent)', borderRadius: '14px', padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Award size={20} color="var(--podera-accent)" />
                <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--podera-accent)' }}>
                  Candidato con {verifiedCount} habilidad{verifiedCount !== 1 ? 'es' : ''} verificada{verifiedCount !== 1 ? 's' : ''} por PoderaGroup ★
                </span>
              </div>
            )}

            {/* Bio / Cuéntanos de ti */}
            {profile.bio && (
              <div style={sectionStyle}>
                <h3 style={sectionTitleStyle}>Presentación (Bio)</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                  {profile.bio}
                </p>
              </div>
            )}

            {/* Formación Académica (Estudios) */}
            <div style={sectionStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <GraduationCap size={18} color="var(--podera-blue)" />
                <h3 style={sectionTitleStyle}>Estudios y Formación Académica</h3>
              </div>
              {education.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {education.map(edu => (
                    <div key={edu.id} style={{ background: 'var(--bg-main)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '2px 8px', borderRadius: '10px', background: 'var(--podera-blue-light)', color: 'var(--podera-blue)' }}>
                          {edu.degree_type}
                        </span>
                        {edu.year_completed && (
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Año {edu.year_completed}</span>
                        )}
                      </div>
                      <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '4px' }}>
                        {edu.title}
                      </h4>
                      <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                        {edu.institution}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)' }}>Sin registros educativos detallados.</p>
              )}
            </div>

            {/* Experiencia Laboral */}
            <div style={sectionStyle}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Briefcase size={18} color="var(--podera-blue)" />
                <h3 style={sectionTitleStyle}>Experiencia Laboral</h3>
              </div>
              {experience.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {experience.map(exp => (
                    <div key={exp.id} style={{ background: 'var(--bg-main)', padding: '14px 16px', borderRadius: '12px', border: '1px solid var(--border-subtle)' }}>
                      <h4 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {exp.title}
                      </h4>
                      <p style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--podera-blue)' }}>
                        {exp.company} <span style={{ color: 'var(--text-tertiary)', fontWeight: 400 }}>• {exp.period}</span>
                      </p>
                      {exp.description && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '6px', whiteSpace: 'pre-line' }}>
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)' }}>Sin experiencias laborales registradas.</p>
              )}
            </div>

            {/* Habilidades */}
            <div style={sectionStyle}>
              <h3 style={sectionTitleStyle}>Habilidades Técnicas y Blandas</h3>
              {skills.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
                  {skills.map(s => (
                    <span 
                      key={s.id} 
                      style={{ 
                        padding: '5px 12px', 
                        borderRadius: '16px', 
                        fontSize: '0.82rem', 
                        fontWeight: s.is_podera_verified ? 700 : 500,
                        background: s.is_podera_verified ? 'var(--podera-accent-light)' : 'var(--bg-input)',
                        color: s.is_podera_verified ? 'var(--podera-accent)' : 'var(--text-main)',
                        border: `1px solid ${s.is_podera_verified ? 'var(--podera-accent)' : 'var(--border-color)'}`,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {!!s.is_podera_verified && <Star size={12} fill="var(--podera-accent)" />}
                      {s.name}
                    </span>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-tertiary)' }}>Sin habilidades registradas.</p>
              )}
            </div>

            {/* Hobbies e Intereses */}
            {profile.hobbies && (
              <div style={sectionStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Heart size={16} color="var(--podera-accent)" />
                  <h3 style={sectionTitleStyle}>Hobbies e Intereses</h3>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {profile.hobbies}
                </p>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}

const sectionStyle = {
  background: 'var(--bg-card)',
  padding: '18px 20px',
  borderRadius: '16px',
  border: '1px solid var(--border-subtle)',
};

const sectionTitleStyle = {
  fontSize: '1rem',
  fontWeight: 800,
  color: 'var(--podera-blue)',
  margin: 0,
};
