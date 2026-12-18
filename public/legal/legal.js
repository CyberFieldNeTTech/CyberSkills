const requestedLanguage = new URLSearchParams(location.search).get('lang');
let savedLanguage;
try { savedLanguage = localStorage.getItem('cyberfield-language'); } catch { /* storage unavailable */ }
const selectedLanguage = requestedLanguage === 'uk' || requestedLanguage === 'en' ? requestedLanguage : savedLanguage;
const lang = selectedLanguage === 'uk' ? 'uk' : 'en';
document.documentElement.lang = lang;
document.querySelectorAll('[data-uk][data-en]').forEach(node => { node.textContent = node.dataset[lang]; });
document.querySelectorAll('.uk,.en').forEach(node => { node.hidden = !node.classList.contains(lang); });
document.title = document.querySelector('h1').textContent + ' | CyberField NeT';
