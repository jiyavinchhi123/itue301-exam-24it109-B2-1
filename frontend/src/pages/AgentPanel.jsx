import { useAuth } from '../context/AuthContext';

/**
 * Restricted operations dashboard for delivery agents.
 * Protected by ProtectedRoute with allowedRole="agent".
 */
export default function AgentPanel() {
  const { customer } = useAuth();

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Agent Panel</h1>
        <p className="subtitle">
          Signed in as agent: <strong>{customer?.email || 'Agent'}</strong>
        </p>
      </div>

      <div className="agent-grid">
        <div className="card">
          <h2>Dispatch Queue</h2>
          <p className="muted-text">
            Manage parcel status transitions (booked → in-transit → out-for-delivery → delivered).
            Live API endpoints will be integrated in Task 2.
          </p>
        </div>

        <div className="card">
          <h2>Role Access Verified</h2>
          <p className="muted-text">
            This route is protected by <code>ProtectedRoute</code> with{' '}
            <code>allowedRole=&quot;agent&quot;</code>. Non-agent users are redirected to{' '}
            <code>/my-parcels</code>.
          </p>
        </div>
      </div>
    </section>
  );
}
