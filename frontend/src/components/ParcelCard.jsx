const STATUS_CLASS_MAP = {
  booked: 'status-booked',
  'in-transit': 'status-in-transit',
  'out-for-delivery': 'status-out-for-delivery',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusClass = STATUS_CLASS_MAP[status] || 'status-cancelled';

  return (
    <article className="parcel-card">
      <div className="parcel-top">
        <span className="tracking-id">{trackingId}</span>
        <div className="badge-row">
          {serviceType === 'express' && (
            <span className="badge badge-express">EXPRESS</span>
          )}
          <span className={`badge ${statusClass}`}>{status}</span>
        </div>
      </div>

      <dl className="parcel-details">
        <div>
          <dt>Destination City</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service Type</dt>
          <dd style={{ textTransform: 'capitalize' }}>{serviceType}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {status === 'booked' && typeof onCancel === 'function' && (
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => onCancel(trackingId)}
        >
          Cancel
        </button>
      )}
    </article>
  );
}
