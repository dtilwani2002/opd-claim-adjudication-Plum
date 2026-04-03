// Pure regex extraction - NO API CALLS
function extractDataFromDocument(documentText) {
  try {
    if (!documentText || documentText.trim() === '') {
      return {
        success: false,
        data: {},
        error: 'No document text provided'
      };
    }

    console.log('📄 Processing document...');
    
    // Extract doctor registration
    let doctorReg = null;
    const regMatch = documentText.match(/Reg[\s:]*([A-Z]{2}\/\d+\/\d{4})/i) 
                  || documentText.match(/([A-Z]{2}\/\d+\/\d{4})/);
    if (regMatch) {
      doctorReg = regMatch[1];
      console.log('✅ Doctor Reg:', doctorReg);
    }

    // Extract doctor name
    let doctorName = null;
    const doctorMatch = documentText.match(/Dr\.?\s+([A-Za-z\s]+?)(?:,|Reg|Age|$)/i);
    if (doctorMatch) {
      doctorName = doctorMatch[1].trim();
      console.log('✅ Doctor:', doctorName);
    }

    // Extract diagnosis
    let diagnosis = null;
    const diagMatch = documentText.match(/Diagnosis[\s:]*([^\n,]+)/i);
    if (diagMatch) {
      diagnosis = diagMatch[1].trim();
      console.log('✅ Diagnosis:', diagnosis);
    }

    // Extract amount
    let amount = null;
    const amountMatch = documentText.match(/Total[\s:]*(\d+)/i) 
                     || documentText.match(/Amount[\s:]*(\d+)/i)
                     || documentText.match(/(\d+)\s*$/);
    if (amountMatch) {
      amount = parseInt(amountMatch[1]);
      console.log('✅ Amount:', amount);
    }

    // Extract medicines
    let medicines = [];
    const medMatch = documentText.match(/Medicines[\s:]*([^\n]+)/i) 
                  || documentText.match(/Prescription[\s:]*([^\n]+)/i);
    if (medMatch) {
      medicines = medMatch[1].split(/[,;]/).map(m => m.trim()).filter(m => m);
      console.log('✅ Medicines:', medicines);
    }

    const extractedData = {
      doctor_name: doctorName,
      doctor_registration: doctorReg,
      diagnosis: diagnosis,
      patient_name: null,
      patient_age: null,
      total_amount: amount,
      hospital_name: null,
      medicines_prescribed: medicines
    };

    return {
      success: true,
      data: extractedData,
      confidence: 0.85
    };

  } catch (error) {
    console.error('❌ Error:', error.message);
    return {
      success: false,
      data: {},
      error: error.message
    };
  }
}

module.exports = { extractDataFromDocument };