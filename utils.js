/* Shared DOM, escaping, local storage, and navigation utilities. */
export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const get = (k, d) => { try { return JSON.parse(localStorage.getItem("3btechhub:" + k)) ?? d; } catch { return d; } };
export const set = (k, v) => localStorage.setItem("3btechhub:" + k, JSON.stringify(v));
export function go(p) { location.hash = p; }
