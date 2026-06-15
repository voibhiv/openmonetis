import type { CdiTier } from "@/db/schema";

const IOF_TABLE: Record<number, number> = {
	1: 96,
	2: 93,
	3: 90,
	4: 86,
	5: 83,
	6: 80,
	7: 76,
	8: 73,
	9: 70,
	10: 66,
	11: 63,
	12: 60,
	13: 56,
	14: 53,
	15: 50,
	16: 46,
	17: 43,
	18: 40,
	19: 36,
	20: 33,
	21: 30,
	22: 26,
	23: 23,
	24: 20,
	25: 16,
	26: 13,
	27: 10,
	28: 6,
	29: 3,
};

export function getIofRate(calendarDays: number): number {
	if (calendarDays >= 30) return 0;
	return (IOF_TABLE[calendarDays] ?? 0) / 100;
}

export function getIrRate(calendarDays: number): number {
	if (calendarDays <= 180) return 0.225;
	if (calendarDays <= 360) return 0.2;
	if (calendarDays <= 720) return 0.175;
	return 0.15;
}

export function calcCalendarDays(startDate: Date, endDate: Date): number {
	const msPerDay = 24 * 60 * 60 * 1000;
	return Math.max(
		0,
		Math.floor((endDate.getTime() - startDate.getTime()) / msPerDay),
	);
}

export function calcBusinessDays(startDate: Date, endDate: Date): number {
	const calDays = calcCalendarDays(startDate, endDate);
	// Aproximação: 252 dias úteis por 365 dias corridos
	return Math.round(calDays * (252 / 365));
}

export function getEffectiveCdiPct(balance: number, tiers: CdiTier[]): number {
	const sorted = [...tiers].sort((a, b) => a.minBalance - b.minBalance);
	let pct = sorted[0]?.cdiPct ?? 100;
	for (const tier of sorted) {
		if (balance >= tier.minBalance) pct = tier.cdiPct;
	}
	return pct;
}

export function calcGrossReturn(
	principal: number,
	cdiPctFormatted: number,
	businessDays: number,
	annualCdiRate: number,
): number {
	if (businessDays <= 0 || principal <= 0) return 0;
	const cdiDecimal = cdiPctFormatted / 100;
	// P * ((1 + CDI_anual)^(pct_cdi * dias_uteis / 252) - 1)
	const grossReturn =
		principal *
		((1 + annualCdiRate) ** ((cdiDecimal * businessDays) / 252) - 1);
	return Math.max(0, grossReturn);
}

export interface YieldProjection {
	principal: number;
	grossReturn: number;
	iofAmount: number;
	irAmount: number;
	netReturn: number;
	netTotal: number;
	calendarDays: number;
	iofRate: number;
	irRate: number;
}

export function calcProjection(
	principal: number,
	cdiPctFormatted: number,
	startDate: Date,
	targetDate: Date,
	annualCdiRate: number,
): YieldProjection {
	const calendarDays = calcCalendarDays(startDate, targetDate);
	const businessDays = calcBusinessDays(startDate, targetDate);

	const grossReturn = calcGrossReturn(
		principal,
		cdiPctFormatted,
		businessDays,
		annualCdiRate,
	);

	const iofRate = getIofRate(calendarDays);
	const iofAmount = grossReturn * iofRate;
	const grossAfterIof = grossReturn - iofAmount;

	const irRate = getIrRate(calendarDays);
	const irAmount = grossAfterIof * irRate;
	const netReturn = grossAfterIof - irAmount;

	return {
		principal,
		grossReturn,
		iofAmount,
		irAmount,
		netReturn,
		netTotal: principal + netReturn,
		calendarDays,
		iofRate,
		irRate,
	};
}

export function getNextMonthFirstDate(): Date {
	const now = new Date();
	return new Date(Date.UTC(now.getFullYear(), now.getMonth() + 1, 1));
}
