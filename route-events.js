/* hash event delegation. */
export function registerHashEvents(ctx) {
const { $, esc, get, set, go, api, header, records, collection, theme, auth, feedback, navigation, BASE, KEY, state, render, refreshShell } = ctx;
window.addEventListener("hashchange",()=>{state.panel="";state.navOpen=false;header.setHeaderNotification(false);navigation.overlay();navigation.syncNavigationButton();header.updateHeaderTitle();render()});
}
