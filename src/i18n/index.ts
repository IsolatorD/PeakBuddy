import * as Localization from 'expo-localization';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './en';
import { es } from './es';

const deviceLang = Localization.getLocales()[0]?.languageCode?.toLowerCase();
const initialLang = deviceLang === 'en' ? 'en' : 'es';

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      es: { translation: es },
      en: { translation: en },
    },
    lng: initialLang,
    fallbackLng: 'es',
    interpolation: {
      escapeValue: false,
    },
  });
}

export type AppLanguage = 'es' | 'en';

export function setAppLanguage(lang: AppLanguage) {
  return i18n.changeLanguage(lang);
}

export default i18n;
