import { and, asc, desc, eq } from "drizzle-orm";
import {
	financialAccounts,
	investments,
	transactions,
	userPreferences,
} from "@/db/schema";
import { db } from "@/shared/lib/db";
import { getAdminPayerId } from "@/shared/lib/payers/get-admin-id";
import { safeToNumber } from "@/shared/utils/number";
import { DEFAULT_CDI_RATE, INVESTMENT_TRANSACTION_TYPE } from "./lib/constants";
import {
	calcProjection,
	getEffectiveCdiPct,
	getNextMonthFirstDate,
	type YieldProjection,
} from "./lib/yield-calculator";

export type InvestmentWithBalance = {
	id: string;
	name: string;
	type: string;
	cdiPct: number;
	cdiTiers: Array<{ minBalance: number; cdiPct: number }> | null;
	initialBalance: number;
	startDate: string;
	endDate: string | null;
	status: string;
	accountId: string;
	accountName: string;
	netBalance: number;
	projection: YieldProjection | null;
};

export type InvestmentMetricsSummary = {
	totalInvested: number;
	projectedGrossReturn: number;
	projectedNetReturn: number;
	annualCdiRate: number;
};

export async function fetchInvestments(
	userId: string,
): Promise<InvestmentWithBalance[]> {
	const adminPayerId = await getAdminPayerId(userId);
	if (!adminPayerId) return [];

	const annualCdiRate = await fetchUserCdiRate(userId);

	const rows = await db
		.select({
			id: investments.id,
			name: investments.name,
			type: investments.type,
			cdiPct: investments.cdiPct,
			cdiTiers: investments.cdiTiers,
			initialBalance: investments.initialBalance,
			startDate: investments.startDate,
			endDate: investments.endDate,
			status: investments.status,
			accountId: investments.accountId,
			createdAt: investments.createdAt,
			accountName: financialAccounts.name,
		})
		.from(investments)
		.leftJoin(
			financialAccounts,
			eq(investments.accountId, financialAccounts.id),
		)
		.where(eq(investments.userId, userId))
		.orderBy(desc(investments.createdAt));

	const today = new Date();
	const targetDate = getNextMonthFirstDate();

	return Promise.all(
		rows.map(async (inv) => {
			const entryRows = await db
				.select({ amount: transactions.amount })
				.from(transactions)
				.where(
					and(
						eq(transactions.investmentId, inv.id),
						eq(transactions.userId, userId),
						eq(transactions.transactionType, INVESTMENT_TRANSACTION_TYPE),
					),
				);

			// Saldo inicial (não afeta conta) + aportes/resgates (aportes são
			// negativos na conta, por isso invertemos o sinal das transações)
			const txBalance = -entryRows.reduce(
				(acc, r) => acc + safeToNumber(r.amount),
				0,
			);
			const netBalance = safeToNumber(inv.initialBalance) + txBalance;

			const principal = netBalance > 0 ? netBalance : 0;
			let effectiveCdiPct = safeToNumber(inv.cdiPct);

			if (inv.type === "cofrinho" && inv.cdiTiers && inv.cdiTiers.length > 0) {
				effectiveCdiPct = getEffectiveCdiPct(principal, inv.cdiTiers);
			}

			const startDate = inv.startDate ? new Date(inv.startDate) : today;
			const projection =
				principal > 0
					? calcProjection(
							principal,
							effectiveCdiPct,
							startDate,
							targetDate,
							annualCdiRate,
						)
					: null;

			return {
				id: inv.id,
				name: inv.name,
				type: inv.type,
				cdiPct: safeToNumber(inv.cdiPct),
				cdiTiers: inv.cdiTiers ?? null,
				initialBalance: safeToNumber(inv.initialBalance),
				startDate: inv.startDate,
				endDate: inv.endDate ?? null,
				status: inv.status,
				accountId: inv.accountId,
				accountName: inv.accountName ?? "",
				netBalance,
				projection,
			};
		}),
	);
}

export async function fetchInvestmentMetrics(
	userId: string,
): Promise<InvestmentMetricsSummary> {
	const adminPayerId = await getAdminPayerId(userId);
	if (!adminPayerId) {
		return {
			totalInvested: 0,
			projectedGrossReturn: 0,
			projectedNetReturn: 0,
			annualCdiRate: DEFAULT_CDI_RATE,
		};
	}

	const annualCdiRate = await fetchUserCdiRate(userId);
	const invList = await fetchInvestments(userId);

	const activeInvs = invList.filter((i) => i.status === "ativo");
	const totalInvested = activeInvs.reduce(
		(acc, i) => acc + Math.max(0, i.netBalance),
		0,
	);
	const projectedGrossReturn = activeInvs.reduce(
		(acc, i) => acc + (i.projection?.grossReturn ?? 0),
		0,
	);
	const projectedNetReturn = activeInvs.reduce(
		(acc, i) => acc + (i.projection?.netReturn ?? 0),
		0,
	);

	return {
		totalInvested,
		projectedGrossReturn,
		projectedNetReturn,
		annualCdiRate,
	};
}

export async function fetchUserCdiRate(userId: string): Promise<number> {
	const prefs = await db.query.userPreferences.findFirst({
		where: eq(userPreferences.userId, userId),
		columns: { annualCdiRate: true },
	});
	return safeToNumber(prefs?.annualCdiRate) || DEFAULT_CDI_RATE;
}

export async function fetchActiveInvestmentsForSelect(userId: string): Promise<
	Array<{
		id: string;
		name: string;
		type: string;
		accountId: string;
		accountName: string;
	}>
> {
	const rows = await db
		.select({
			id: investments.id,
			name: investments.name,
			type: investments.type,
			accountId: investments.accountId,
			accountName: financialAccounts.name,
		})
		.from(investments)
		.leftJoin(
			financialAccounts,
			eq(investments.accountId, financialAccounts.id),
		)
		.where(and(eq(investments.userId, userId), eq(investments.status, "ativo")))
		.orderBy(asc(investments.name));

	return rows.map((inv) => ({
		id: inv.id,
		name: inv.name,
		type: inv.type,
		accountId: inv.accountId,
		accountName: inv.accountName ?? "",
	}));
}
