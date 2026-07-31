import React from 'react';
import { Award, MapPin, CheckCircle, Star } from 'lucide-react';

export default function CandidateRankingCard({ candidate, rank, onClick, statusSelector }) {
  const matchedSkills = candidate.candidate_matched_skills 
    ? candidate.candidate_matched_skills.split(', ')
    : [];

  const matchedCount = candidate.matched_skills !== undefined ? candidate.matched_skills : candidate.matched_filter_skills;
  const totalCount = candidate.total_job_skills !== undefined ? candidate.total_job_skills : candidate.total_filter_skills;

  let matchDisplay = null;
  if (matchedCount !== undefined && totalCount > 0) {
    const pct = Math.round((matchedCount / totalCount) * 100);
    matchDisplay = `Match: ${matchedCount}/${totalCount} Skills (${pct}%)`;
  } else if (candidate.total_weighted_score) {
    matchDisplay = `Score Match: ${candidate.total_weighted_score} pts`;
  }

  return (
    <div 
      className="candidate-card" 
      onClick={onClick}
      style={{ 
        borderLeft: candidate.podera_verified_count > 0 ? '4px solid var(--podera-accent)' : '1px solid var(--border-color)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{
            background: 'var(--podera-blue)',
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '700',
            color: '#fff',
            fontSize: '0.95rem'
          }}>
            #{rank}
          </div>
          <div>
            <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--podera-blue)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {candidate.first_name} {candidate.last_name}
              {onClick && <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--podera-accent)', background: 'var(--podera-accent-light)', padding: '2px 8px', borderRadius: '10px' }}>Ver Perfil</span>}
            </h4>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {candidate.headline || 'Desarrollador Full-Stack'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
          {statusSelector}
          {matchDisplay && (
            <div className="score-badge" style={{ fontSize: '0.84rem', fontWeight: 800 }}>
              {matchDisplay}
            </div>
          )}
          {candidate.podera_verified_count > 0 && (
            <div className="podera-badge">
              <Award size={12} /> {candidate.podera_verified_count} Certificadas
            </div>
          )}
        </div>
      </div>

      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '14px' }}>
        <MapPin size={15} /> {candidate.location || 'Madrid, España'}
      </div>

      <div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
          Habilidades Coincidentes:
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {matchedSkills.map((sk, idx) => {
            const isVerified = sk.includes('[PODERA VERIFIED');
            return (
              <span 
                key={idx}
                style={{
                  background: isVerified ? 'var(--podera-accent-light)' : 'var(--bg-input)',
                  border: isVerified ? '1px solid var(--podera-accent)' : '1px solid var(--border-subtle)',
                  color: isVerified ? '#047857' : 'var(--text-main)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.78rem',
                  fontWeight: isVerified ? 700 : 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                {isVerified && <Star size={12} fill="#047857" />}
                {sk.replace(' [PODERA VERIFIED ★]', '')}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
