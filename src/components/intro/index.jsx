import React from "react";
import {useLanguage} from "../../services/language.js";

export function Intro(){
 const {t}=useLanguage();
 return <section className="home-intro home-intro-premium" aria-label="Intro">
  <div className="home-intro-copy">
   <h1><span className="home-intro-brand-mark">3B</span><span className="home-intro-brand-name">TECH HUB</span></h1>
   <span className="home-intro-rule" aria-hidden="true"/>
   <p className="home-intro-tagline">{t("Technology Services & Marketplace")}</p>
  </div>
 </section>;
}
