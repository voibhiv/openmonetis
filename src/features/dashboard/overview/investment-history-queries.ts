import { and, eq, inArray } from "drizzle-orm";
import { investments, transactions } from "@/db/schema";
import { INVESTMENT_TRANSACTION_TYPE } from "@/features/investments/lib/constants";
import {
	calcProjection,
	getEffectiveCdiPct,
} from "@/features/investments/lib/yield-calculator";
import { fetchUserCdiRate } from "@/features/investments/queries";
import { db } from "@/shared/lib/db";
import { getAdminPayerId } from "@/shared/lib/payers/get-admin-id";
import { safeToNumber } from "@/shared/utils/number";
import {
	buildPeriodWindow,
	formatPeriodMonthShort,
} from "@/shared/utils/period";

export type InvestmentMonthData = {
	month: string;
	monthLabel: string;
	invested: number;
	returns: number;
};

export type InvestmentHistoryData = {
	months: InvestmentMonthData[];
	totalInvested: number;
	totalReturns: number;
};

const EMPTY: InvestmentHistoryData = {
	months: [],
	totalInvested: 0,
	totalReturns: 0,
};

export async function fetchDashboardInvestmentHistory(
	userId: string,
	period: string,
): Promise<InvestmentHistoryData> {
	const adminPayerId = await getAdminPayerId(userId);
	if (!adminPayerId) return EMPTY;

	const annualCdiRate = await fetchUserCdiRate(userId);

	const invRows = await db
		.select({
			id: investments.id,
			initialBalance: investments.initialBalance,
			startDate: investments.startDate,
			endDate: investments.endDate,
			cdiPct: investments.cdiPct,
			cdiTiers: investments.cdiTiers,
			type: investments.type,
		})
		.from(investments)
		.where(eq(investments.userId, userId));

	if (invRows.length === 0) return EMPTY;

	const investmentIds = invRows.map((i) => i.id);
	const allTxns = await db
		.select({
			investmentId: transactions.investmentId,
			period: transactions.period,
			amount: transactions.amount,
		})
		.from(transactions)
		.where(
			and(
				eq(transactions.userId, userId),
				eq(transactions.transactionType, INVESTMENT_TRANSACTION_TYPE),
				inArray(transactions.investmentId, investmentIds),
			),
		);

	const months = buildPeriodWindow(period, 6);

	const monthData: InvestmentMonthData[] = months.map((month) => {
		const [year, mon] = month.split("-").map(Number) as [number, number];
		// Primeiro dia do mês seguinte = target para a projeção
		const targetDate = new Date(Date.UTC(year, mon, 1));

		let totalInvested = 0;
		let totalReturns = 0;

		for (const inv of invRows) {
			const startPeriod = inv.startDate.substring(0, 7);
			if (startPeriod > month) continue;

			if (inv.endDate) {
				const endPeriod = inv.endDate.substring(0, 7);
				if (endPeriod < month) continue;
			}

			const txns = allTxns.filter(
				(t) => t.investmentId === inv.id && t.period <= month,
			);
			const txBalance = -txns.reduce(
				(acc, t) => acc + safeToNumber(t.amount),
				0,
			);
			const netBalance = safeToNumber(inv.initialBalance) + txBalance;

			if (netBalance <= 0) continue;

			totalInvested += netBalance;

			let effectiveCdiPct = safeToNumber(inv.cdiPct);
			if (inv.type === "cofrinho" && inv.cdiTiers && inv.cdiTiers.length > 0) {
				effectiveCdiPct = getEffectiveCdiPct(netBalance, inv.cdiTiers);
			}

			const startDate = new Date(inv.startDate);
			const projection = calcProjection(
				netBalance,
				effectiveCdiPct,
				startDate,
				targetDate,
				annualCdiRate,
			);
			totalReturns += projection.netReturn;
		}

		return {
			month,
			monthLabel: formatPeriodMonthShort(month),
			invested: totalInvested,
			returns: totalReturns,
		};
	});

	const latest = monthData[monthData.length - 1];

	return {
		months: monthData,
		totalInvested: latest?.invested ?? 0,
		totalReturns: latest?.returns ?? 0,
	};
}
