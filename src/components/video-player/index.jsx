import React from "react";
export function VideoPlayer({src,className="",controls=true,muted=false,playsInline=true,preload="metadata",poster}){
 if(!src)return null;
 return <video className={className} src={src} controls={controls} muted={muted} playsInline={playsInline} preload={preload} poster={poster}/>;
}