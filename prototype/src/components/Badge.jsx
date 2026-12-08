/** variant: green | outline | red | neutral | amber */
export default function Badge({ variant = 'green', dot = false, className = '', children, ...rest }) {
  return (
    <span className={`badge badge-${variant} ${className}`} {...rest}>
      {dot && <i className="badge-dot" />}
      {children}
    </span>
  );
}
