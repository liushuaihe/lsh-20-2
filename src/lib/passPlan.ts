import type { PassPlan, PassPlanRecommendation, PassPlanInput } from '@/types/metro';
import { passPlans, getLineById } from '@/data/metroNetwork';

export function calculatePassPlanRecommendation(
  plan: PassPlan,
  input: PassPlanInput,
): PassPlanRecommendation {
  const { oneWayFare, monthlyTrips, routeLines } = input;

  const applicable = routeLines.every((line) => plan.applicableLines.includes(line));

  const applicableLinesNames = plan.applicableLines
    .map((lineId) => getLineById(lineId)?.name || lineId)
    .filter(Boolean);

  if (!applicable) {
    return {
      passPlan: plan,
      monthlyCostWithPass: Infinity,
      monthlyCostWithoutPass: oneWayFare * 2 * monthlyTrips,
      savings: 0,
      breakEvenTrips: Infinity,
      isRecommended: false,
      applicable: false,
      applicableLinesNames,
    };
  }

  const oneWayCostWithPass = Math.min(oneWayFare, plan.maxFareCap);
  const monthlyCostWithPass = plan.price + oneWayCostWithPass * 2 * monthlyTrips;
  const monthlyCostWithoutPass = oneWayFare * 2 * monthlyTrips;
  const savings = monthlyCostWithoutPass - monthlyCostWithPass;

  const oneWaySavingsPerTrip = Math.max(0, oneWayFare - plan.maxFareCap);
  let breakEvenTrips: number;

  if (oneWaySavingsPerTrip > 0) {
    breakEvenTrips = Math.ceil(plan.price / (oneWaySavingsPerTrip * 2));
  } else {
    breakEvenTrips = Infinity;
  }

  const isRecommended = savings > 0;

  return {
    passPlan: plan,
    monthlyCostWithPass: Math.round(monthlyCostWithPass * 100) / 100,
    monthlyCostWithoutPass: Math.round(monthlyCostWithoutPass * 100) / 100,
    savings: Math.round(savings * 100) / 100,
    breakEvenTrips,
    isRecommended,
    applicable: true,
    applicableLinesNames,
  };
}

export function calculateAllPassPlanRecommendations(
  input: PassPlanInput,
): PassPlanRecommendation[] {
  const recommendations = passPlans.map((plan) =>
    calculatePassPlanRecommendation(plan, input),
  );

  const applicablePlans = recommendations.filter((r) => r.applicable);
  applicablePlans.sort((a, b) => b.savings - a.savings);

  if (applicablePlans.length > 0) {
    const maxSavings = applicablePlans[0].savings;
    applicablePlans.forEach((plan) => {
      plan.isRecommended = plan.savings === maxSavings && plan.savings > 0;
    });
  }

  return recommendations;
}

export function getBestRecommendation(
  recommendations: PassPlanRecommendation[],
): PassPlanRecommendation | null {
  const applicable = recommendations.filter((r) => r.applicable && r.isRecommended);
  return applicable.length > 0 ? applicable[0] : null;
}

export function getRouteLinesFromSegments(segments: { line: string }[]): string[] {
  const lines = new Set<string>();
  segments.forEach((seg) => lines.add(seg.line));
  return Array.from(lines);
}
