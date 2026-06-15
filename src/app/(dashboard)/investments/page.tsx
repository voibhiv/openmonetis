import { and, eq } from "drizzle-orm";
import type { Metadata } from "next";
import { financialAccounts } from "@/db/schema";
import { InvestmentsPage } from "@/features/investments/components/page/investments-page";
import {
	fetchInvestments,
	fetchUserCdiRate,
} from "@/features/investments/queries";
import { getUser } from "@/shared/lib/auth/server";
import { db } from "@/shared/lib/db";

export const metadata: Metadata = {
	title: "Investimentos",
};

export default async function Page() {
	const user = await getUser();

	const [invList, accountRows, annualCdiRate] = await Promise.all([
		fetchInvestments(user.id),
		db.query.financialAccounts.findMany({
			where: and(
				eq(financialAccounts.userId, user.id),
				eq(financialAccounts.status, "Ativa"),
			),
			columns: { id: true, name: true, logo: true },
		}),
		fetchUserCdiRate(user.id),
	]);

	const accountOptions = accountRows.map((a) => ({
		id: a.id,
		name: a.name,
		logo: a.logo,
	}));

	return (
		<InvestmentsPage
			investments={invList}
			accountOptions={accountOptions}
			annualCdiRate={annualCdiRate}
		/>
	);
}
