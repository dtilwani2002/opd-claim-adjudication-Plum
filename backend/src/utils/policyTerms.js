const policyTerms = {
  policy_id: "PLUM_OPD_2024",
  policy_name: "Plum OPD Advantage",
  effective_date: "2024-01-01",
  coverage_details: {
    annual_limit: 50000,
    per_claim_limit: 5000,
    consultation_fees: {
      covered: true,
      sub_limit: 2000,
      copay_percentage: 10
    },
    diagnostic_tests: {
      covered: true,
      sub_limit: 10000
    },
    pharmacy: {
      covered: true,
      sub_limit: 15000,
      branded_drugs_copay: 30
    },
    dental: {
      covered: true,
      sub_limit: 10000,
      cosmetic_procedures: false
    }
  },
  waiting_periods: {
    initial_waiting: 30,
    diabetes: 90,
    hypertension: 90,
    joint_replacement: 730
  },
  exclusions: [
    "Cosmetic procedures",
    "Weight loss treatments",
    "Infertility treatments",
    "Experimental treatments"
  ]
};

module.exports = policyTerms;