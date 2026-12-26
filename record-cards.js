/* Product SVG registry and reusable record-card renderer. */
export function createRecordCards({ esc, icon }) {
  const PRODUCT_ICONS={
"Television":'<rect x="7" y="12" width="50" height="34" rx="4"/><path d="m23 54 4-8m14 8-4-8M18 54h28M15 19h34v20H15z"/>',
"TV Wall Mount":'<rect x="8" y="8" width="42" height="29" rx="3"/><path d="M50 22h6v21H35l-5 7m5-7-5-7m5 7h-9"/>',
"TV Stand":'<rect x="10" y="5" width="44" height="29" rx="3"/><path d="M32 34v8M12 43h40v13H12zM20 48h8m8 0h8M18 56v3m28-3v3"/>',
"TV Remote":'<rect x="20" y="4" width="24" height="56" rx="8"/><circle cx="32" cy="15" r="4"/><circle cx="26" cy="28" r="2"/><circle cx="38" cy="28" r="2"/><circle cx="26" cy="37" r="2"/><circle cx="38" cy="37" r="2"/><path d="M27 48h10"/>',
"TV LED":'<rect x="6" y="10" width="52" height="38" rx="4"/><path d="M13 17h38v24H13zM19 55h26M25 48v7m14-7v7m-18-26 7-6 6 8 6-5 5 6"/>',
"Remote Battery":'<rect x="13" y="12" width="38" height="42" rx="5"/><path d="M25 7h14v5H25zM32 20l-7 13h7l-2 10 9-15h-7z"/>',
"Phone":'<rect x="17" y="4" width="30" height="56" rx="7"/><path d="M22 12h20v36H22zM28 8h8"/><circle cx="32" cy="54" r="1.5"/>',
"Phone Display":'<rect x="13" y="6" width="38" height="52" rx="4"/><path d="M19 13h26v38H19zM26 9h12m-13 29 7-8 6 5 4-6"/>',
"Phone Battery":'<rect x="11" y="16" width="42" height="34" rx="5"/><path d="M25 10h14v6H25zM34 21 24 35h9l-3 10 11-16h-9z"/>',
"Phone Charger":'<rect x="18" y="20" width="28" height="27" rx="5"/><path d="M25 20V9m14 11V9M32 28l-6 9h7l-2 7 8-11h-7zM32 47v8"/>',
"Phone Cover":'<rect x="15" y="4" width="34" height="56" rx="9"/><rect x="20" y="11" width="24" height="39" rx="4"/><circle cx="32" cy="55" r="1.5"/>',
"Display Protector":'<path d="M19 5h26l5 8v38l-5 8H19l-5-8V13zM23 14h18v35H23zM8 18l5-5m38 38 5-5m-27-7 7-8 6 5 4-6"/>',
"Earphone":'<path d="M12 34V26a20 20 0 0 1 40 0v8"/><rect x="9" y="31" width="12" height="19" rx="5"/><rect x="43" y="31" width="12" height="19" rx="5"/><path d="M49 50v4a5 5 0 0 1-5 5H32"/>',
"Satellite Dish":'<path d="M10 18a28 28 0 0 0 36 36L10 18zm7 7 25 25M39 17l8-8m-4 0h8v8M32 42l12-12 6 6-12 12M37 53h16"/>',
"Satellite Receiver":'<rect x="6" y="18" width="52" height="32" rx="5"/><rect x="12" y="25" width="20" height="18" rx="2"/><circle cx="45" cy="34" r="3"/><path d="M39 43h12M18 13q7-7 14 0M22 9q3-3 6 0"/>',
"Receiver Charger":'<rect x="16" y="18" width="32" height="30" rx="5"/><path d="M25 18V8m14 10V8M32 25l-7 11h8l-2 8 10-14h-8zM32 48v8"/>',
"Satellite LNB":'<path d="m8 10 19 19m-8-23L4 21m18-15-8 8m11 14 12 12m-5-17 12 12-9 9-12-12z"/><rect x="36" y="36" width="17" height="13" rx="3"/><path d="M44 49v9m-7 0h14"/>',
"Receiver Remote":'<rect x="21" y="4" width="22" height="56" rx="7"/><circle cx="32" cy="15" r="4"/><path d="M27 27h10m-10 7h10m-10 7h10m-7 8h4"/>',
"Coaxial Cable":'<path d="M10 20c0-8 12-8 12 0v24c0 8 12 8 12 0V20c0-8 12-8 12 0v24M8 14h8v12H8zm36 24h8v12h-8zM10 14V9m4 5V9m32 41v5m4-5v5"/>',
"HDMI Cable":'<path d="M12 18h12v13H12zM40 33h12v13H40zM24 24c17 0 2 20 16 20M15 18v-5m6 5v-5m22 33v5m6-5v5m-28-20v5m22-13h6"/>'
};
  function rowCards(k,a){return a.length?'<div class="record-grid">'+a.map(x=>'<button class="record-card" data-detail="'+k+'" data-id="'+esc(x.id)+'"><span class="record-symbol">'+(k==="product"?'<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+(x.icon?'<image href="'+esc(x.icon)+'" x="7" y="7" width="50" height="50" preserveAspectRatio="xMidYMid meet"/>':(PRODUCT_ICONS[x.name]||'<rect x="10" y="10" width="44" height="44" rx="7"/>'))+'</g></svg>':k==="gallery"&&x.file&&["images","icons"].includes(x.collection)?'<img class="gallery-thumb" src="'+esc(x.file)+'" alt="" loading="lazy">':k==="gallery"?icon(x.collection==="videos"?"video":x.collection==="files"?"file":"image"):k==="service"?icon(({Buy:"cart",Sell:"wallet",Repair:"wrench","Home Delivery":"delivery"})[x.name]||"service"):k==="technician"?icon("technician"):k==="workshop"?icon("workshop"):icon("page"))+'</span><strong>'+esc(x.name||x.title||"Untitled")+'</strong><small>'+esc(x.description||x.category||x.specialty||"")+'</small></button>').join("")+'</div>':'<p class="empty">No records available.</p>'}
  return rowCards;
}
