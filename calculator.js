/**
 * ==========================================================================
 * GST & INCOME TAX ESTIMATOR LOGIC
 * ==========================================================================
 */

// Global state variables for Calculator
let currentCalcType = 'gst';
let currentGstMode = 'add'; // 'add' = exclusive, 'subtract' = inclusive

/**
 * Switch between GST Calculator and Income Tax Estimator Tabs
 */
function switchCalc(type) {
    currentCalcType = type;
    
    // Update active tab buttons
    const tabButtons = document.querySelectorAll('.calc-tab-btn');
    tabButtons.forEach(btn => {
        if (btn.innerText.toLowerCase().includes(type)) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Toggle forms
    const gstForm = document.getElementById('gstCalc');
    const taxForm = document.getElementById('taxCalc');
    
    if (type === 'gst') {
        gstForm.classList.add('active');
        taxForm.classList.remove('active');
    } else {
        gstForm.classList.remove('active');
        taxForm.classList.add('active');
    }
}

/**
 * Set GST Mode (Exclusive vs Inclusive)
 */
function setGstMode(mode) {
    currentGstMode = mode;
    
    const addBtn = document.getElementById('modeAdd');
    const subBtn = document.getElementById('modeSubtract');
    
    if (mode === 'add') {
        addBtn.classList.add('active');
        subBtn.classList.remove('active');
    } else {
        addBtn.classList.remove('active');
        subBtn.classList.add('active');
    }
    
    // Automatically recalculate when mode changes
    calculateGST();
}

/**
 * Format number to Indian Currency String (₹ Lakhs/Crores system)
 */
function formatIndianCurrency(amount) {
    const formatted = new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
    return formatted;
}

/**
 * GST Calculation Engine
 */
function calculateGST() {
    const amountInput = document.getElementById('amountInput');
    const baseAmount = parseFloat(amountInput.value);
    
    if (isNaN(baseAmount) || baseAmount < 0) {
        alert("Please enter a valid positive base amount.");
        return;
    }
    
    // Retrieve active GST Rate
    const gstRateRadios = document.getElementsByName('gstRate');
    let gstPercent = 18;
    for (let i = 0; i < gstRateRadios.length; i++) {
        if (gstRateRadios[i].checked) {
            gstPercent = parseFloat(gstRateRadios[i].value);
            break;
        }
    }
    
    let netAmount = 0;
    let gstAmount = 0;
    let grossAmount = 0;
    
    if (currentGstMode === 'add') {
        // Exclusive (Add GST to Base Amount)
        netAmount = baseAmount;
        gstAmount = (baseAmount * gstPercent) / 100;
        grossAmount = baseAmount + gstAmount;
    } else {
        // Inclusive (Extract GST from Gross Base Amount)
        grossAmount = baseAmount;
        netAmount = baseAmount / (1 + (gstPercent / 100));
        gstAmount = grossAmount - netAmount;
    }
    
    // Split GST equally into Central and State levies
    const cgst = gstAmount / 2;
    const sgst = gstAmount / 2;
    
    // Render Results
    document.getElementById('resNet').innerText = formatIndianCurrency(netAmount);
    document.getElementById('resCGST').innerText = formatIndianCurrency(cgst);
    document.getElementById('resSGST').innerText = formatIndianCurrency(sgst);
    document.getElementById('resGross').innerText = formatIndianCurrency(grossAmount);
}

/**
 * Listen for regime selection changes to display/hide Old Regime deductions input
 */
document.addEventListener('DOMContentLoaded', () => {
    const regimeSelect = document.getElementById('regimeSelect');
    if (regimeSelect) {
        regimeSelect.addEventListener('change', (e) => {
            const deductionsDiv = document.getElementById('oldRegimeDeductions');
            if (e.target.value === 'old') {
                deductionsDiv.style.display = 'block';
            } else {
                deductionsDiv.style.display = 'none';
            }
        });
    }
});

/**
 * Income Tax Calculation Engine (Indian Slabs)
 */
function calculateTax() {
    const incomeInput = document.getElementById('incomeInput');
    const grossIncome = parseFloat(incomeInput.value);
    
    if (isNaN(grossIncome) || grossIncome < 0) {
        alert("Please enter a valid positive annual income.");
        return;
    }
    
    const regime = document.getElementById('regimeSelect').value;
    let totalDeductions = 0;
    let taxBase = 0;
    
    if (regime === 'new') {
        // New Tax Regime FY 2025-26 Rules (Finance Act Updates)
        // Standard Deduction: ₹75,000 (Available for Salaried class automatically)
        totalDeductions = 75000;
        const taxableIncome = Math.max(0, grossIncome - totalDeductions);
        
        // Slabs:
        // Up to ₹3,000,000 (3 Lakhs): 0%
        // ₹3L to ₹7L: 5%
        // ₹7L to ₹10L: 10%
        // ₹10L to ₹12L: 15%
        // ₹12L to ₹15L: 20%
        // Above ₹15L: 30%
        
        if (taxableIncome <= 700000) {
            // Section 87A rebate makes net tax zero for income up to 7 Lakhs (taxable)
            taxBase = 0;
        } else {
            let tempIncome = taxableIncome;
            
            // Slab 1: Up to 3 Lakhs (0)
            tempIncome = Math.max(0, taxableIncome - 300000);
            
            // Slab 2: 3 to 7 Lakhs (5% on 4 Lakhs max)
            const slab2Amt = Math.min(tempIncome, 400000);
            taxBase += slab2Amt * 0.05;
            tempIncome -= slab2Amt;
            
            // Slab 3: 7 to 10 Lakhs (10% on 3 Lakhs max)
            const slab3Amt = Math.min(tempIncome, 300000);
            taxBase += slab3Amt * 0.10;
            tempIncome -= slab3Amt;
            
            // Slab 4: 10 to 12 Lakhs (15% on 2 Lakhs max)
            const slab4Amt = Math.min(tempIncome, 200000);
            taxBase += slab4Amt * 0.15;
            tempIncome -= slab4Amt;
            
            // Slab 5: 12 to 15 Lakhs (20% on 3 Lakhs max)
            const slab5Amt = Math.min(tempIncome, 300000);
            taxBase += slab5Amt * 0.20;
            tempIncome -= slab5Amt;
            
            // Slab 6: Above 15 Lakhs (30%)
            if (tempIncome > 0) {
                taxBase += tempIncome * 0.30;
            }
        }
        
    } else {
        // Old Tax Regime (Subject to manual exemptions / standard deductions)
        const userDeductions = parseFloat(document.getElementById('deductionInput').value) || 0;
        // Salaried standard deduction also applies in Old regime: ₹50,000
        totalDeductions = Math.max(0, userDeductions + 50000);
        
        const taxableIncome = Math.max(0, grossIncome - totalDeductions);
        
        // Slabs (General Individual < 60 yrs):
        // Up to ₹2.5 Lakhs: Nil
        // ₹2.5L to ₹5L: 5%
        // ₹5L to ₹10L: 20%
        // Above ₹10L: 30%
        
        if (taxableIncome <= 500000) {
            // Sec 87A rebate makes net tax zero for income up to 5 Lakhs (taxable)
            taxBase = 0;
        } else {
            let tempIncome = taxableIncome;
            
            // Slab 1: Up to 2.5 Lakhs
            tempIncome = Math.max(0, taxableIncome - 250000);
            
            // Slab 2: 2.5 to 5 Lakhs (5% on 2.5 Lakhs max)
            const slab2Amt = Math.min(tempIncome, 250000);
            taxBase += slab2Amt * 0.05;
            tempIncome -= slab2Amt;
            
            // Slab 3: 5 to 10 Lakhs (20% on 5 Lakhs max)
            const slab3Amt = Math.min(tempIncome, 500000);
            taxBase += slab3Amt * 0.20;
            tempIncome -= slab3Amt;
            
            // Slab 4: Above 10 Lakhs (30%)
            if (tempIncome > 0) {
                taxBase += tempIncome * 0.30;
            }
        }
    }
    
    // Add health & education cess (4% of computed base tax)
    const cess = taxBase * 0.04;
    const netTax = taxBase + cess;
    const taxableAmountCalculated = Math.max(0, grossIncome - totalDeductions);
    
    // Render Results
    document.getElementById('resTaxGross').innerText = formatIndianCurrency(grossIncome);
    document.getElementById('resTaxExempt').innerText = formatIndianCurrency(totalDeductions);
    document.getElementById('resTaxable').innerText = formatIndianCurrency(taxableAmountCalculated);
    document.getElementById('resTaxBase').innerText = formatIndianCurrency(taxBase);
    document.getElementById('resTaxCess').innerText = formatIndianCurrency(cess);
    document.getElementById('resTaxTotal').innerText = formatIndianCurrency(netTax);
}
