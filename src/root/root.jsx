import React,{useLayoutEffect} from "react";
import { HashRouter } from "react-router-dom";
import { ThemeProvider } from "../themes/theme-provider.jsx";
import { LanguageProvider } from "../services/language.js";
import { FeedbackProvider } from "../services/feedback.js";
import { AppRoutes } from "./index.jsx";
import { ErrorBoundary } from "../components/error-handler/index.jsx";

function ReleaseBootSkeleton(){
  useLayoutEffect(()=>{
    document.getElementById("boot-skeleton")?.remove();
  },[]);
  return null;
}

export default function Root() {
  return <ErrorBoundary><FeedbackProvider><ThemeProvider><LanguageProvider><HashRouter><ReleaseBootSkeleton/><AppRoutes /></HashRouter></LanguageProvider></ThemeProvider></FeedbackProvider></ErrorBoundary>;
}
