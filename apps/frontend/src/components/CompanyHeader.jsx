import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Plus, Search, Building2 } from 'lucide-react';

export default function CompanyHeader({ subtitle, actionButton }) {
  const location = useLocation();
  const path = location.pathname;

  const isVacantes = path === '/company';
  const isNuevaVacante = path === '/company/job/new';
  const isEditarVacante = path.includes('/edit');
  const isPostulados = path.includes('/applications');
  const isBuscarCandidatos = path === '/company/candidates';

  return (
    <div style={{ marginBottom: '28px' }}>
      {/* Banner Principal de la Empresa */}
      <div 
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '20px',
          padding: '24px 28px',
          boxShadow: 'var(--shadow-card)',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div 
            style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '14px', 
              background: 'var(--podera-blue-light)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: 'var(--podera-blue)',
              flexShrink: 0
            }}
          >
            <Building2 size={26} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--podera-accent)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Portal Reclutador
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>•</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                Tech Solutions Inc.
              </span>
            </div>
            <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--podera-blue)', margin: '2px 0 0 0' }}>
              {isVacantes && 'Gestión de Vacantes'}
              {isNuevaVacante && 'Nueva Vacante'}
              {isEditarVacante && 'Editar Vacante'}
              {isPostulados && 'Candidatos Postulados'}
              {isBuscarCandidatos && 'Búsqueda Activa de Candidatos'}
            </h1>
            {subtitle && (
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actionButton && (
          <div>{actionButton}</div>
        )}
      </div>

      {/* Sub-navegación unificada de pestañas */}
      <div 
        style={{
          display: 'flex',
          gap: '10px',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '12px',
          overflowX: 'auto'
        }}
      >
        <Link 
          to="/company" 
          className={isVacantes || isNuevaVacante || isEditarVacante || isPostulados ? 'btn-primary' : 'btn-podera'}
          style={!(isVacantes || isNuevaVacante || isEditarVacante || isPostulados) ? { background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', boxShadow: 'none' } : {}}
        >
          <Briefcase size={16} /> Mis Vacantes
        </Link>

        <Link 
          to="/company/candidates" 
          className={isBuscarCandidatos ? 'btn-primary' : 'btn-podera'}
          style={!isBuscarCandidatos ? { background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border-color)', boxShadow: 'none' } : {}}
        >
          <Search size={16} /> Buscar Candidatos
        </Link>
      </div>
    </div>
  );
}
