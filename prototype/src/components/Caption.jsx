export default function Caption({ children }) {
  return <p className="caption" key={children}>{children}</p>;
}
