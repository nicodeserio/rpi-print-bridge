import React, { createContext, useContext, useEffect, useState } from "react";

const LANG_KEY = "delfino_lang";

const LangContext = createContext({ lang: "it", setLang: () => {} });

export function LangProvider({ children }) {
  const [lang, setLangState] = useState("it");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored && ["it", "en", "de"].includes(stored)) setLangState(stored);
    } catch {}
  }, []);

  const setLang = (l) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {}
  };

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export function useLang() {
  return useContext(LangContext);
}
