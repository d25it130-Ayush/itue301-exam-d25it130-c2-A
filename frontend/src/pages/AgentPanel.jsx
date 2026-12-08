import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

const NEXT_STATUS_OPTIONS = [
  'in-transit',
  'out-for-delivery',
  'delivered',
];

export default function AgentPanel() {
  const { token, customer } = useAuth();
  const [parcelIdentifier, setParcelIdentifier] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSubmitting(true);

    try {
      const data = await apiRequest(`/parcels/${parcelIdentifier.trim()}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setMessage(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setParcelIdentifier('');
    } catch (err) {
      setError(err.message || 'Failed to update parcel status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card form-card">
      <h1>Agent Operations Panel</h1>
      <p className="subtitle">
        Signed in as {customer?.name || 'Agent'} — update parcel transit milestones.
      </p>

      <div className="card" style={{ backgroundColor: '#f8fafc', marginBlockEnd: '1.25rem' }}>
        <h2 style={{ marginBlockStart: 0, fontSize: '1.1rem' }}>
          Parcel Status Update Console
        </h2>
        <p className="subtitle" style={{ marginBlockEnd: '1rem' }}>
          Allowed progression: booked → in-transit → out-for-delivery → delivered.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {message && (
          <div className="alert alert-success" role="status">
            {message}
          </div>
        )}

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="agent-parcel-id">Parcel ID or Tracking ID</label>
            <input
              id="agent-parcel-id"
              name="parcelIdentifier"
              type="text"
              required
              placeholder="e.g., SP17336450001234 or MongoDB _id"
              value={parcelIdentifier}
              onChange={(e) => setParcelIdentifier(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="agent-next-status">Next Status</label>
            <select
              id="agent-next-status"
              name="nextStatus"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              {NEXT_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Updating Status...' : 'Update Parcel Status'}
          </button>
        </form>
      </div>
    </section>
  );
}
