(() => {
  const dictionaries = {
    en: { home: "Home", navigation: "Navigation" },
    bn: { home: "হোম", navigation: "নেভিগেশন" },
    ar: { home: "الرئيسية", navigation: "التنقل" }
  };
  const applyLanguage = (language) => {
    const selected = dictionaries[language] ? language : "en";
    document.documentElement.lang = selected;
    document.documentElement.dir = selected === "ar" ? "rtl" : "ltr";
    return selected;
  };
  window.ThreeBLanguage = {
    set: (language) => {
      const selected = applyLanguage(language);
      localStorage.setItem("3b-language", selected);
      return selected;
    },
    get: () => document.documentElement.lang || "en",
    translate: (key) => dictionaries[document.documentElement.lang]?.[key] || dictionaries.en[key] || key
  };
  applyLanguage(localStorage.getItem("3b-language") || "en");
})();
