const express = require('express');
const router = express.Router();
const database = require('../utils/database');
const { adjudicateClaim } = require('../utils/adjudication');
const { extractDataFromDocument } = require('../utils/documentProcessor');

// POST - Submit claim
router.post('/submit', async (req, res) => {
  try {
    const {
      member_id,
      member_name,
      member_age,
      member_join_date,
      treatment_date,
      diagnosis,
      treatment_type,
      claim_amount,
      document_text,
      hospital_name
    } = req.body;

    if (!member_id || !treatment_date || !claim_amount || !document_text) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Extract data from document
    console.log('🔄 Extracting data from document...');
    const extraction = await extractDataFromDocument(document_text);

    if (!extraction.success) {
      console.log('⚠️ Document extraction failed, continuing with basic data...');
    }

    // Create claim
    const claimData = {
      member_id,
      member_name: member_name || extraction.data?.patient_name || 'Unknown',
      member_age: member_age || extraction.data?.patient_age,
      member_join_date,
      treatment_date,
      diagnosis: diagnosis || extraction.data?.diagnosis || 'Not specified',
      treatment_type: treatment_type || 'consultation',
      claim_amount,
      hospital_name: hospital_name || extraction.data?.hospital_name,
      document_text,
      extracted_data: extraction.data || {},
      extraction_confidence: extraction.confidence
    };

    const createdClaim = database.createClaim(claimData);

    // Run adjudication
    console.log('⚖️ Running adjudication...');
    const decision = await adjudicateClaim(createdClaim);

    // Update claim with decision
    database.updateClaim(createdClaim.claim_id, decision);

    return res.status(201).json({
      success: true,
      claim_id: createdClaim.claim_id,
      decision: decision,
      extracted_data: extraction.data || {}
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Get claim by ID
router.get('/:claim_id', (req, res) => {
  try {
    const claim = database.getClaimById(req.params.claim_id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        error: 'Claim not found'
      });
    }

    res.json({
      success: true,
      claim
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Get all claims
router.get('/', (req, res) => {
  try {
    const claims = database.getAllClaims();
    res.json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// GET - Get member claims
router.get('/member/:member_id', (req, res) => {
  try {
    const claims = database.getMemberClaims(req.params.member_id);
    res.json({
      success: true,
      count: claims.length,
      claims
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;