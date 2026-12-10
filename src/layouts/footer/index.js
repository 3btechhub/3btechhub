export function renderFooter({homeLabel,profileLabel,navigationLabel,menuOpen}){
  return `<footer class="footer-area" aria-label="Footer"><button class="icon-button" data-route="" aria-label="${homeLabel}">⌂</button><button class="icon-button" data-action="profile" aria-label="${profileLabel}">◉</button><button class="icon-button" data-action="toggle-menu" aria-label="${navigationLabel}" aria-expanded="${menuOpen}">${menuOpen?'×':'☰'}</button></footer>`;
}
