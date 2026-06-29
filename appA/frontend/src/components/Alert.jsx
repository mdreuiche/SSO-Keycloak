export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${type}`}>
      <span>{type === 'success' ? '✅' : '⚠️'}</span>
      <span>{children}</span>
    </div>
  );
}
