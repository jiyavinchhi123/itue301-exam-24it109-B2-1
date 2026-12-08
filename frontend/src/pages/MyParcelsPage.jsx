import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { cancelParcelById, fetchMyParcels } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

/**
 * Displays the authenticated customer's parcels fetched from the backend API,
 * with client-side status filtering and single-parcel cancellation.
 */
export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function loadParcels() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchMyParcels(token);
        if (isMounted) {
          setParcels(data);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadParcels();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setCancelError('');

    const targetParcel = parcels.find((parcel) => parcel.trackingId === trackingId);
    if (!targetParcel) {
      setCancelError('Could not locate the selected parcel.');
      return;
    }

    const parcelId = targetParcel._id || targetParcel.id || targetParcel.trackingId;

    try {
      const updatedParcel = await cancelParcelById(token, parcelId);
      setParcels((prev) =>
        prev.map((parcel) => {
          const matchesId =
            (parcel._id && parcel._id === parcelId) ||
            parcel.trackingId === trackingId;
          if (!matchesId) return parcel;
          return updatedParcel && updatedParcel.status
            ? updatedParcel
            : { ...parcel, status: 'cancelled' };
        })
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setCancelError(err.message || 'Unable to cancel parcel. Please try again.');
    }
  };

  // Derive filteredParcels during render without extra state or API calls
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header page-header-row">
        <div>
          <h1>My Parcels</h1>
          <p className="subtitle">
            Track active shipments, filter by status, or cancel booked parcels before dispatch.
          </p>
        </div>

        <div className="filter-control">
          <label htmlFor="status-filter">Filter by status</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {cancelError && (
        <div className="alert alert-error" role="alert">
          {cancelError}
        </div>
      )}

      {loading && (
        <div className="status-state" role="status">
          Loading your parcels...
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card empty-state">
          <p className="muted-text">
            {parcels.length === 0
              ? 'You have not booked any parcels yet.'
              : `No parcels found with status "${statusFilter}".`}
          </p>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-list">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
