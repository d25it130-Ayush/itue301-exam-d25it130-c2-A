import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const data = await apiRequest('/hubs');
        if (!active) return;
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational) || list[0];
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch {
        if (active) setError('Unable to load dispatch hubs.');
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  // Calculate live estimated charge directly during render (no separate state)
  const numericWeight = Number(weightKg);
  const isValidWeight = Number.isFinite(numericWeight) && numericWeight > 0;
  const baseCharge = isValidWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = isValidWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        },
      });

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('1');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card form-card">
      <h1 id="book-heading">Book a Parcel</h1>
      <p className="subtitle">
        Select an operational origin hub, enter destination details, and confirm your shipment.
      </p>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {bookedTrackingId && (
        <div className="alert alert-success" role="status">
          Parcel booked successfully! Tracking ID:{' '}
          <strong>{bookedTrackingId}</strong>
        </div>
      )}

      <form onSubmit={handleSubmit} aria-labelledby="book-heading">
        <div className="form-group">
          <label htmlFor="origin-hub">Origin Hub</label>
          <select
            id="origin-hub"
            name="originHubId"
            required
            disabled={hubsLoading}
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
          >
            {hubs.length === 0 ? (
              <option value="">Loading hubs...</option>
            ) : (
              hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} — {hub.city} ({hub.pincode})
                  {hub.isOperational ? '' : ' [Non-Operational]'}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="destination-city">Destination City</label>
          <input
            id="destination-city"
            name="destinationCity"
            type="text"
            required
            placeholder="e.g., Surat"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="weight-kg">Weight (kg) — 0.1 to 30 kg</label>
          <input
            id="weight-kg"
            name="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            required
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
          />
        </div>

        <fieldset>
          <legend>Service Type</legend>
          <div className="radio-group">
            <label className="radio-option" htmlFor="service-standard">
              <input
                id="service-standard"
                type="radio"
                name="serviceType"
                value="standard"
                checked={serviceType === 'standard'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              <span>Standard (₹50 + ₹20/kg)</span>
            </label>
            <label className="radio-option" htmlFor="service-express">
              <input
                id="service-express"
                type="radio"
                name="serviceType"
                value="express"
                checked={serviceType === 'express'}
                onChange={(e) => setServiceType(e.target.value)}
              />
              <span>Express (1.5x Standard)</span>
            </label>
          </div>
        </fieldset>

        <div className="estimate-box" aria-live="polite">
          <span>Estimated Charge</span>
          <span className="estimate-amount">₹{estimatedCharge}</span>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ inlineSize: '100%' }}
          disabled={submitting || hubsLoading}
        >
          {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
}
