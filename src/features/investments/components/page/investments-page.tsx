"use client";

import { RiAddFill, RiLineChartLine, RiPencilLine } from "@remixicon/react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateCdiRateAction } from "@/features/investments/actions";
import type { InvestmentWithBalance } from "@/features/investments/queries";
import { Button } from "@/shared/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { InvestmentCard } from "../investment-card";
import { InvestmentDialog } from "../investment-dialog";
import { InvestmentEntryDialog } from "../investment-entry-dialog";

type AccountOption = { id: string; name: string; logo: string | null };

interface InvestmentsPageProps {
	investments: InvestmentWithBalance[];
	accountOptions: AccountOption[];
	annualCdiRate: number;
}

function CdiRateDialog({
	currentRate,
	open,
	onOpenChange,
}: {
	currentRate: number;
	open: boolean;
	onOpenChange: (v: boolean) => void;
}) {
	const [isPending, startTransition] = useTransition();
	const [rateInput, setRateInput] = useState((currentRate * 100).toFixed(2));

	const handleSave = () => {
		const parsed = Number.parseFloat(rateInput.replace(",", "."));
		if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
			toast.error("Informe uma taxa entre 0 e 100.");
			return;
		}
		startTransition(async () => {
			const result = await updateCdiRateAction({
				annualCdiRate: parsed / 100,
			});
			if (!result.success) {
				toast.error(result.error);
				return;
			}
			toast.success(result.message);
			onOpenChange(false);
		});
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-xs">
				<DialogHeader>
					<DialogTitle>Taxa CDI anual</DialogTitle>
				</DialogHeader>
				<div className="flex flex-col gap-3 py-1">
					<p className="text-sm text-muted-foreground">
						Usada para calcular projeções de rendimento dos investimentos. O CDI
						costuma ficar ~0,10 p.p. abaixo da Selic.
					</p>
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="cdi-rate-input">Taxa (% a.a.)</Label>
						<div className="flex items-center gap-2">
							<Input
								id="cdi-rate-input"
								type="number"
								min="0"
								max="100"
								step="0.01"
								value={rateInput}
								onChange={(e) => setRateInput(e.target.value)}
								className="max-w-28"
								disabled={isPending}
							/>
							<span className="text-sm text-muted-foreground">% ao ano</span>
						</div>
					</div>
				</div>
				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => onOpenChange(false)}
						disabled={isPending}
					>
						Cancelar
					</Button>
					<Button onClick={handleSave} disabled={isPending}>
						{isPending ? "Salvando…" : "Salvar"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

export function InvestmentsPage({
	investments: invList,
	accountOptions,
	annualCdiRate,
}: InvestmentsPageProps) {
	const [createOpen, setCreateOpen] = useState(false);
	const [entryOpen, setEntryOpen] = useState(false);
	const [cdiDialogOpen, setCdiDialogOpen] = useState(false);

	const active = invList.filter((i) => i.status === "ativo");
	const closed = invList.filter((i) => i.status === "encerrado");

	const activeForSelect = active.map((i) => ({
		id: i.id,
		name: i.name,
		type: i.type,
		accountId: i.accountId,
		accountName: i.accountName,
	}));

	const _totalInvested = active.reduce(
		(acc, i) => acc + Math.max(0, i.netBalance),
		0,
	);
	const _totalNetReturn = active.reduce(
		(acc, i) => acc + (i.projection?.netReturn ?? 0),
		0,
	);

	return (
		<div className="flex flex-col gap-6">
			<div className="flex items-start justify-between gap-3 flex-wrap">
				<div>
					<h1 className="text-xl font-semibold">Investimentos</h1>
					<div className="flex items-center gap-1.5 mt-0.5">
						<p className="text-sm text-muted-foreground">
							Taxa CDI base:{" "}
							<span className="font-medium">
								{(annualCdiRate * 100).toFixed(2)}% a.a.
							</span>
						</p>
						<button
							type="button"
							onClick={() => setCdiDialogOpen(true)}
							className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
							aria-label="Editar taxa CDI"
						>
							<RiPencilLine className="size-3" />
							Editar
						</button>
					</div>
				</div>
				<div className="flex gap-2">
					{active.length > 0 && (
						<Button
							variant="outline"
							onClick={() => setEntryOpen(true)}
							className="gap-1.5"
						>
							<RiAddFill className="size-4" />
							Novo lançamento
						</Button>
					)}
					<Button onClick={() => setCreateOpen(true)} className="gap-1.5">
						<RiAddFill className="size-4" />
						Novo investimento
					</Button>
				</div>
			</div>

			{invList.length === 0 ? (
				<div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center">
					<RiLineChartLine className="size-10 text-muted-foreground/40" />
					<div>
						<p className="font-medium">Nenhum investimento cadastrado</p>
						<p className="text-sm text-muted-foreground mt-1">
							Adicione um CDB ou Cofrinho para acompanhar seus rendimentos.
						</p>
					</div>
					<Button onClick={() => setCreateOpen(true)}>
						<RiAddFill className="size-4" />
						Cadastrar investimento
					</Button>
				</div>
			) : (
				<>
					{active.length > 0 && (
						<section className="flex flex-col gap-4">
							<h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
								Ativos ({active.length})
							</h2>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{active.map((inv) => (
									<InvestmentCard
										key={inv.id}
										investment={inv}
										accountOptions={accountOptions}
										activeInvestments={activeForSelect}
									/>
								))}
							</div>
						</section>
					)}

					{closed.length > 0 && (
						<section className="flex flex-col gap-4">
							<h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
								Encerrados ({closed.length})
							</h2>
							<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
								{closed.map((inv) => (
									<InvestmentCard
										key={inv.id}
										investment={inv}
										accountOptions={accountOptions}
										activeInvestments={activeForSelect}
									/>
								))}
							</div>
						</section>
					)}
				</>
			)}

			<InvestmentDialog
				mode="create"
				accountOptions={accountOptions}
				open={createOpen}
				onOpenChange={setCreateOpen}
			/>
			<InvestmentEntryDialog
				investments={activeForSelect}
				accountOptions={accountOptions}
				open={entryOpen}
				onOpenChange={setEntryOpen}
			/>
			<CdiRateDialog
				currentRate={annualCdiRate}
				open={cdiDialogOpen}
				onOpenChange={setCdiDialogOpen}
			/>
		</div>
	);
}
