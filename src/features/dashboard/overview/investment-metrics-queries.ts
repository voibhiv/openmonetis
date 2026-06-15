import type { InvestmentMetricsSummary } from "@/features/investments/queries";
import { fetchInvestmentMetrics } from "@/features/investments/queries";

export type { InvestmentMetricsSummary };

export async function fetchDashboardInvestmentMetrics(
	userId: string,
): Promise<InvestmentMetricsSummary> {
	return fetchInvestmentMetrics(userId);
}
