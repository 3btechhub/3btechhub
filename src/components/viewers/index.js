export function renderIntroViewer({title,intro,escapeText}){
  return `<section class="surface intro-preview" style="text-align:center;padding:clamp(2rem,8vw,4rem) 1.2rem"><div class="intro-mark" aria-hidden="true">3B</div><h1 class="intro-title">${escapeText(title||'3B TECH HUB')}</h1>${intro?`<p class="intro-description">${escapeText(intro)}</p>`:''}</section>`;
}