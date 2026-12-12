import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export function ProfileEditDialog({ title, fields, onSave, onClose }) {
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog ref={dialog} onClose={onClose} className="workspace-panel profile-dialog" aria-labelledby="edit-profile-title">
      <header>
        <h2 id="edit-profile-title">{title}</h2>
        <button type="button" className="icon-button" aria-label="Close" onClick={() => dialog.current.close()}><X size={18} /></button>
      </header>
      <form onSubmit={(event) => {
        event.preventDefault();
        onSave(Object.fromEntries(new FormData(event.currentTarget)));
        dialog.current.close();
      }}>
        {fields.map(({ name, label, value, type, required }) => (
          <label key={name}>
            {label}
            {type === 'textarea'
              ? <textarea name={name} defaultValue={value} rows={4} required={required} />
              : <input name={name} defaultValue={value} type={type || 'text'} required={required} />}
          </label>
        ))}
        <footer>
          <button type="button" className="icon-button" onClick={() => dialog.current.close()}>Cancel</button>
          <button type="submit" className="solid-action">Save</button>
        </footer>
      </form>
    </dialog>
  );
}
