import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layouts
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { SkillsPage } from './pages/public/SkillsPage';
import { ExperiencesPage } from './pages/public/ExperiencesPage';
import { ContactPage } from './pages/public/ContactPage';

// Admin Pages
import { LoginPage } from './pages/admin/LoginPage';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ProjectsManagerPage } from './pages/admin/ProjectsManagerPage';
import { SkillsManagerPage } from './pages/admin/SkillsManagerPage';
import { ExperiencesManagerPage } from './pages/admin/ExperiencesManagerPage';
import { MessagesManagerPage } from './pages/admin/MessagesManagerPage';

const PublicLayout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Espace Public */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/experiences" element={<ExperiencesPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Espace Admin - Connexion */}
          <Route path="/admin/login" element={<LoginPage />} />

          {/* Espace Admin - Protégé */}
          <Route path="/admin" element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="projects" element={<ProjectsManagerPage />} />
              <Route path="skills" element={<SkillsManagerPage />} />
              <Route path="experiences" element={<ExperiencesManagerPage />} />
              <Route path="messages" element={<MessagesManagerPage />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
