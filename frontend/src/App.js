import React, { useState } from 'react';
import './App.css';
import SubmitClaim from './pages/SubmitClaim';
import ClaimStatus from './pages/ClaimStatus';

function App() {
  const [page, setPage] = useState('submit');
  const [submittedClaimId, setSubmittedClaimId] = useState(null);

  return (
    <div className="App">
      <header className="header">
        <h1>🏥 OPD Claim Adjudication</h1>
        <nav>
          <button 
            className={page === 'submit' ? 'active' : ''} 
            onClick={() => setPage('submit')}
          >
            Submit Claim
          </button>
          <button 
            className={page === 'status' ? 'active' : ''} 
            onClick={() => setPage('status')}
          >
            Check Status
          </button>
        </nav>
      </header>

      <main className="container">
        {page === 'submit' && (
          <SubmitClaim onClaimSubmitted={(id) => {
            setSubmittedClaimId(id);
            setPage('status');
          }} />
        )}
        {page === 'status' && (
          <ClaimStatus claimId={submittedClaimId} />
        )}
      </main>

      <footer>
        <p>© 2024 Plum Health | OPD Claims</p>
      </footer>
    </div>
  );
}

export default App;