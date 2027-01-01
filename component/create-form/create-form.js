// Create Form Component: field definitions and actions are supplied by each View.
export function slugify(value) {
  return String(value ?? "").toLowerCase()
    .replaceAll(" ", "-")
    .replace(/[^a-z0-9-]/g, "");
}

export function createForm(configuration = {}) {
  const config = configuration || {};
  const form = document.createElement("form");
  form.className = ["component--create-form", config.className || ""].filter(Boolean).join(" ");
  const fields = Array.isArray(config.fields) ? config.fields : [];
  const status = document.createElement("p");
  status.className = "create-form__status";
  status.setAttribute("role", "status");

  const ordered = fields.map((field, index) => ({field: field || {}, index})).sort((a,b) => {
    const rank = item => item.field.type === "slug"
      ? Math.max(0, fields.findIndex(f => f && f.name === item.field.sourceField)) - 0.5
      : item.index;
    return rank(a) - rank(b);
  });

  ordered.forEach(({field, index}) => {
    const name = String(field.name || "field-" + (index + 1));
    const type = String(field.type || "text").toLowerCase();
    const wrapper = document.createElement("div");
    wrapper.className = "create-form__field";
    wrapper.dataset.field = name;

    if (field.label) {
      const label = document.createElement("label");
      label.className = "create-form__label";
      label.htmlFor = "create-form-" + name;
      label.textContent = String(field.label);
      wrapper.append(label);
    }

    let control;
    if (type === "textarea") {
      control = document.createElement("textarea");
      control.rows = Number(field.rows) > 0 ? Number(field.rows) : 3;
    } else if (type === "checklist") {
      control = document.createElement("div");
      control.className = "create-form__checklist";
      control.dataset.checklist = "true";
      control.setAttribute("role", "group");
      control.setAttribute("aria-label", String(field.label || name));
      const selected = Array.isArray(field.value) ? field.value.map(String) : [];
      const addOption = option => {
        const item = option && typeof option === "object" ? option : {value: option, label: option};
        const value = String(item.value ?? "").trim();
        if (!value || [...control.querySelectorAll("input")].some(input => input.value === value)) return;
        const row = document.createElement("label");
        row.className = "create-form__check-option";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = value;
        checkbox.checked = Boolean(item.checked) || selected.includes(value);
        checkbox.className = "create-form__check-control";
        const text = document.createElement("span");
        text.textContent = String(item.label ?? value);
        row.append(checkbox, text);
        control.append(row);
      };
      (Array.isArray(field.options) ? field.options : []).forEach(addOption);
      selected.forEach(value => addOption({value, label:value, checked:true}));
      if (field.allowAddOption !== false) {
        const add = document.createElement("button");
        add.type = "button";
        add.className = "create-form__add-option";
        add.textContent = "Add Option";
        add.addEventListener("click", () => {
          const value = window.prompt("New option");
          if (!value || !value.trim()) return;
          addOption({value: value.trim(), label: value.trim(), checked: true});
        });
        control.append(add);
      }
      control._readValues = () => [...control.querySelectorAll("input[type=checkbox]:checked")].map(input => input.value);
    } else if (type === "select") {
      control = document.createElement("select");
      (field.options || []).forEach(item => {
        const option = document.createElement("option");
        option.value = String(typeof item === "object" ? item.value : item);
        option.textContent = String(typeof item === "object" ? (item.label ?? item.value) : item);
        control.append(option);
      });
    } else {
      control = document.createElement("input");
      control.type = ["text","email","password","number","tel","url","date","time","search"].includes(type) ? type : "text";
      if (type === "slug") wrapper.classList.add("create-form__slug");
    }
    control.id = "create-form-" + name;
    control.name = name;
    if (!control.classList.contains("create-form__checklist")) control.classList.add("create-form__control");
    if (field.placeholder) control.placeholder = String(field.placeholder);
    if (field.required) control.required = true;
    if (field.value !== undefined && type !== "checklist") control.value = String(field.value);
    if (typeof field.onInput === "function") control.addEventListener("input", event => field.onInput(event, form));
    if (typeof field.onChange === "function") control.addEventListener("change", event => field.onChange(event, form));
    wrapper.append(control);
    if (field.helpText) {
      const help = document.createElement("small");
      help.className = "create-form__help";
      help.textContent = String(field.helpText);
      wrapper.append(help);
    }
    form.append(wrapper);
  });

  fields.forEach(field => {
    if (!field || String(field.type).toLowerCase() !== "slug" || !field.sourceField) return;
    const slugControl = form.elements.namedItem(field.name);
    const sourceControl = form.elements.namedItem(field.sourceField);
    if (!slugControl || !sourceControl) return;
    let manual = Boolean(slugControl.value);
    const sync = () => { if (!manual) slugControl.value = slugify(sourceControl.value); };
    sync();
    sourceControl.addEventListener("input", sync);
    slugControl.addEventListener("input", () => {
      manual = true;
      slugControl.value = slugify(slugControl.value);
    });
  });

  if (!fields.length && config.emptyMessage) {
    const empty = document.createElement("p");
    empty.className = "create-form__empty";
    empty.textContent = String(config.emptyMessage);
    form.append(empty);
  }
  if (config.submitLabel) {
    const actions = document.createElement("div");
    actions.className = "create-form__actions";
    const submit = document.createElement("button");
    submit.type = "submit";
    submit.className = "create-form__submit";
    submit.textContent = String(config.submitLabel);
    actions.append(submit);
    if (config.resetLabel) {
      const reset = document.createElement("button");
      reset.type = "reset";
      reset.className = "create-form__reset";
      reset.textContent = String(config.resetLabel);
      actions.append(reset);
    }
    form.append(actions);
  }
  form.append(status);
  form.setStatus = message => { status.textContent = String(message || ""); };
  form.getValues = () => {
    const values = {};
    fields.forEach(field => {
      const name = String(field.name);
      const wrapper = form.querySelector('[data-field="' + CSS.escape(name) + '"]');
      const checklist = wrapper?.querySelector("[data-checklist=true]");
      const control = checklist || form.elements.namedItem(name);
      if (!control) return;
      values[name] = control.dataset.checklist === "true"
        ? control._readValues()
        : control.type === "checkbox" ? control.checked : control.value;
    });
    return values;
  };
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    try {
      await config.onSubmit?.(form.getValues(), event, form);
    } catch (error) {
      form.setStatus(error?.message || "Unable to save record.");
    }
  });
  return form;
}
