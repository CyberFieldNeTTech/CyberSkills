import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

let initialLanguage = 'uk';
try { if (localStorage.getItem('cyberfield-language') === 'en') initialLanguage = 'en'; } catch { /* storage unavailable */ }

const syncLanguage = (language: string) => {
  const value = language === 'en' ? 'en' : 'uk';
  document.documentElement.lang = value;
  try { localStorage.setItem('cyberfield-language', value); } catch { /* storage unavailable */ }
};

void i18n.use(initReactI18next).init({
  resources: { uk: { translation: {
  "benefits": {"label":"Переваги курсу","lessons":"занять","modules":"модулів","practice":"практика,\nа не книжки","cases":"розбір\nкейсів","access":"доступ до\nкурсу 1 рік","career":"кар’єрний\nсупровід","jobs":"доступ до\nвакансій","project":"фінальний\nпроєкт","mentor":"менторська\nпідтримка","community":"експертна\nспільнота"},
  "whyCourse": {"title":"ЧОМУ ЦЕЙ КУРС","practice":{"title":"Реальна практика","description":"Практикуєш реальні атаки\nта методи кіберзахисту."},"interview":{"title":"Готовність до співбесіди","description":"Готуєшся до співбесіди\nна практичних завданнях."},"methods":{"title":"Актуальні методики","description":"Вивчаєш сучасні методи\nта актуальні технології."}},
  "menu": "МЕНЮ",
  "close": "ЗАКРИТИ",
  "security": "Захисти своє цифрове майбутнє",
  "course": "онлайн-курс",
  "courseTail": "з кібербезпеки",
  "booking": "забронювати місце",
  "bookingHint": "Бронювання буде доступне після підключення форми",
  "play": "Відтворити відео",
  "pause": "Призупинити відео",
  "navigation": "Головне меню",
  "sections": "Розділи курсу",
  "language": "Мова сайту",
  "loading": "Завантаження CyberField NeT",
  "nav": {
    "about": "Про курс",
    "audience": "Для кого",
    "curriculum": "Програма",
    "format": "Як навчаємо",
    "outcomes": "Твій апгрейд",
    "instructor": "Експерт",
    "pricing": "Тарифи",
    "faq": "FAQ"
  }
} }, en: { translation: {
  "benefits": {"label":"Course benefits","lessons":"lessons","modules":"modules","practice":"hands-on,\nnot textbooks","cases":"case\nstudies","access":"1 year of\ncourse access","career":"career\nsupport","jobs":"access to\njob openings","project":"final\nproject","mentor":"mentor\nsupport","community":"expert\ncommunity"},
  "whyCourse": {"title":"WHY THIS COURSE","practice":{"title":"Real-world practice","description":"Practise real-world attacks\nand cyber defence methods."},"interview":{"title":"Interview readiness","description":"Prepare for interviews\nwith hands-on challenges."},"methods":{"title":"Current methodologies","description":"Explore modern methods\nand current technologies."}},
  "menu": "MENU",
  "close": "CLOSE",
  "security": "Protect your digital future",
  "course": "online course",
  "courseTail": "cybersecurity",
  "booking": "reserve your spot",
  "bookingHint": "Booking will be available once the form is connected",
  "play": "Play video",
  "pause": "Pause video",
  "navigation": "Main menu",
  "sections": "Course sections",
  "language": "Website language",
  "loading": "Loading CyberField NeT",
  "nav": {
    "about": "About",
    "audience": "Who it's for",
    "curriculum": "Curriculum",
    "format": "How we teach",
    "outcomes": "Your upgrade",
    "instructor": "Expert",
    "pricing": "Pricing",
    "faq": "FAQ"
  }
} } },
  lng: initialLanguage,
  fallbackLng: 'uk',
  supportedLngs: ['uk', 'en'],
  interpolation: { escapeValue: false },
});
syncLanguage(initialLanguage);
i18n.on('languageChanged', syncLanguage);
export default i18n;
