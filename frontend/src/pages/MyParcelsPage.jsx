import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

/**
 * Sample parcel data for Task 1 UI verification.
 * Task 2 will fetch the authenticated user's parcels from the backend API.
 */
const INITIAL_SAMPLE_PARCELS = [
  {
    trackingId: 'SP-2026-1001',
    destinationCity: 'Pune',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP-2026-1002',
    destinationCity: 'Jaipur',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    trackingId: 'SP-2026-1003',
    destinationCity: 'Bengaluru',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    trackingId: 'SP-2026-1004',
    destinationCity: 'Chennai',
    weightKg: 4,
    serviceType: 'standard',
    status: 'delivered',
    charge: 130,
  },
  {
    trackingId: 'SP-2026-1005',
    destinationCity: 'Kochi',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
];

/**
 * Displays the user's booked parcels using reusable ParcelCard components.
 */
export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_SAMPLE_PARCELS);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>My Parcels</h1>
        <p className="subtitle">
          Track active shipments, review charges, or cancel booked parcels before dispatch.
        </p>
      </div>

      <div className="parcel-list">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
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
    </section>
  );
}
