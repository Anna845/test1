/**
 * Корневой компонент.
 * Логика:
 *   1. Валидация initData (POST /api/auth/validate).
 *   2. Если опрос не пройден — показываем онбординг (3 шага) через state, а не через роутер.
 *   3. Если пройден — основной интерфейс с нижней навигацией.
 */
import React, { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { api, type OnboardingPayload, type TelegramUser } from './api/client';
import { TelegramGate } from './components/TelegramGate';
import { Layout } from './components/Layout';
import { OnboardingStep1 } from './pages/OnboardingStep1';
import { OnboardingStep2 } from './pages/OnboardingStep2';
import { OnboardingStep3 } from './pages/OnboardingStep3';
import { Recommendations } from './pages/Recommendations';
import { Profile } from './pages/Profile';

const EMPTY_PAYLOAD: OnboardingPayload = {
  birth_date: null,
  gender: null,
  marital_status: null,
  has_children: false,
  children_ages: [],
  interests: [],
  preselected_benefit_ids: [],
};

const App: React.FC = () => {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3>(1);
  const [payload, setPayload] = useState<OnboardingPayload>(EMPTY_PAYLOAD);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .validate()
      .then(setUser)
      .catch((err) => setAuthError(String(err)))
      .finally(() => setLoading(false));
  }, []);

  const finishOnboarding = async (finalPayload: OnboardingPayload) => {
    try {
      await api.saveOnboarding(finalPayload);
      // Меняем флаг — рендер сам переключится на рекомендации
      setUser((prev) => (prev ? { ...prev, is_onboarding_completed: true } : prev));
    } catch (err) {
      console.error('Failed to save onboarding', err);
    }
  };

  const restartOnboarding = () => {
    setPayload(EMPTY_PAYLOAD);
    setOnboardingStep(1);
    setUser((prev) => (prev ? { ...prev, is_onboarding_completed: false } : prev));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Загрузка...
      </div>
    );
  }

  if (authError || !user) {
    return (
      <TelegramGate>
        <div className="min-h-screen flex items-center justify-center text-gray-400">
          Ошибка авторизации
        </div>
      </TelegramGate>
    );
  }

  // ---------- ОНБОРДИНГ (state-based, без роутера) ----------
  if (!user.is_onboarding_completed) {
    return (
      <TelegramGate>
        {onboardingStep === 1 && (
          <OnboardingStep1
            payload={payload}
            setPayload={setPayload}
            onNext={() => setOnboardingStep(2)}
          />
        )}
        {onboardingStep === 2 && (
          <OnboardingStep2
            payload={payload}
            setPayload={setPayload}
            onNext={() => setOnboardingStep(3)}
            onBack={() => setOnboardingStep(1)}
          />
        )}
        {onboardingStep === 3 && (
          <OnboardingStep3
            payload={payload}
            setPayload={setPayload}
            onFinish={() => finishOnboarding(payload)}
            onBack={() => setOnboardingStep(2)}
          />
        )}
      </TelegramGate>
    );
  }

  // ---------- ОСНОВНОЙ ИНТЕРФЕЙС ----------
  return (
    <TelegramGate>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Recommendations firstName={user.first_name} />} />
          <Route
            path="/profile"
            element={
              <Profile
                user={user}
                interests={payload.interests}
                onRestartOnboarding={restartOnboarding}
              />
            }
          />
        </Route>
        <Route path="*" element={<Recommendations firstName={user.first_name} />} />
      </Routes>
    </TelegramGate>
  );
};

export default App;