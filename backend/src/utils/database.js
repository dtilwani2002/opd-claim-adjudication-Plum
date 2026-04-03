let claims = [];
let claimIdCounter = 1;

const database = {
  createClaim: (claimData) => {
    const claim = {
      claim_id: `CLM_${String(claimIdCounter).padStart(5, '0')}`,
      ...claimData,
      created_at: new Date(),
      decision: null,
      approved_amount: 0,
      rejection_reasons: []
    };
    claims.push(claim);
    claimIdCounter++;
    return claim;
  },

  getClaimById: (claimId) => {
    return claims.find(c => c.claim_id === claimId);
  },

  getAllClaims: () => {
    return claims;
  },

  updateClaim: (claimId, updates) => {
    const claim = claims.find(c => c.claim_id === claimId);
    if (claim) {
      Object.assign(claim, updates);
      return claim;
    }
    return null;
  },

  getMemberClaims: (memberId) => {
    return claims.filter(c => c.member_id === memberId);
  }
};

module.exports = database;