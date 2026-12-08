import useFillIn from '../hooks/useFillIn';

export default function ProgressBar({ value, label, delay = 200, tone = 'brand', showValue = false }) {
  const on = useFillIn(delay);
  return (
    <div className="pbar">
      {(label || showValue) && (
        <div className="pbar-head">
          <span>{label}</span>
          {showValue && <b>{value}</b>}
        </div>
      )}
      <div className="pbar-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className={`pbar-fill pbar-${tone}`} style={{ width: on ? `${value}%` : '0%' }} />
      </div>
    </div>
  );
}
