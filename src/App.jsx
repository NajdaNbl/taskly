import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import MobileLayout from './components/MobileLayout';
import LoadingScreen from './components/onboarding/LoadingScreen';
import OnboardingFlow from './components/onboarding/OnboardingFlow';
import { TaskProvider } from './context/TaskContext';
import { useTasks } from './context/useTasks';
import BerandaPage from './pages/BerandaPage';
import DetailTugasPage from './pages/DetailTugasPage';
import EditProfilPage from './pages/EditProfilPage';
import JadwalPage from './pages/JadwalPage';
import KalenderPage from './pages/KalenderPage';
import ProfilPage from './pages/ProfilPage';
import SemuaTugasPage from './pages/SemuaTugasPage';

function AppContent() {
  const { onboardingStage, completeSplash, goToLogin, completeLoading } = useTasks();

  useEffect(() => {
    if (onboardingStage === 'app') return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', onboardingStage === 'loading' ? '#ffffff' : '#168bf0');
    }
  }, [onboardingStage]);

  if (onboardingStage !== 'app') {
    return (
      <div className="flex min-h-dvh w-full justify-center bg-slate-200">
        <div className="relative min-h-dvh w-full max-w-[393px] overflow-x-hidden bg-white shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
          {onboardingStage === 'loading' ? (
            <LoadingScreen onComplete={completeLoading} />
          ) : (
            <OnboardingFlow
              stage={onboardingStage}
              onCompleteSplash={completeSplash}
              onGoToLogin={goToLogin}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <MobileLayout>
      <Routes>
        <Route path="/" element={<BerandaPage />} />
        <Route path="/jadwal" element={<JadwalPage />} />
        <Route path="/semua-tugas" element={<SemuaTugasPage />} />
        <Route path="/tugas/:id" element={<DetailTugasPage />} />
        <Route path="/kalender" element={<KalenderPage />} />
        <Route path="/profil" element={<ProfilPage />} />
        <Route path="/profil/edit" element={<EditProfilPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </MobileLayout>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <TaskProvider>
          <BrowserRouter>
            <AppContent />
          </BrowserRouter>
        </TaskProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
