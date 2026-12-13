"""
Сидирование БД: 15 бенефитов с категориями, тегами и демографическими ограничениями.
Вызывается автоматически при старте приложения, если таблица benefits пуста.
"""
from __future__ import annotations

from sqlalchemy.orm import Session

from models import Benefit


SEED_BENEFITS: list[dict] = [
    {
        "emoji": "🏋️", "title": "Абонемент в World Class",
        "category": "Спорт",
        "description": "Безлимитный доступ к фитнес-клубу, бассейну и групповым занятиям.",
        "tags": ["спорт", "здоровье"],
        "min_age": 18, "max_age": 60, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🦷", "title": "ДМС со стоматологией",
        "category": "Здоровье",
        "description": "Полис добровольного медицинского страхования с расширенной стоматологией.",
        "tags": ["здоровье", "семья"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🎓", "title": "Курс Coursera Plus",
        "category": "Обучение",
        "description": "Годовой доступ к тысячам курсов от ведущих университетов мира.",
        "tags": ["обучение", "карьера", "технологии"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🏕️", "title": "Детский лагерь летом",
        "category": "Семья",
        "description": "Компенсация путёвки в детский лагерь на летние каникулы.",
        "tags": ["семья", "путешествия"],
        "min_age": 22, "max_age": 55, "requires_children": True, "gender_preference": None,
    },
    {
        "emoji": "💆", "title": "Массаж в офисе",
        "category": "Здоровье",
        "description": "20-минутный сеанс релакс-массажа прямо в офисе раз в неделю.",
        "tags": ["здоровье"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🧘", "title": "Йога-студия Prana",
        "category": "Спорт",
        "description": "Абонемент на групповые занятия йогой в партнёрской студии.",
        "tags": ["спорт", "здоровье"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": "F",
    },
    {
        "emoji": "📱", "title": "Скидка на смартфоны",
        "category": "Финансы",
        "description": "Корпоративная скидка 15% на смартфоны у партнёров.",
        "tags": ["технологии"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "♨️", "title": "SPA-уикенд в Подмосковье",
        "category": "Досуг",
        "description": "Сертификат на уикенд в SPA-отеле для восстановления сил.",
        "tags": ["здоровье", "путешествия"],
        "min_age": 22, "max_age": 60, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🧠", "title": "Корпоративный психолог",
        "category": "Здоровье",
        "description": "Конфиденциальные консультации психолога — до 6 сессий в год.",
        "tags": ["здоровье", "карьера"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🇬🇧", "title": "Оплата английского языка",
        "category": "Обучение",
        "description": "Компания оплачивает до 80% стоимости курсов английского.",
        "tags": ["обучение", "карьера"],
        "min_age": 18, "max_age": 60, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🥗", "title": "Компенсация питания",
        "category": "Финансы",
        "description": "Ежемесячная компенсация обедов до 5 000 ₽.",
        "tags": ["здоровье"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🎭", "title": "Билеты в театр и кино",
        "category": "Досуг",
        "description": "Квартальная компенсация культурного досуга до 3 000 ₽.",
        "tags": ["творчество", "чтение"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "📚", "title": "Книжный сервис (Литрес)",
        "category": "Досуг",
        "description": "Корпоративная подписка на Литрес: бизнес, нон-фикшн, художка.",
        "tags": ["чтение", "обучение"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "💪", "title": "Фитнес-кэшбэк",
        "category": "Спорт",
        "description": "Возврат до 3 000 ₽ в месяц за любые спортивные активности.",
        "tags": ["спорт", "здоровье"],
        "min_age": 18, "max_age": 60, "requires_children": False, "gender_preference": None,
    },
    {
        "emoji": "🏞️", "title": "Корпоративный ретрит",
        "category": "Досуг",
        "description": "Ежегодный выезд команды на природу: тимбилдинг + отдых.",
        "tags": ["путешествия", "карьера"],
        "min_age": 18, "max_age": 65, "requires_children": False, "gender_preference": None,
    },
]


def seed_benefits(db: Session) -> None:
    """Заполняет таблицу benefits, если она пуста."""
    existing = db.query(Benefit).count()
    if existing > 0:
        return
    for item in SEED_BENEFITS:
        db.add(Benefit(**item))
    db.commit()