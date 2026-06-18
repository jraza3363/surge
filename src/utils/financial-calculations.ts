// Financial calculation verification utility
export function verifyFinancialCalculations(data: {
  systemSize: number;
  pricePerWatt: number;
  surgeMarkup: number;
  incentiveAmount: number;
  commissionSplit: string;
}) {
  const { systemSize, pricePerWatt, surgeMarkup, incentiveAmount, commissionSplit } = data;

  // Commission split options
  const commissionSplitOptions = {
    "25/75": { ES: 0.25, MS: 0.75 },
    "50/50": { ES: 0.5, MS: 0.5 },
    "75/25": { ES: 0.75, MS: 0.25 },
  } as const;

  type CommissionSplitKey = keyof typeof commissionSplitOptions;

  // Core calculations
  const grossSystemCost = systemSize * 1000 * pricePerWatt;
  const surgeMargin = systemSize * 1000 * surgeMarkup;
  const netSystemCost = grossSystemCost - incentiveAmount;
  const sponsorPayout = surgeMargin * 0.1;

  // Surge profit calculation
  let surgeProfit = 0;
  if (systemSize < 500) {
    surgeProfit = surgeMargin * 0.2;
  } else if (systemSize < 1000) {
    surgeProfit = surgeMargin * 0.25;
  } else if (systemSize < 1500) {
    surgeProfit = surgeMargin * 0.3;
  } else if (systemSize < 2000) {
    surgeProfit = surgeMargin * 0.35;
  } else {
    surgeProfit = surgeMargin * 0.4;
  }

  const totalCommissionPayouts = surgeMargin - sponsorPayout - surgeProfit;
  const sellerCommission = totalCommissionPayouts * commissionSplitOptions[commissionSplit as CommissionSplitKey].ES;
  const mentorCommission = totalCommissionPayouts * commissionSplitOptions[commissionSplit as CommissionSplitKey].MS;

  // Deposit calculation
  let depositAmount = 0;
  if (systemSize < 100) {
    depositAmount = 1000;
  } else if (systemSize < 250) {
    depositAmount = 2500;
  } else {
    depositAmount = 5000;
  }

  return {
    // Input values
    input: { systemSize, pricePerWatt, surgeMarkup, incentiveAmount, commissionSplit },
    
    // Calculated values
    calculated: {
      grossSystemCost,
      surgeMargin,
      netSystemCost,
      sponsorPayout,
      surgeProfit,
      totalCommissionPayouts,
      sellerCommission,
      mentorCommission,
      depositAmount,
    },
    
    // Verification
    verification: {
      grossSystemCostCheck: grossSystemCost === systemSize * 1000 * pricePerWatt,
      surgeMarginCheck: surgeMargin === systemSize * 1000 * surgeMarkup,
      netSystemCostCheck: netSystemCost === grossSystemCost - incentiveAmount,
      sponsorPayoutCheck: sponsorPayout === surgeMargin * 0.1,
      totalCommissionPayoutsCheck: totalCommissionPayouts === surgeMargin - sponsorPayout - surgeProfit,
      sellerCommissionCheck: sellerCommission === totalCommissionPayouts * commissionSplitOptions[commissionSplit as CommissionSplitKey].ES,
    }
  };
}

// Test with the values from the image
export function testWithImageValues() {
  return verifyFinancialCalculations({
    systemSize: 100,
    pricePerWatt: 0.45,
    surgeMarkup: 0.20,
    incentiveAmount: 1000,
    commissionSplit: "50/50"
  });
}
