import React,{createContext,useContext,useEffect,useState} from "react";
import { watchColorScheme } from "../components/device-preference-collector/index.js";
const ThemeContext=createContext({variant:"light"});
function getInitialVariant(){if(typeof window==="undefined"||typeof window.matchMedia!=="function")return "light";return window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}
export function ThemeProvider({children}){const[variant,setVariant]=useState(getInitialVariant);useEffect(()=>watchColorScheme(setVariant),[]);useEffect(()=>{document.documentElement.dataset.theme=variant;},[variant]);return <ThemeContext.Provider value={{variant}}>{children}</ThemeContext.Provider>;}
export const useTheme=()=>useContext(ThemeContext);
