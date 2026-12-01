import React,{createContext,useCallback,useContext,useState} from "react";
const FeedbackContext=createContext({feedback:null,setFeedback:()=>{},clearFeedback:()=>{}});
export function FeedbackProvider({children}){
 const[feedback,setFeedbackState]=useState(null);
 const setFeedback=useCallback((message,tone="info")=>setFeedbackState(message?{message:String(message),tone}:null),[]);
 const clearFeedback=useCallback(()=>setFeedbackState(null),[]);
 return React.createElement(FeedbackContext.Provider,{value:{feedback,setFeedback,clearFeedback}},children);
}
export const useFeedback=()=>useContext(FeedbackContext);