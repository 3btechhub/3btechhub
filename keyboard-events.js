/* keyboard event delegation. */
export function registerKeyboardEvents(ctx) {
const { $, esc, get, set, go, api, header, records, collection, theme, auth, feedback, navigation, BASE, KEY, state, render, refreshShell } = ctx;
document.addEventListener("keydown",e=>{if(e.key==="Escape"){state.panel="";state.navOpen=false;header.setHeaderNotification(false);navigation.overlay();navigation.syncNavigationButton()}});
}
