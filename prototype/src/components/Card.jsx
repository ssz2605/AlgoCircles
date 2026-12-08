export default function Card({ as: Tag = 'div', className = '', hover = false, children, ...rest }) {
  return (
    <Tag className={`card ${hover ? 'card-hover' : ''} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
