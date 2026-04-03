const policyTerms = require('./policyTerms');
const database = require('./database');

function isValidDoctorRegistration(reg) {
  if (!reg) return false;
  const pattern = /^[A-Z]{2}\/\d+\/\d{4}$/;
  return pattern.test(reg);
}

function getDaysDifference(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  return Math.floor((d1 - d2) / (1000 * 60 * 60 * 24));
}

function getYearToDateClaims(memberId) {
  const memberClaims = database.getMemberClaims(memberId);
  const currentYear = new Date().getFullYear();
  const ytdClaims = memberClaims.filter(c => {
    const claimYear = new Date(c.treatment_date).getFullYear();
    return claimYear === currentYear && c.decision === 'APPROVED';
  });
  return ytdClaims.reduce((sum, c) => sum + (c.approved_amount || 0), 0);
}

function isTreatmentCovered(diagnosis) {
  const diagnosisLower = diagnosis.toLowerCase();
  for (let exclusion of policyTerms.exclusions) {
    if (diagnosisLower.includes(exclusion.toLowerCase())) {
      return false;
    }
  }
  return true;
}

function calculateCopay(amount) {
  return Math.floor(amount * 0.1); // 10% copay
}

async function adjudicateClaim(claimData) {
  const decision = {
    claim_id: claimData.claim_id,
    decision: null,
    approved_amount: 0,
    rejection_reasons: [],
    confidence_score: 0.95,
    notes: "",
    next_steps: ""
  };

  try {
    // STEP 1: ELIGIBILITY CHECK
    if (claimData.member_join_date) {
      const daysSinceMembership = getDaysDifference(
        claimData.treatment_date,
        claimData.member_join_date
      );

      let requiredDays = policyTerms.waiting_periods.initial_waiting;

      const diagnosisLower = claimData.diagnosis.toLowerCase();
      if (diagnosisLower.includes('diabetes')) {
        requiredDays = policyTerms.waiting_periods.diabetes;
      } else if (diagnosisLower.includes('hypertension')) {
        requiredDays = policyTerms.waiting_periods.hypertension;
      }

      if (daysSinceMembership < requiredDays) {
        decision.rejection_reasons.push('WAITING_PERIOD');
        decision.decision = 'REJECTED';
        const eligibleDate = new Date(new Date(claimData.member_join_date).getTime() + requiredDays * 24 * 60 * 60 * 1000);
        decision.next_steps = `Member will be eligible from ${eligibleDate.toISOString().split('T')[0]}`;
        decision.confidence_score = 0.98;
        return decision;
      }
    }

    // STEP 2: DOCUMENT VALIDATION
    if (!claimData.document_text || claimData.document_text.trim() === '') {
      decision.rejection_reasons.push('MISSING_DOCUMENTS');
      decision.decision = 'REJECTED';
      decision.next_steps = 'Please upload medical documents';
      return decision;
    }

    if (!claimData.extracted_data || !claimData.extracted_data.doctor_registration) {
      decision.rejection_reasons.push('DOCTOR_REG_INVALID');
      decision.decision = 'REJECTED';
      decision.next_steps = 'Doctor registration number is missing';
      return decision;
    }

    if (!isValidDoctorRegistration(claimData.extracted_data.doctor_registration)) {
      decision.rejection_reasons.push('DOCTOR_REG_INVALID');
      decision.decision = 'REJECTED';
      decision.next_steps = 'Doctor registration format invalid. Should be: STATE/NUMBER/YEAR';
      decision.confidence_score = 0.97;
      return decision;
    }

    // STEP 3: COVERAGE VERIFICATION
    if (!isTreatmentCovered(claimData.diagnosis)) {
      decision.rejection_reasons.push('SERVICE_NOT_COVERED');
      decision.decision = 'REJECTED';
      decision.next_steps = 'This treatment is not covered under the policy';
      decision.confidence_score = 0.96;
      return decision;
    }

    // STEP 4: LIMIT VALIDATION
    if (claimData.claim_amount > policyTerms.coverage_details.per_claim_limit) {
      decision.rejection_reasons.push('PER_CLAIM_EXCEEDED');
      decision.decision = 'REJECTED';
      decision.next_steps = `Claim exceeds per-claim limit of ₹${policyTerms.coverage_details.per_claim_limit}`;
      decision.confidence_score = 0.99;
      return decision;
    }

    const ytdUsed = getYearToDateClaims(claimData.member_id);
    const availableAnnual = policyTerms.coverage_details.annual_limit - ytdUsed;

    if (claimData.claim_amount > availableAnnual) {
      if (availableAnnual > 0) {
        const copay = calculateCopay(availableAnnual);
        decision.decision = 'PARTIAL';
        decision.approved_amount = availableAnnual - copay;
        decision.notes = `Approved up to annual limit. Original: ₹${claimData.claim_amount}, Approved: ₹${decision.approved_amount}`;
        return decision;
      } else {
        decision.rejection_reasons.push('ANNUAL_LIMIT_EXCEEDED');
        decision.decision = 'REJECTED';
        decision.next_steps = 'Annual limit exhausted. Eligible next year.';
        decision.confidence_score = 0.99;
        return decision;
      }
    }

    // STEP 5: ALL CHECKS PASSED
    const copay = calculateCopay(claimData.claim_amount);
    decision.decision = 'APPROVED';
    decision.approved_amount = claimData.claim_amount - copay;
    decision.confidence_score = 0.93;
    decision.notes = `Claim approved with ₹${copay} co-payment`;
    decision.next_steps = 'Funds will be transferred within 5-7 working days';

    return decision;

  } catch (error) {
    console.error('Adjudication error:', error);
    decision.decision = 'MANUAL_REVIEW';
    decision.notes = `Error: ${error.message}`;
    decision.confidence_score = 0.3;
    return decision;
  }
}

module.exports = { adjudicateClaim };