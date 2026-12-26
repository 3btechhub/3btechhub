const escapeHTML=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));

/**
 * Document Title Component
 * Owns only the presentation of the active View's name.
 * The caller supplies the active View; Areas decide where to place this output.
 */
export function renderDocumentTitle(activeView){
  const viewName=Array.isArray(activeView)?activeView[0]:activeView?.name;
  return '<span class="document-title">'+escapeHTML(viewName||"")+'</span>';
}
