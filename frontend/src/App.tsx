import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import { Navbar } from './components/ui/Navbar';
import { Sidebar } from './components/ui/Sidebar';
import { BottomNav } from './components/ui/BottomNav';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { OnboardingModal } from './components/auth/OnboardingModal';

import { LandingPage } from './pages/landing/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';

import { DashboardPage } from './pages/dashboard/DashboardPage';
import { FarmerPage } from './pages/farmer/FarmerPage';
import { MarketplacePage } from './pages/marketplace/MarketplacePage';
import { LabourPage } from './pages/labour/LabourPage';
import { CommunityPage } from './pages/community/CommunityPage';
import { AIPage } from './pages/ai/AIPage';
import { GovtPage } from './pages/govt/GovtPage';
import { AdminPage } from './pages/admin/AdminPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { SettingsPage } from './pages/settings/SettingsPage';
import { DigitalCardPage } from './pages/id_card/DigitalCardPage';
import { VerifyIDPage } from './pages/id_card/VerifyIDPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

const DashboardLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] text-[#263238] selection:bg-[#E8F5E9] selection:text-[#1B5E20]">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-6 lg:p-8 bg-[#FFFDF7] pb-28 md:pb-10">
          <Outlet />
        </main>
      </div>
      {/* Fixed Mobile Bottom Navigation */}
      <BottomNav />
      {/* Post-Auth Onboarding Modal */}
      <OnboardingModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              {/* Public Marketing Landing */}
              <Route path="/" element={<LandingPage />} />

              {/* Public Verification Gateway (QR Scanner Target) */}
              <Route path="/verify/:id" element={<VerifyIDPage />} />

              {/* Authentication Routes */}
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/register" element={<RegisterPage />} />
              <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />

              {/* Protected Application Workspace */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route
                  path="/farmer"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'agriculture_expert', 'admin']}>
                      <FarmerPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route
                  path="/labour"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'labour', 'animal_seller', 'admin']}>
                      <LabourPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/community" element={<CommunityPage />} />
                <Route
                  path="/ai"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'agriculture_expert', 'seller', 'admin']}>
                      <AIPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/govt"
                  element={
                    <ProtectedRoute allowedRoles={['farmer', 'labour', 'agriculture_expert', 'admin']}>
                      <GovtPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/id-card" element={<DigitalCardPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
