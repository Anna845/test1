/**
 * Корневой компонент приложения.
 * Логика роутинга:
 *   1. При старте вызываем POST /api/auth/validate — проверяем initData и получаем пользователя.
 *   2. Если initData нет (открыто вне Telegram) — показываем заглушку TelegramGate.
 *   3. Если is_onboarding_completed=false — показываем онбординг (3 шага).
 *   4. Если onboarding пройден — показываем Layout с табами «Рекомендации» / «Кабинет».
 */
import React, { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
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
  const navigate = useNavigate();
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3>(1);
  const [payload, setPayload] = useState<OnboardingPayload>(EMPTY_PAYLOAD);
  const [loading, setLoading] = useState(true);

  // Первичная валидация initData
  useEffect(() => {
    api
      .validate()
      .then((u) => {
        setUser(u);
        if (u.is_onboarding_completed) {
          navigate('/');
        }
      })
      .catch((err) => {
        // 401 означает отсутствие/невалидность initData — фронт покажет заглушку
        setAuthError(String(err));
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  const finishOnboarding = async (finalPayload: OnboardingPayload) => {
    try {
      await api.saveOnboarding(finalPayload);
      setUser((prev) => (prev ? { ...prev, is_onboarding_completed: true } : prev));
      navigate('/');
    } catch (err) {
      console.error('Failed to save onboarding', err);
    }
  };

  const restartOnboarding = () => {
    setPayload(EMPTY_PAYLOAD);
    setOnboardingStep(1);
    navigate('/onboarding');
  };

  // Состояния загрузки и ошибок
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Загрузка...
      </div>
    );
  }

  // Если initData невалиден — показываем заглушку (это не баг, а ожидаемое поведение)
  if (authError || !user) {
    return (
      <TelegramGate>
        <div className="min-h-screen flex items-center justify-center text-gray-400">
          Ошибка авторизации
        </div>
      </TelegramGate>
    );
  }

  // Онбординг ещё не пройден — показываем опрос
  if (!user.is_onboarding_completed) {
    return (
      <TelegramGate>
        <Routes>
          <Route
            path="/onboarding"
            element={
              <OnboardingStep1
                payload={payload}
                setPayload={setPayload}
                onNext={() => setOnboardingStep(2)}
              />
            }
          />
          <Route
            path="/onboarding/2"
            element={
              <OnboardingStep2
                payload={payload}
                setPayload={setPayload}
                onNext={() => setOnboardingStep(3)}
                onBack={() => setOnboardingStep(1)}
              />
            }
          />
          <Route
            path="/onboarding/3"
            element={
              <OnboardingStep3
                payload={payload}
                setPayload={setPayload}
                onFinish={() => finishOnboarding(payload)}
                onBack={() => setOnboardingStep(2)}
              />
            }
          />
          <Route
            path="*"
            element={
              <OnboardingStep1
                payload={payload}
                setPayload={setPayload}
                onNext={() => setOnboardingStep(2)}
              />
            }
          />
        </Routes>
      </TelegramGate>
    );
  }

  // Онбординг пройден — основной интерфейс с нижней навигацией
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