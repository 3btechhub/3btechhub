import React,{useLayoutEffect} from "react";
import { HashRouter } from "react-router-dom";
import { ThemeProvider } from "../themes/theme-provider.jsx";
import { LanguageProvider } from "../services/language.js";
import { AppRoutes } from "./index.jsx";
import { ErrorBoundary } from "../components/error-handler/index.jsx";

function ReleaseBootSkeleton(){
  useLayoutEffect(()=>{
    const boot=document.getElementById("boot-skeleton");
    if(boot)boot.remove();
  },[]);
  return null;
}
export default function Root() {
  return <ErrorBoundary><ThemeProvider><LanguageProvider><HashRouter><ReleaseBootSkeleton/><AppRoutes /></HashRouter></LanguageProvider></ThemeProvider></ErrorBoundary>;
}
