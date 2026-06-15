"use server";

import { and, eq } from "drizzle-orm";
import { z } from "zod";
import {
	financialAccounts,
	investments,
	transactions,
	userPreferences,
} from "@/db/schema";
import {
	handleActionError,
	revalidateForEntity,
} from "@/shared/lib/actions/helpers";
import { getUser } from "@/shared/lib/auth/server";
import { db } from "@/shared/lib/db";
import { getAdminPayerId } from "@/shared/lib/payers/get-admin-id";
import type { ActionResult } from "@/shared/lib/types/actions";
import { parseLocalDateString } from "@/shared/utils/date";
import { derivePeriodFromDate } from "@/shared/utils/period";
import { INVESTMENT_TRANSACTION_TYPE } from "../lib/constants";

// ============================================================================
// Schemas
// ============================================================================

const cdiTierSchema = z.object({
	minBalance: z.number().min(0),
	cdiPct: z.number().min(0.01).max(999),
});

const createInvestmentSchema = z.object({
	name: z.string().min(1, "Nome é obrigatório"),
	type: z.enum(["cdb", "cofrinho"]),
	accountId: z.string().uuid("Conta inválida"),
	cdiPct: z.number().min(0.01, "% CDI deve ser maior que 0").max(999),
	cdiTiers: z.array(cdiTierSchema).optional(),
	startDate: z.string().min(1, "Data de início é obrigatória"),
	endDate: z.string().optional().nullable(),
	initialBalance: z.number().min(0).optional(),
});

const updateInvestmentSchema = createInvestmentSchema.extend({
	id: z.string().uuid(),
});

const deleteInvestmentSchema = z.object({
	id: z.string().uuid(),
});

const createEntrySchema = z.object({
	investmentId: z.string().uuid("Investimento inválido"),
	sourceAccountId: z.string().uuid("Conta inválida").optional(),
	entryType: z.enum(["Aporte", "Resgate"]),
	amount: z.number().positive("Valor deve ser positivo"),
	date: z.string().min(1, "Data é obrigatória"),
	note: z.string().optional().nullable(),
});

const deleteEntrySchema = z.object({
	id: z.string().uuid(),
});

// ============================================================================
// Investment CRUD
// ============================================================================

export async function createInvestmentAction(
	input: z.infer<typeof createInvestmentSchema>,
): Promise<ActionResult<{ id: string }>> {
	try {
		const user = await getUser();
		const data = createInvestmentSchema.parse(input);

		const account = await db.query.financialAccounts.findFirst({
			where: and(
				eq(financialAccounts.id, data.accountId),
				eq(financialAccounts.userId, user.id),
			),
		});
		if (!account) {
			return { success: false, error: "Conta não encontrada." };
		}

		const [inserted] = await db
			.insert(investments)
			.values({
				userId: user.id,
				accountId: data.accountId,
				name: data.name,
				type: data.type,
				cdiPct: String(data.cdiPct),
				cdiTiers: data.type === "cofrinho" ? (data.cdiTiers ?? null) : null,
				initialBalance: String(data.initialBalance ?? 0),
				startDate: data.startDate,
				endDate: data.endDate ?? null,
				status: "ativo",
			})
			.returning({ id: investments.id });

		if (!inserted) throw new Error("Falha ao criar investimento.");

		revalidateForEntity("investments", user.id);

		return {
			success: true,
			message: "Investimento criado com sucesso.",
			data: { id: inserted.id },
		};
	} catch (error) {
		return handleActionError(error) as ActionResult<{ id: string }>;
	}
}

export async function updateInvestmentAction(
	input: z.infer<typeof updateInvestmentSchema>,
): Promise<ActionResult> {
	try {
		const user = await getUser();
		const data = updateInvestmentSchema.parse(input);

		const existing = await db.query.investments.findFirst({
			where: and(eq(investments.id, data.id), eq(investments.userId, user.id)),
		});
		if (!existing) {
			return { success: false, error: "Investimento não encontrado." };
		}

		if (data.accountId !== existing.accountId) {
			const account = await db.query.financialAccounts.findFirst({
				where: and(
					eq(financialAccounts.id, data.accountId),
					eq(financialAccounts.userId, user.id),
				),
			});
			if (!account) {
				return { success: false, error: "Conta não encontrada." };
			}
		}

		await db
			.update(investments)
			.set({
				name: data.name,
				type: data.type,
				accountId: data.accountId,
				cdiPct: String(data.cdiPct),
				cdiTiers: data.type === "cofrinho" ? (data.cdiTiers ?? null) : null,
				initialBalance: String(data.initialBalance ?? 0),
				startDate: data.startDate,
				endDate: data.endDate ?? null,
				updatedAt: new Date(),
			})
			.where(and(eq(investments.id, data.id), eq(investments.userId, user.id)));

		revalidateForEntity("investments", user.id);
		return { success: true, message: "Investimento atualizado com sucesso." };
	} catch (error) {
		return handleActionError(error);
	}
}

export async function closeInvestmentAction(
	input: z.infer<typeof deleteInvestmentSchema>,
): Promise<ActionResult> {
	try {
		const user = await getUser();
		const data = deleteInvestmentSchema.parse(input);

		const existing = await db.query.investments.findFirst({
			where: and(eq(investments.id, data.id), eq(investments.userId, user.id)),
		});
		if (!existing) {
			return { success: false, error: "Investimento não encontrado." };
		}

		await db
			.update(investments)
			.set({ status: "encerrado", updatedAt: new Date() })
			.where(and(eq(investments.id, data.id), eq(investments.userId, user.id)));

		revalidateForEntity("investments", user.id);
		return { success: true, message: "Investimento encerrado." };
	} catch (error) {
		return handleActionError(error);
	}
}

export async function deleteInvestmentAction(
	input: z.infer<typeof deleteInvestmentSchema>,
): Promise<ActionResult> {
	try {
		const user = await getUser();
		const data = deleteInvestmentSchema.parse(input);

		const existing = await db.query.investments.findFirst({
			where: and(eq(investments.id, data.id), eq(investments.userId, user.id)),
		});
		if (!existing) {
			return { success: false, error: "Investimento não encontrado." };
		}

		await db
			.delete(investments)
			.where(and(eq(investments.id, data.id), eq(investments.userId, user.id)));

		revalidateForEntity("investments", user.id);
		return { success: true, message: "Investimento removido." };
	} catch (error) {
		return handleActionError(error);
	}
}

// ============================================================================
// Investment Entry (Aporte / Resgate)
// ============================================================================

export async function createInvestmentEntryAction(
	input: z.infer<typeof createEntrySchema>,
): Promise<ActionResult<{ id: string }>> {
	try {
		const user = await getUser();
		const data = createEntrySchema.parse(input);

		const investment = await db.query.investments.findFirst({
			where: and(
				eq(investments.id, data.investmentId),
				eq(investments.userId, user.id),
			),
		});
		if (!investment) {
			return { success: false, error: "Investimento não encontrado." };
		}
		if (investment.status === "encerrado") {
			return {
				success: false,
				error: "Não é possível lançar em investimento encerrado.",
			};
		}

		const adminPayerId = await getAdminPayerId(user.id);
		if (!adminPayerId) {
			return { success: false, error: "Pessoa principal não encontrada." };
		}

		const purchaseDate = parseLocalDateString(data.date);
		const period = derivePeriodFromDate(data.date);

		// Aporte debita a conta (amount negativo), Resgate credita (amount positivo)
		const amountSign = data.entryType === "Aporte" ? -1 : 1;
		const amountDecimal = (data.amount * amountSign).toFixed(2);

		const [inserted] = await db
			.insert(transactions)
			.values({
				userId: user.id,
				name: `${data.entryType} — ${investment.name}`,
				condition: "À vista",
				paymentMethod: data.entryType,
				transactionType: INVESTMENT_TRANSACTION_TYPE,
				amount: amountDecimal,
				purchaseDate,
				period,
				isSettled: true,
				accountId: data.sourceAccountId ?? investment.accountId,
				payerId: adminPayerId,
				investmentId: data.investmentId,
				note: data.note ?? null,
			})
			.returning({ id: transactions.id });

		if (!inserted) throw new Error("Falha ao criar lançamento.");

		revalidateForEntity("investments", user.id);
		revalidateForEntity("transactions", user.id);

		return {
			success: true,
			message: `${data.entryType} registrado com sucesso.`,
			data: { id: inserted.id },
		};
	} catch (error) {
		return handleActionError(error) as ActionResult<{ id: string }>;
	}
}

export async function deleteInvestmentEntryAction(
	input: z.infer<typeof deleteEntrySchema>,
): Promise<ActionResult> {
	try {
		const user = await getUser();
		const data = deleteEntrySchema.parse(input);

		const existing = await db.query.transactions.findFirst({
			where: and(
				eq(transactions.id, data.id),
				eq(transactions.userId, user.id),
				eq(transactions.transactionType, INVESTMENT_TRANSACTION_TYPE),
			),
		});
		if (!existing) {
			return { success: false, error: "Lançamento não encontrado." };
		}

		await db
			.delete(transactions)
			.where(
				and(eq(transactions.id, data.id), eq(transactions.userId, user.id)),
			);

		revalidateForEntity("investments", user.id);
		revalidateForEntity("transactions", user.id);

		return { success: true, message: "Lançamento removido." };
	} catch (error) {
		return handleActionError(error);
	}
}

// ============================================================================
// CDI Rate
// ============================================================================

const updateCdiRateSchema = z.object({
	annualCdiRate: z.number().min(0).max(1),
});

export async function updateCdiRateAction(
	input: z.infer<typeof updateCdiRateSchema>,
): Promise<ActionResult> {
	try {
		const user = await getUser();
		const data = updateCdiRateSchema.parse(input);

		await db
			.insert(userPreferences)
			.values({ userId: user.id, annualCdiRate: String(data.annualCdiRate) })
			.onConflictDoUpdate({
				target: userPreferences.userId,
				set: { annualCdiRate: String(data.annualCdiRate) },
			});

		revalidateForEntity("investments", user.id);
		return { success: true, message: "Taxa CDI atualizada." };
	} catch (error) {
		return handleActionError(error);
	}
}
