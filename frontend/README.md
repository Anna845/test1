# MotivUp — Telegram Mini App для подбора корпоративных бенефитов

## Что это за приложение

**MotivUp** — это Telegram Mini App, которое помогает сотрудникам компании находить релевантные бенефиты (льготы) среди множества корпоративных предложений.

**Идея:** вместо того чтобы вручную изучать все доступные льготы (ДМС, фитнес, обучение, детские лагеря и т.д.), сотрудник проходит короткий онбординг-опрос (3 шага), и система автоматически подбирает топ-5 наиболее подходящих бенефитов на основе интересов, демографии и предварительного выбора.

**Аудитория:** сотрудники компании (в прототипе одна роль). В перспективе — специалисты по компенсациям и льготам (C&B), которые смогут анализировать статистику использования бенефитов, оценивать их эффективность и предлагать новые льготы на основе данных.


**Краткая инструкция для быстрого старта:**

```bash
# 1. Backend
cd backend
python -m venv venv && source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example ../.env  
uvicorn main:app --reload --port 8000

# 2. Frontend (в другом терминале)
cd frontend
npm install
npm run build  # Собрать для production
npm run dev    # Или dev-режим с прокси

# 3. ngrok
ngrok http 8000  # Скопировать HTTPS-URL

# 4. BotFather
# /mybots → выбрать бота → Bot Settings → Menu Button → Configure → вставить URL

# 5. Открыть бота в Telegram и нажать кнопку приложения

### Структура проекта

motivup/
├── backend/
│   ├── main.py                 # FastAPI + раздача статики фронта
│   ├── database.py             # SQLAlchemy engine, session
│   ├── models.py               # ORM-модели (User, Benefit, UserBenefit)
│   ├── schemas.py              # Pydantic v2 схемы
│   ├── telegram_auth.py        # Валидация initData (HMAC-SHA256)
│   ├── recommender.py          # Rule-based рекомендатель (ядро)
│   ├── seed.py                 # Сидирование 15 бенефитов
│   └── routers/
│       ├── auth.py             # POST /api/auth/validate
│       ├── onboarding.py       # POST /api/onboarding
│       ├── recommendations.py  # GET /api/recommendations
│       ├── benefits.py         # GET /api/benefits, POST /api/benefits/{id}/select
│       └── my_benefits.py      # GET /api/my-benefits
├── frontend/
│   ├── index.html
│   ├── vite.config.ts          # Прокси /api/* на backend
│   ├── tailwind.config.js      # Фирменные цвета, скругления, тени
│   └── src/
│       ├── main.tsx
│       ├── App.tsx             # Роутинг, состояние онбординга
│       ├── api/client.ts       # HTTP-клиент с X-Telegram-Init-Data
│       ├── hooks/useTelegram.ts
│       ├── components/
│       │   ├── Layout.tsx      # Нижняя tab-панель
│       │   ├── TelegramGate.tsx # Заглушка для браузера
│       │   ├── Chip.tsx        # Универсальный чип
│       │   └── BenefitCard.tsx # Карточка бенефита
│       └── pages/
│           ├── OnboardingStep1.tsx
│           ├── OnboardingStep2.tsx
│           ├── OnboardingStep3.tsx
│           ├── Recommendations.tsx
│           └── Profile.tsx
├── requirements.txt
├── .env.example
├── README.md                   # Этот файл
└── ARCHITECTURE.md             # Описание архитектуры для защиты