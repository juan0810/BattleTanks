export interface TextPromptOptions {
  title: string;
  /** Texto inicial del campo. */
  value?: string;
  /** `true` para `<textarea>`; `false` u omitido para `<input>`. */
  multiline?: boolean;
  /** Si es `false`, el campo es de solo lectura (para mostrar el JSON exportado). */
  editable?: boolean;
  confirmLabel?: string;
}

const DIALOG_STYLE = `
dialog[data-editor-dialog] {
  background: #101010;
  color: #ffffff;
  border: 2px solid #e8c020;
  padding: 12px;
  font-family: monospace;
  font-size: 14px;
  min-width: 280px;
  max-width: 90vw;
  text-align: left;
}
dialog[data-editor-dialog]::backdrop { background: rgba(0, 0, 0, 0.6); }
dialog[data-editor-dialog] h2 { margin: 0 0 8px; font-size: 14px; color: #e8c020; }
dialog[data-editor-dialog] form { display: flex; flex-direction: column; gap: 8px; }
dialog[data-editor-dialog] input,
dialog[data-editor-dialog] textarea {
  font: inherit;
  color: #ffffff;
  background: #000000;
  border: 1px solid #808080;
  padding: 6px;
  box-sizing: border-box;
  width: 100%;
}
dialog[data-editor-dialog] input { text-transform: uppercase; }
dialog[data-editor-dialog] textarea { resize: vertical; }
dialog[data-editor-dialog] .bt-actions { display: flex; justify-content: flex-end; gap: 8px; }
dialog[data-editor-dialog] .bt-actions button { text-align: center; }
dialog[data-editor-dialog] .bt-list { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; max-height: 60vh; overflow: auto; }
dialog[data-editor-dialog] button {
  font: inherit;
  color: #ffffff;
  background: #202020;
  border: 1px solid #e8c020;
  padding: 6px 10px;
  cursor: pointer;
  text-align: left;
}
dialog[data-editor-dialog] button:hover { background: #303030; }
`;

/** Crea un `<dialog>` modal con los estilos del editor y lo añade al body. */
function openDialog(): HTMLDialogElement {
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-editor-dialog', '');
  const style = document.createElement('style');
  style.textContent = DIALOG_STYLE;
  dialog.appendChild(style);
  document.body.appendChild(dialog);
  return dialog;
}

/**
 * Abre un `<dialog>` modal con un campo de texto.
 * Resuelve con el texto recortado (trim) al confirmar, o `null` si se cancela o se pulsa Esc.
 */
export function promptText(options: TextPromptOptions): Promise<string | null> {
  return new Promise((resolve) => {
    const dialog = openDialog();
    const form = document.createElement('form');
    form.method = 'dialog';

    const heading = document.createElement('h2');
    heading.textContent = options.title;
    form.appendChild(heading);

    const field = options.multiline ? document.createElement('textarea') : document.createElement('input');
    if (field instanceof HTMLTextAreaElement) field.rows = 10;
    else field.type = 'text';
    field.value = options.value ?? '';
    if (options.editable === false) field.readOnly = true;
    form.appendChild(field);

    const actions = document.createElement('div');
    actions.className = 'bt-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'Cancelar';
    const confirm = document.createElement('button');
    confirm.type = 'submit';
    confirm.textContent = options.confirmLabel ?? 'Aceptar';
    actions.append(cancel, confirm);
    form.appendChild(actions);
    dialog.appendChild(form);

    let settled = false;
    const finish = (value: string | null): void => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(value);
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      finish(field.value.trim());
    });
    cancel.addEventListener('click', () => finish(null));
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finish(null);
    });
    dialog.addEventListener('close', () => finish(null));

    dialog.showModal();
    field.focus();
  });
}

/**
 * Abre un `<dialog>` modal con una lista de opciones (una por elemento).
 * Resuelve con el elemento elegido o `null` si se cancela o se pulsa Esc.
 * Con `items` vacío resuelve `null` sin abrir nada.
 */
export function promptChoice(title: string, items: readonly string[]): Promise<string | null> {
  if (items.length === 0) return Promise.resolve(null);
  return new Promise((resolve) => {
    const dialog = openDialog();
    const heading = document.createElement('h2');
    heading.textContent = title;
    dialog.appendChild(heading);

    const list = document.createElement('div');
    list.className = 'bt-list';
    dialog.appendChild(list);

    let settled = false;
    const finish = (value: string | null): void => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(value);
    };

    for (const item of items) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item;
      button.addEventListener('click', () => finish(item));
      list.appendChild(button);
    }
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      finish(null);
    });
    dialog.addEventListener('close', () => finish(null));

    dialog.showModal();
  });
}

/** Copia `text` al portapapeles; devuelve `false` si el navegador lo deniega. Nunca lanza. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
