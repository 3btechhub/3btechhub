export function renderVisibilityChecklist({label,name,items,selected=[],escapeText,description}){
  const selectedValues=new Set(selected||[]);
  const checks=(items||[]).map(item=>`<label class="check-item"><input type="checkbox" name="${escapeText(name)}" value="${escapeText(item.value)}" ${selectedValues.has(item.value)?'checked':''}><span>${escapeText(item.label)}</span></label>`).join('');
  return `<fieldset class="field visibility-checklist"><legend>${escapeText(label)}</legend><div class="checklist-items">${checks}</div>${description?`<small class="muted">${escapeText(description)}</small>`:''}</fieldset>`;
}