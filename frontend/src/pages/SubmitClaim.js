import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

function SubmitClaim({ onClaimSubmitted }) {
  const [formData, setFormData] = useState({
    member_id: '',
    member_name: '',
    member_age: '',
    member_join_date: '',
    treatment_date: '',
    diagnosis: '',
    claim_amount: '',
    document_text: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [decision, setDecision] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setDecision(null);

    try {
      if (!formData.member_id || !formData.treatment_date || !formData.claim_amount || !formData.document_text) {
        throw new Error('Please fill in all required fields');
      }

      const response = await axios.post(`${API_URL}/claims/submit`, formData);

      if (response.data.success) {
        setDecision(response.data.decision);
        onClaimSubmitted(response.data.claim_id);
        
        setFormData({
          member_id: '',
          member_name: '',
          member_age: '',
          member_join_date: '',
          treatment_date: '',
          diagnosis: '',
          claim_amount: '',
          document_text: ''
        });
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>📋 Submit New Claim</h2>

      <form onSubmit={handleSubmit}>
        <div className="row">
          <div className="form-group">
            <label>Member ID *</label>
            <input
              type="text"
              name="member_id"
              value={formData.member_id}
              onChange={handleChange}
              placeholder="e.g., EMP001"
              required
            />
          </div>
          <div className="form-group">
            <label>Member Name</label>
            <input
              type="text"
              name="member_name"
              value={formData.member_name}
              onChange={handleChange}
              placeholder="Full name"
            />
          </div>
        </div>

        <div className="row">
          <div className="form-group">
            <label>Member Age</label>
            <input
              type="number"
              name="member_age"
              value={formData.member_age}
              onChange={handleChange}
              placeholder="Age"
            />
          </div>
          <div className="form-group">
            <label>Join Date (YYYY-MM-DD)</label>
            <input
              type="date"
              name="member_join_date"
              value={formData.member_join_date}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="row">
          <div className="form-group">
            <label>Treatment Date *</label>
            <input
              type="date"
              name="treatment_date"
              value={formData.treatment_date}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Claim Amount (₹) *</label>
            <input
              type="number"
              name="claim_amount"
              value={formData.claim_amount}
              onChange={handleChange}
              placeholder="0"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Diagnosis</label>
          <input
            type="text"
            name="diagnosis"
            value={formData.diagnosis}
            onChange={handleChange}
            placeholder="Medical diagnosis"
          />
        </div>

        <div className="form-group">
          <label>Medical Document Text *</label>
          <textarea
            name="document_text"
            value={formData.document_text}
            onChange={handleChange}
            placeholder="Paste text from medical document. Include: Doctor name, Reg number, Diagnosis, Total amount"
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? '⏳ Processing...' : '✅ Submit Claim'}
        </button>
      </form>

      {error && <div className="error">❌ Error: {error}</div>}

      {decision && (
        <div className={`decision ${decision.decision}`}>
          <h3>📊 Decision: {decision.decision}</h3>
          <p><strong>Claimed:</strong> ₹{formData.claim_amount}</p>
          <p><strong>Approved:</strong> ₹{decision.approved_amount || 0}</p>
          <p><strong>Confidence:</strong> {(decision.confidence_score * 100).toFixed(0)}%</p>
          
          {decision.notes && <p><strong>Notes:</strong> {decision.notes}</p>}
          
          {decision.rejection_reasons && decision.rejection_reasons.length > 0 && (
            <p><strong>Reason:</strong> {decision.rejection_reasons.join(', ')}</p>
          )}
          
          {decision.next_steps && <p><strong>Next:</strong> {decision.next_steps}</p>}
        </div>
      )}
    </div>
  );
}

export default SubmitClaim;