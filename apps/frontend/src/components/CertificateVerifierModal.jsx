import React, { useState } from 'react';
import { Award, CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function CertificateVerifierModal({ isOpen, onClose, candidateId, onVerifiedSuccess }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/certificates/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateProfileId: candidateId || 1,
          certificateCode: code
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setResult(data.data);
        if (onVerifiedSuccess) onVerifiedSuccess(data.data);
      } else {
        setError(data.message || 'Error al validar el certificado.');
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor de validación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'var(--podera-blue-light)', padding: '10px', borderRadius: 'var(--radius-lg)' }}>
              <Award size={24} color="var(--podera-blue)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--podera-blue)' }}>Validar Certificado PoderaGroup</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Ingresa tu token o código único de curso</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        {!result ? (
          <form onSubmit={handleVerify}>
            <div className="input-group" style={{ marginBottom: '20px' }}>
              <input 
                type="text"
                placeholder="Ejemplo: PODERA-CERT-2024-NODE-REACT-001"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>

            {error && (
              <div style={{ background: 'var(--system-red-light)', border: '1px solid var(--system-red)', color: '#B91C1C', padding: '12px', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={onClose} style={{ background: 'transparent', border: '1px solid var(--border-color)', color: 'var(--text-main)', padding: '10px 18px', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontFamily: 'var(--font-family)', fontSize: '0.88rem', fontWeight: 600 }}>
                Cancelar
              </button>
              <button type="submit" className="btn-podera" disabled={loading}>
                {loading ? 'Verificando...' : 'Verificar Certificado'}
              </button>
            </div>
          </form>
        ) : (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <CheckCircle2 size={48} color="var(--podera-accent)" style={{ margin: '0 auto 16px auto' }} />
            <h3 style={{ fontSize: '1.2rem', color: 'var(--podera-blue)', fontWeight: 800, marginBottom: '8px' }}>¡Certificado Validado Exitosamente!</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Curso: <strong>{result.courseTitle}</strong>
            </p>
            
            <div style={{ background: 'var(--podera-accent-light)', border: '1px solid var(--podera-accent)', padding: '16px', borderRadius: 'var(--radius-lg)', textAlign: 'left', marginBottom: '20px' }}>
              <span style={{ fontSize: '0.8rem', color: '#047857', fontWeight: 700, textTransform: 'uppercase' }}>Habilidades Oficiales Otorgadas:</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                {result.verifiedSkills.map((skill, i) => (
                  <span key={i} className="podera-badge">★ {skill}</span>
                ))}
              </div>
            </div>

            <button onClick={onClose} className="btn-primary" style={{ width: '100%' }}>
              Finalizar y Ver Perfil Actualizado
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
