export function renderNavigationPreferencesSection({getEffectiveColorMode}) {
 const mode=getEffectiveColorMode(),label=mode.charAt(0).toUpperCase()+mode.slice(1);
 return `<div class="navigation-section navigation-preferences-section"><button class="color-mode-toggle" id="color-mode-toggle" type="button" aria-label="Color mode: ${label}. Activate to switch to the other mode">Color: ${label}</button></div>`;
}