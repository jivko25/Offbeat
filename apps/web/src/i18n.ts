import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      title: "Offbeat",
      subtitle: "Find tracks by name and download via your private worker.",
      query: "Song or artist",
      search: "Search",
      download: "Download MP3",
      searching: "Searching…",
      noResults: "No results. Check YOUTUBE_API_KEY on the API.",
      progress: "{{status}} — {{progress}}%",
      legal:
        "YouTube metadata via API. Downloads use your private worker (yt-dlp), not an official YouTube export. You are responsible for content terms.",
      lang: "EN / BG",
    },
  },
  bg: {
    translation: {
      title: "Offbeat",
      subtitle: "Търси по име и сваляй през частния worker.",
      query: "Песен или изпълнител",
      search: "Търси",
      download: "Свали MP3",
      searching: "Търсене…",
      noResults: "Няма резултати. Провери YOUTUBE_API_KEY на API.",
      progress: "{{status}} — {{progress}}%",
      legal:
        "Метаданни от YouTube API. Тегленето е през частен worker (yt-dlp). Отговаряш за спазване на условията за съдържание.",
      lang: "EN / BG",
    },
  },
};

void i18n.use(initReactI18next).init({
  resources,
  lng: "bg",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

export default i18n;