// Brand Logo Component: display the actual image logo or the configured fallback icon.
const fallbackIconUrl = new URL("../../icon/brand-logo/brand-logo.svg", import.meta.url).href;

export function createBrandLogo(imageUrl, alt = "Brand Logo") {
  const root=document.createElement("span");
  root.className="component--brand-logo";
  root.dataset.brandLogo="";
  root.setAttribute("role","img");
  root.setAttribute("aria-label",alt);

  const fallback=document.createElementNS("http://www.w3.org/2000/svg","svg");
  fallback.classList.add("component--brand-logo__fallback");
  fallback.setAttribute("viewBox","0 0 24 24");
  fallback.setAttribute("aria-hidden","true");
  const use=document.createElementNS("http://www.w3.org/2000/svg","use");
  use.setAttribute("href",fallbackIconUrl+"#brand-logo");
  fallback.append(use);

  const image=document.createElement("img");
  image.className="component--brand-logo__image";
  image.alt=alt;
  image.hidden=true;
  root.append(image,fallback);

  let requestId=0;
  const showFallback=()=>{root.dataset.logoState="fallback";image.hidden=true;fallback.hidden=false;};
  const showImage=()=>{root.dataset.logoState="image";image.hidden=false;fallback.hidden=true;};
  const updateImage=url=>{
    const current=++requestId;
    image.onload=()=>{if(current===requestId)showImage();};
    image.onerror=()=>{if(current===requestId)showFallback();};
    if(!url){image.removeAttribute("src");showFallback();return;}
    showFallback();
    image.src=String(url);
    if(image.complete){if(image.naturalWidth>0)showImage();else showFallback();}
  };
  root.updateImage=updateImage;
  updateImage(imageUrl);
  return root;
}

window.addEventListener("brand-logo:update", event => {
  const logo=document.querySelector("[data-brand-logo]");
  if(!logo)return;
  const image=logo.querySelector("img");
  const fallback=logo.querySelector("svg");
  if(!image||!fallback)return;
  const imageUrl=event.detail?.imageUrl;
  const showFallback=()=>{logo.dataset.logoState="fallback";image.hidden=true;fallback.hidden=false;};
  if(!imageUrl){image.removeAttribute("src");showFallback();return;}
  showFallback();
  image.onload=()=>{logo.dataset.logoState="image";image.hidden=false;fallback.hidden=true;};
  image.onerror=showFallback;
  image.src=String(imageUrl);
});
