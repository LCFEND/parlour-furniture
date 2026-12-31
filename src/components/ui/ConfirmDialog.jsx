import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ open, title, children, confirmLabel, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    if (open) ref.current.showModal();
    else ref.current.close();
  }, [open]);

  return (
    <dialog ref={ref} className="dialog" onCancel={onCancel} aria-label={title}>
      <h2>{title}</h2>
      <p>{children}</p>
      <div className="row">
        <button type="button" className="button button--danger" data-confirm onClick={onConfirm}>{confirmLabel}</button>
        <button type="button" className="button button--quiet" data-cancel onClick={onCancel}>Cancel</button>
      </div>
    </dialog>
  );
}
