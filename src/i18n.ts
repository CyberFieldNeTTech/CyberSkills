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
  "awareness": {"label":"Кіберобізнаність","accentStart":"Хакери ","first":"— не у фільмах, вони поруч. Саме ","accentEnd":"ти можеш їх зупинити. ","last":"Ми дамо інструменти, практику і впевненість у кожному кроці."},
  "curriculum": {"title":"ПРОГРАМА КУРСУ","view":"ПЕРЕГЛЯНУТИ ТЕМИ","back":"НАЗАД ДО МОДУЛЯ","hint":"НАТИСНИ, ЩОБ ГОРТАТИ","previous":"Попередній модуль","next":"Наступний модуль","modules":{"1":{"title":"Основи кібербезпеки","description":"основи цифрової безпеки та принципи\nзахисту сучасних інформаційних систем","topics":["вступ до кібербезпеки та основні кіберзагрози","принципи роботи інтернету та комп’ютерних мереж","операційні системи, файли та права доступу","командний рядок Windows та Linux","практика: віртуальні машини та робота з Linux"]},"2":{"title":"Особиста кібербезпека","description":"захист персональних даних та акаунтів\nбезпека особистих цифрових пристроїв","topics":["персональні дані та цифровий слід","паролі, MFA та Passkeys","фішинг, соціальна інженерія та AI-шахрайство","захист пристроїв, мереж і резервне копіювання","практика: аналіз загроз і налаштування безпеки"]},"3":{"title":"Мережева безпека","description":"принципи роботи комп’ютерних мереж\nта інструменти їх цифрового захисту","topics":["мережеві протоколи, порти та служби","криптографія та цифрові підписи","мережеві атаки та виявлення загроз","Firewall та захист мережевого трафіку","практика: робота з Wireshark та Nmap"]},"4":{"title":"Кібератаки та вразливості","description":"аналіз кіберзагроз та вразливостей\nвивчення методів етичного хакінгу","topics":["Malware, Ransomware, DDoS та ботнети","вразливості програмного забезпечення та CVE","основи Ethical Hacking та Penetration Testing","OWASP Top 10, SQL Injection та XSS","практика: аналіз вразливостей у навчальній лабораторії"]},"5":{"title":"Корпоративна безпека","description":"сучасні технології захисту бізнесу\nта безпека корпоративних ресурсів","topics":["штучний інтелект: можливості, загрози та безпека","Cloud Security та керування доступом (IAM)","Zero Trust та захист корпоративних даних","кібергігієна та реагування на інциденти","практика: аудит і розробка політики кібербезпеки"]},"6":{"title":"Практична кібербезпека","description":"практичний аналіз кіберінцидентів\nта реалізація фінального проєкту","topics":["основи SOC та моніторинг подій у SIEM","Threat Intelligence та OSINT","аналіз кіберінцидентів і план реагування","командний Cybersecurity Challenge","підготовка та захист фінального проєкту"]}}},
  "audience": {"title":"Ми говоримо саме про тебе","beginner":{"title":"Новачок","description":"Без технічної бази?\n\nОпануєш основи сучасної кібербезпеки з нуля\nта здобудеш навички захисту цифрових систем."},"career":{"title":"Зміна кар’єри","description":"Потрібна нова сфера?\n\nЗдобудеш практичні навички для зміни кар’єри\nта зробиш перші кроки у сфері кібербезпеки."},"young":{"title":"Молодий профі","description":"Уже в технологіях чи мережах?\n\nПоглибиш свої знання у сфері кібербезпеки\nта вдосконалиш навички цифрового захисту."},"military":{"title":"Військовий","description":"Після служби?\n\nОпануєш сучасну професію у сфері кібербезпеки\nта здобудеш навички для цивільної кар’єри."},"entrepreneur":{"title":"Підприємець","description":"Хвилюєшся за дані компанії?\n\nНавчишся визначати цифрові ризики бізнесу\nта будувати систему захисту своєї компанії."}},
  "benefits": {"label":"Переваги курсу","lessons":"занять","modules":"модулів","practice":"практика,\nа не книжки","cases":"розбір\nкейсів","access":"доступ до курсу","year":"рік","career":"кар’єрний\nсупровід","jobs":"доступ до\nвакансій","project":"фінальний\nпроєкт","mentor":"менторська\nпідтримка","community":"експертна\nспільнота"},
  "whyCourse": {"title":"Чому цей курс","practice":{"title":"Реальна практика","description":"Практикуєш реальні атаки\nта методи кіберзахисту."},"interview":{"title":"Готовність до співбесіди","description":"Готуєшся до співбесіди\nна практичних завданнях."},"methods":{"title":"Актуальні методи","description":"Вивчаєш сучасні методи\nта актуальні технології."}},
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
  "awareness": {"label":"Cyber awareness","accentStart":"Hackers ","first":"aren’t just in movies — they are all around us. ","accentEnd":"You can stop them. ","last":"We’ll give you the tools, practice and confidence at every step."},
  "curriculum": {"title":"COURSE PROGRAM","view":"VIEW TOPICS","back":"BACK TO MODULE","hint":"CLICK TO BROWSE","previous":"Previous module","next":"Next module","modules":{"1":{"title":"Cybersecurity basics","description":"digital security fundamentals\nand information system protection","topics":["introduction to cybersecurity and key threats","how the internet and computer networks work","operating systems, files and access rights","Windows and Linux command line","practice: virtual machines and Linux"]},"2":{"title":"Personal cybersecurity","description":"protecting personal data and accounts\nand securing personal digital devices","topics":["personal data and digital footprint","passwords, MFA and passkeys","phishing, social engineering and AI scams","device and network protection, backups","practice: threat analysis and security setup"]},"3":{"title":"Network security","description":"how computer networks operate\nand tools for their digital protection","topics":["network protocols, ports and services","cryptography and digital signatures","network attacks and threat detection","firewalls and network traffic protection","practice: Wireshark and Nmap"]},"4":{"title":"Attacks and vulnerabilities","description":"cyber threats and vulnerabilities\nand methods of ethical hacking","topics":["malware, ransomware, DDoS and botnets","software vulnerabilities and CVE","ethical hacking and penetration testing basics","OWASP Top 10, SQL injection and XSS","practice: vulnerability analysis in a training lab"]},"5":{"title":"Corporate security","description":"modern business protection technologies\nand securing corporate resources","topics":["AI: opportunities, threats and security","cloud security and access management (IAM)","Zero Trust and corporate data protection","cyber hygiene and incident response","practice: audit and cybersecurity policy design"]},"6":{"title":"Applied cybersecurity","description":"practical analysis of cyber incidents\nand completion of a final project","topics":["SOC basics and SIEM event monitoring","threat intelligence and OSINT","cyber incident analysis and response planning","team cybersecurity challenge","preparing and presenting the final project"]}}},
  "audience": {"title":"We’re talking about you","beginner":{"title":"Beginner","description":"No technical background?\n\nLearn cybersecurity from scratch\nand gain practical digital defence skills."},"career":{"title":"Career change","description":"Looking for a new career?\n\nBuild practical cybersecurity skills\nand take your first steps in a new field."},"young":{"title":"Young pro","description":"Already working in tech?\n\nDeepen your cybersecurity knowledge\nand strengthen your digital defence skills."},"military":{"title":"Veteran","description":"Returning to civilian life?\n\nLearn modern cybersecurity skills\nand prepare for a new civilian career."},"entrepreneur":{"title":"Entrepreneur","description":"Concerned about business data?\n\nIdentify digital risks to your business\nand build an effective protection system."}},
  "benefits": {"label":"Course benefits","lessons":"lessons","modules":"modules","practice":"hands-on,\nnot textbooks","cases":"case\nstudies","access":"course access","year":"year","career":"career\nsupport","jobs":"access to\njob openings","project":"final\nproject","mentor":"mentor\nsupport","community":"expert\ncommunity"},
  "whyCourse": {"title":"Why this course","practice":{"title":"Real-world practice","description":"Practise real-world attacks\nand cyber defence methods."},"interview":{"title":"Interview readiness","description":"Prepare for interviews\nwith hands-on challenges."},"methods":{"title":"Current methods","description":"Explore modern methods\nand current technologies."}},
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
