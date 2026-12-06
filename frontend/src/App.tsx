import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layouts
import { Navbar } from './components/Navbar';
import { Footer } from './components/layout/Footer';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

// Public Pages
import { Home } from './pages/Home';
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
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA]">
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
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
          {/* Espace Public */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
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
    </ThemeProvider>
  );
};

export default App;
