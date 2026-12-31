import { useId } from 'react';

/** Label, control, hint and error, wired together for screen readers and for voice. */
export default function Field({ label, error, hint, as: Control = 'input', children, ...props }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className="field">
      <label htmlFor={id}><span data-label>{label}</span></label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={note ? `${id}-note` : undefined} {...props}>{children}</Control>
      {note && <p id={`${id}-note`} className={error ? 'field__error' : 'field__hint'}>{note}</p>}
    </div>
  );
}
