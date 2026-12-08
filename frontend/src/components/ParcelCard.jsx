/**
 * Status colour map for parcel status pill badges.
 */
const STATUS_COLOR_MAP = {
  booked: { background: '#dbeafe', color: '#1d4ed8', border: '#93c5fd' },
  'in-transit': { background: '#ffedd5', color: '#c2410c', border: '#fdba74' },
  'out-for-delivery': { background: '#f3e8ff', color: '#7e22ce', border: '#d8b4fe' },
  delivered: { background: '#dcfce7', color: '#15803d', border: '#86efac' },
  cancelled: { background: '#f1f5f9', color: '#475569', border: '#cbd5e1' },
};

/**
 * Presentational card displaying details for a single parcel.
 * Never makes API calls directly; delegates cancellation via onCancel(trackingId).
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-id-group">
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>

        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-pill"
            style={{
              backgroundColor: badgeStyle.background,
              color: badgeStyle.color,
              borderColor: badgeStyle.border,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details-grid">
        <div className="parcel-detail">
          <span className="parcel-label">Destination</span>
          <span className="parcel-value">{destinationCity}</span>
        </div>

        <div className="parcel-detail">
          <span className="parcel-label">Weight</span>
          <span className="parcel-value">{weightKg} kg</span>
        </div>

        <div className="parcel-detail">
          <span className="parcel-label">Service Type</span>
          <span className="parcel-value capitalize">{serviceType}</span>
        </div>

        <div className="parcel-detail">
          <span className="parcel-label">Charge</span>
          <span className="parcel-value parcel-charge">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
