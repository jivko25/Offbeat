import * as Localization from "expo-localization";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import bg from "./locales/bg.json";
import en from "./locales/en.json";

const deviceLng = Localization.getLocales()[0]?.languageCode ?? "en";

void i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, bg: { translation: bg } },
  lng: deviceLng === "bg" ? "bg" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;