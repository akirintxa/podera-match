import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Moon, Sun, Briefcase, User, Building } from 'lucide-react';
import CompanyDashboard from './pages/CompanyDashboard';
import JobEditorForm from './pages/JobEditorForm';
import ApplicantsList from './pages/ApplicantsList';
import CandidateSearch from './pages/CandidateSearch';
import JobSearchPortal from './pages/JobSearchPortal';
import CandidateProfile from './pages/CandidateProfile';
import CandidateApplications from './pages/CandidateApplications';

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  const isCompany = location.pathname.startsWith('/company');
  const userRole = isCompany ? 'company' : 'candidate';

  useEffect(() => {
    document.documentElement.setAttribute('data-role', userRole);
  }, [userRole]);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }, [isDarkMode]);

  return (
    <div className="app-container">
        <header className="navbar">
          <Link to="/" className="logo-brand">
            <ShieldCheck size={30} color="var(--podera-blue)" />
            <span>Podera</span><span className="brand-match">Match</span>
          </Link>

          <div className="nav-actions">
            <div className="segmented-control">
              <button 
                onClick={() => navigate('/')}
                className={userRole === 'candidate' ? 'active' : ''}
              >
                <User size={16} /> Vista Candidato
              </button>
              <button 
                onClick={() => navigate('/company')}
                className={userRole === 'company' ? 'active' : ''}
              >
                <Building size={16} /> Vista Empresa
              </button>
            </div>
            <button className="btn-podera" style={{ padding: '10px' }} onClick={() => setIsDarkMode(!isDarkMode)} aria-label="Toggle Dark Mode">
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </header>

        
        {userRole === 'candidate' && (
          <div style={{ marginBottom: '20px' }}>
             <Link to="/" className="btn-primary" style={{ marginRight: '10px' }}>Buscar Empleos</Link>
             <Link to="/candidate/profile" className="btn-primary" style={{ marginRight: '10px' }}>Mi Perfil</Link>
             <Link to="/candidate/applications" className="btn-primary">Mis Postulaciones</Link>
          </div>
        )}

        <Routes>
          {/* Company Routes */}
          <Route path="/company" element={<CompanyDashboard />} />
          <Route path="/company/job/new" element={<JobEditorForm />} />
          <Route path="/company/job/:jobId/edit" element={<JobEditorForm />} />
          <Route path="/company/job/:jobId/applications" element={<ApplicantsList />} />
          <Route path="/company/candidates" element={<CandidateSearch />} />

          {/* Candidate Routes */}
          <Route path="/" element={<JobSearchPortal />} />
          <Route path="/candidate/profile" element={<CandidateProfile />} />
          <Route path="/candidate/applications" element={<CandidateApplications />} />
        </Routes>
      </div>
  );
}
