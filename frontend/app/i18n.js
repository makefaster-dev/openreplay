import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

// The default/fallback catalog stays bundled so first render never waits on
// a translation fetch; every other catalog is loaded on demand.
import en from './locales/en.json';

const localeLoaders = {
  es: () => import('./locales/es.json'),
  fr: () => import('./locales/fr.json'),
  ko: () => import('./locales/ko.json'),
  ru: () => import('./locales/ru.json'),
  zh: () => import('./locales/zh.json'),
};

async function loadLocale(lng) {
  const base = (lng || '').split('-')[0];
  const load = localeLoaders[base];
  if (!load || i18n.hasResourceBundle(base, 'translation')) return;
  const mod = await load();
  i18n.addResourceBundle(base, 'translation', mod.default || mod, true, true);
  if (i18n.language && i18n.language.split('-')[0] === base) {
    // Re-apply the active language so mounted components pick up the catalog.
    await i18n.changeLanguage(i18n.language);
  }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
    },
    lng: localStorage.getItem('i18nextLng') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

void loadLocale(i18n.language);

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('i18nextLng', lng);
  void loadLocale(lng);
});

i18n.on('missingKey', (_lngs, ns, key) => {
  console.warn(`⚠️  ${ns}:${key} is missing`);
});

export default i18n;
