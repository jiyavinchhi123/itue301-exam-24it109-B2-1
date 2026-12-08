import { useState } from 'react';

const ORIGIN_HUBS = [
  'Mumbai Central Hub',
  'Delhi NCR Hub',
  'Bengaluru South Hub',
  'Hyderabad Logistics Hub',
  'Chennai Port Hub',
];

/**
 * Parcel booking form with controlled inputs, validation, and live
 * render-time charge estimation.
 */
export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState(ORIGIN_HUBS[0]);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');

  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;

  // Derived directly during render (not stored in separate useState)
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  const estimate = isValidWeight ? Math.round(baseCharge * multiplier) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setConfirmation('');

    if (!originHub.trim()) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (!isValidWeight) {
      setError('Please enter a valid parcel weight greater than 0 kg.');
      return;
    }

    setError('');
    setConfirmation(
      `Booking prepared from ${originHub} to ${destinationCity.trim()} (${parsedWeight} kg, ${serviceType}) — Estimated charge: ₹${estimate}. Backend submission will be connected in Task 2.`
    );
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Enter shipment details to calculate your courier charge and schedule a pickup.
        </p>
      </div>

      <div className="booking-layout">
        <div className="card">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {confirmation && (
            <div className="alert alert-success" role="status">
              {confirmation}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="form-stack">
            <div className="form-group">
              <label htmlFor="origin-hub">Origin Hub</label>
              <select
                id="origin-hub"
                value={originHub}
                onChange={(e) => setOriginHub(e.target.value)}
              >
                {ORIGIN_HUBS.map((hub) => (
                  <option key={hub} value={hub}>
                    {hub}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destination-city">Destination City</label>
              <input
                id="destination-city"
                type="text"
                placeholder="e.g., Pune, Ahmedabad, Kolkata"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="weight-kg">Weight (kg)</label>
                <input
                  id="weight-kg"
                  type="number"
                  min="0.1"
                  step="0.1"
                  placeholder="e.g., 2"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="service-type">Service Type</label>
                <select
                  id="service-type"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x)</option>
                </select>
              </div>
            </div>

            <div className="estimate-banner" aria-live="polite">
              <span>Estimated charge:</span>
              <strong>₹{estimate}</strong>
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              Confirm Booking
            </button>
          </form>
        </div>

        <aside className="card pricing-card">
          <h2>Rate Card</h2>
          <ul className="rate-list">
            <li>Base pickup fee: ₹50</li>
            <li>Weight rate: ₹20 per kg</li>
            <li>Express multiplier: 1.5× total</li>
            <li>All charges rounded to the nearest rupee</li>
          </ul>
          <div className="rate-example">
            <span className="parcel-label">Example</span>
            <p>2 kg Express = (50 + 20 × 2) × 1.5 = ₹135</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
