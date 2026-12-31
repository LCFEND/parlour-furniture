/** Used for empty pages, missing pages and other dead ends. Always offer a way forward. */
export default function Message({ title, children, action }) {
  return (
    <section className="message">
      <h1>{title}</h1>
      {children && <p>{children}</p>}
      {action}
    </section>
  );
}
