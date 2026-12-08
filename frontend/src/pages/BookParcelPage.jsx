import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createParcel, fetchHubs } from '../services/api';

/**
 * Parcel booking form with operational hub loading from GET /api/v1/hubs,
 * live render-time charge estimation, and POST /api/v1/parcels submission.
 */
export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdTrackingId, setCreatedTrackingId] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const data = await fetchHubs(token);
        if (isMounted) {
          setHubs(data);
          if (data.length > 0) {
            setOriginHubId(data[0]._id || data[0].id || '');
          }
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError('Unable to load operational hubs. Please refresh and try again.');
        }
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const parsedWeight = parseFloat(weightKg);
  const isValidWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;

  // Derived directly during render (not stored in separate useState)
  const baseCharge = isValidWeight ? 50 + 20 * parsedWeight : 0;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  const estimate = isValidWeight ? Math.round(baseCharge * multiplier) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreatedTrackingId('');

    if (!originHubId) {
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
    setSubmitting(true);

    try {
      const createdParcel = await createParcel(token, {
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: parsedWeight,
        serviceType,
      });

      setCreatedTrackingId(createdParcel?.trackingId || 'Confirmed');
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="subtitle">
          Enter shipment details to calculate your estimated charge and create a booking.
        </p>
      </div>

      <div className="booking-layout">
        <div className="card">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {createdTrackingId && (
            <div className="alert alert-success" role="status">
              Parcel booked successfully! Tracking ID:{' '}
              <strong>{createdTrackingId}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="form-stack">
            <div className="form-group">
              <label htmlFor="origin-hub">Origin Hub</label>
              <select
                id="origin-hub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading || hubs.length === 0}
              >
                {hubsLoading && <option value="">Loading hubs...</option>}
                {!hubsLoading && hubs.length === 0 && (
                  <option value="">No operational hubs available</option>
                )}
                {hubs.map((hub) => {
                  const id = hub._id || hub.id;
                  const label = hub.city ? `${hub.name} (${hub.city})` : hub.name;
                  return (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  );
                })}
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

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={submitting || hubsLoading}
            >
              {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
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
