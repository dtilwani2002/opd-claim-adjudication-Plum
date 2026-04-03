import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function ClaimStatus({ claimId }) {
  const [searchId, setSearchId] = useState(claimId || '');
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (claimId) {
      handleSearch(claimId);
    }
  }, [claimId]);

  const handleSearch = async (id) => {
    if (!id) {
      setError('Please enter a claim ID');
      return;
    }

    setLoading(true);
    setError('');
    setClaim(null);

    try {
      const response = await axios.get(`${API_URL}/claims/${id}`);

      if (response.data.success) {
        setClaim(response.data.claim);
      } else {
        setError(response.data.error || 'Claim not found');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Claim not found. Please check the ID.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(searchId);
  };

  return (
    <div>
      <h2>🔍 Check Claim Status</h2>

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="form-group">
            <label>Claim ID</label>
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="e.g., CLM_00001"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" disabled={loading} style={{ width: 'auto', padding: '12px 30px' }}>
              {loading ? '⏳ Searching...' : '🔍 Search'}
            </button>
          </div>
        </div>
      </form>

      {error && <div className="error">❌ {error}</div>}

      {claim && (
        <div className={`decision ${claim.decision}`}>
          <h3>📊 Status: {claim.decision}</h3>

          <div className="details">
            <h3>Claim Details</h3>
            <p><strong>Claim ID:</strong> {claim.claim_id}</p>
            <p><strong>Member ID:</strong> {claim.member_id}</p>
            {claim.member_name && <p><strong>Member Name:</strong> {claim.member_name}</p>}
            <p><strong>Treatment Date:</strong> {new Date(claim.treatment_date).toLocaleDateString()}</p>
            {claim.diagnosis && <p><strong>Diagnosis:</strong> {claim.diagnosis}</p>}
            <p><strong>Claimed Amount:</strong> ₹{claim.claim_amount}</p>
            <p><strong>Approved Amount:</strong> ₹{claim.approved_amount || 0}</p>
            
            {claim.confidence_score && (
              <p><strong>Confidence Score:</strong> {(claim.confidence_score * 100).toFixed(0)}%</p>
            )}

            {claim.rejection_reasons && claim.rejection_reasons.length > 0 && (
              <>
                <p><strong>Rejection Reasons:</strong></p>
                <ul>
                  {claim.rejection_reasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </>
            )}

            {claim.notes && <p><strong>Notes:</strong> {claim.notes}</p>}
            {claim.next_steps && <p><strong>Next Steps:</strong> {claim.next_steps}</p>}

            <p style={{ marginTop: '15px', color: '#999', fontSize: '14px' }}>
              <strong>Submitted:</strong> {new Date(claim.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      {!claim && !error && !loading && (
        <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
          <p>Enter a claim ID to view its status</p>
        </div>
      )}
    </div>
  );
}

export default ClaimStatus;