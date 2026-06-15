"use client";

import { RiAddLine, RiBankLine, RiDeleteBinLine } from "@remixicon/react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
	createInvestmentAction,
	updateInvestmentAction,
} from "@/features/investments/actions";
import type { InvestmentWithBalance } from "@/features/investments/queries";
import { Button } from "@/shared/components/ui/button";
import { CurrencyInput } from "@/shared/components/ui/currency-input";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/shared/components/ui/select";
import { Separator } from "@/shared/components/ui/separator";
import { resolveLogoSrc } from "@/shared/lib/logo";

type AccountOption = { id: string; name: string; logo: string | null };

interface InvestmentDialogProps {
	mode: "create" | "update";
	trigger?: React.ReactNode;
	investment?: InvestmentWithBalance;
	accountOptions: AccountOption[];
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}

type CdiTierRow = { minBalance: string; cdiPct: string };

const EMPTY_TIER: CdiTierRow = { minBalance: "0", cdiPct: "100" };

export function InvestmentDialog({
	mode,
	trigger,
	investment,
	accountOptions,
	open: controlledOpen,
	onOpenChange,
}: InvestmentDialogProps) {
	const [open, setOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const isOpen = isControlled ? controlledOpen : open;
	const setIsOpen = (v: boolean) => {
		if (!isControlled) setOpen(v);
		onOpenChange?.(v);
	};

	const [isPending, startTransition] = useTransition();

	const [name, setName] = useState(investment?.name ?? "");
	const [type, setType] = useState<"cdb" | "cofrinho">(
		(investment?.type as "cdb" | "cofrinho") ?? "cdb",
	);
	const [accountId, setAccountId] = useState(
		investment?.accountId ?? accountOptions[0]?.id ?? "",
	);
	const [cdiPct, setCdiPct] = useState(
		investment ? String(investment.cdiPct) : "100",
	);
	const [startDate, setStartDate] = useState(investment?.startDate ?? "");
	const [endDate, setEndDate] = useState(investment?.endDate ?? "");
	const [tiers, setTiers] = useState<CdiTierRow[]>(
		investment?.cdiTiers
			? investment.cdiTiers.map((t) => ({
					minBalance: String(t.minBalance),
					cdiPct: String(t.cdiPct),
				}))
			: [EMPTY_TIER],
	);
	const [initialAmount, setInitialAmount] = useState(
		investment?.initialBalance ? String(investment.initialBalance) : "",
	);

	useEffect(() => {
		if (isOpen && mode === "create") {
			setName("");
			setType("cdb");
			setAccountId(accountOptions[0]?.id ?? "");
			setCdiPct("100");
			setStartDate("");
			setEndDate("");
			setTiers([EMPTY_TIER]);
			setInitialAmount("");
		}
	}, [isOpen, mode, accountOptions]);

	const handleSubmit = () => {
		const parsedCdiPct = Number.parseFloat(cdiPct);
		if (
			!name.trim() ||
			!accountId ||
			!startDate ||
			Number.isNaN(parsedCdiPct)
		) {
			toast.error("Preencha todos os campos obrigatórios.");
			return;
		}

		const parsedTiers =
			type === "cofrinho"
				? tiers.map((t) => ({
						minBalance: Number.parseFloat(t.minBalance) || 0,
						cdiPct: Number.parseFloat(t.cdiPct) || 100,
					}))
				: undefined;

		startTransition(async () => {
			const payload = {
				name: name.trim(),
				type,
				accountId,
				cdiPct: parsedCdiPct,
				cdiTiers: parsedTiers,
				startDate,
				endDate: endDate || null,
			};

			const parsedInitial = Number.parseFloat(initialAmount);
			const initialBalance =
				!Number.isNaN(parsedInitial) && parsedInitial > 0
					? parsedInitial
					: undefined;

			const result =
				mode === "create"
					? await createInvestmentAction({ ...payload, initialBalance })
					: await updateInvestmentAction({
							id: investment?.id ?? "",
							...payload,
							initialBalance,
						});

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success(result.message);
			setIsOpen(false);
		});
	};

	const addTier = () =>
		setTiers((prev) => [...prev, { minBalance: "", cdiPct: "100" }]);

	const removeTier = (idx: number) =>
		setTiers((prev) => prev.filter((_, i) => i !== idx));

	const updateTier = (idx: number, field: keyof CdiTierRow, value: string) => {
		setTiers((prev) =>
			prev.map((t, i) => (i === idx ? { ...t, [field]: value } : t)),
		);
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			{trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>
						{mode === "create" ? "Novo Investimento" : "Editar Investimento"}
					</DialogTitle>
				</DialogHeader>

				<div className="flex flex-col gap-4 py-2">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="inv-name">Nome</Label>
						<Input
							id="inv-name"
							placeholder="Ex: CDB Nubank, Caixinha Reserva"
							value={name}
							onChange={(e) => setName(e.target.value)}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label>Tipo</Label>
						<div className="flex gap-2">
							{(["cdb", "cofrinho"] as const).map((t) => (
								<button
									key={t}
									type="button"
									onClick={() => setType(t)}
									className={`flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
										type === t
											? "border-primary bg-primary text-primary-foreground"
											: "border-border bg-background hover:bg-accent"
									}`}
								>
									{t === "cdb" ? "CDB" : "Cofrinho"}
								</button>
							))}
						</div>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label>Conta vinculada</Label>
						<Select value={accountId} onValueChange={setAccountId}>
							<SelectTrigger className="w-full">
								<SelectValue placeholder="Selecione a conta" />
							</SelectTrigger>
							<SelectContent>
								{accountOptions.map((acc) => {
									const logoSrc = resolveLogoSrc(acc.logo);
									return (
										<SelectItem key={acc.id} value={acc.id}>
											<span className="flex items-center gap-2">
												{logoSrc ? (
													<img
														src={logoSrc}
														alt=""
														className="size-4 shrink-0 rounded-full object-contain"
													/>
												) : (
													<RiBankLine className="size-4 shrink-0 text-muted-foreground" />
												)}
												<span>{acc.name}</span>
											</span>
										</SelectItem>
									);
								})}
							</SelectContent>
						</Select>
					</div>

					{type === "cdb" ? (
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="inv-cdi">% do CDI</Label>
							<div className="flex items-center gap-2">
								<Input
									id="inv-cdi"
									type="number"
									min="0.01"
									max="999"
									step="0.01"
									placeholder="100"
									value={cdiPct}
									onChange={(e) => setCdiPct(e.target.value)}
									className="max-w-32"
								/>
								<span className="text-sm text-muted-foreground">% do CDI</span>
							</div>
						</div>
					) : (
						<div className="flex flex-col gap-1.5">
							<div className="flex items-center justify-between">
								<Label>Faixas de rendimento (% CDI)</Label>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={addTier}
									className="h-7 gap-1 text-xs"
								>
									<RiAddLine className="size-3.5" />
									Faixa
								</Button>
							</div>
							<div className="flex flex-col gap-2">
								{tiers.map((tier, idx) => (
									<div key={`tier-${idx}`} className="flex items-center gap-2">
										<div className="flex flex-col gap-1 flex-1">
											<span className="text-xs text-muted-foreground">
												A partir de
											</span>
											<CurrencyInput
												value={tier.minBalance}
												onValueChange={(v) => updateTier(idx, "minBalance", v)}
												disabled={idx === 0}
												placeholder="R$ 0,00"
											/>
										</div>
										<div className="flex flex-col gap-1 w-24">
											<span className="text-xs text-muted-foreground">
												% CDI
											</span>
											<Input
												type="number"
												min="0.01"
												max="999"
												step="0.01"
												placeholder="100"
												value={tier.cdiPct}
												onChange={(e) =>
													updateTier(idx, "cdiPct", e.target.value)
												}
											/>
										</div>
										{tiers.length > 1 && idx > 0 && (
											<button
												type="button"
												onClick={() => removeTier(idx)}
												className="mt-5 text-muted-foreground hover:text-destructive transition-colors"
											>
												<RiDeleteBinLine className="size-4" />
											</button>
										)}
									</div>
								))}
							</div>
						</div>
					)}

					<div className="grid grid-cols-2 gap-3">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="inv-start">Data de início</Label>
							<Input
								id="inv-start"
								type="date"
								value={startDate}
								onChange={(e) => setStartDate(e.target.value)}
							/>
						</div>
						{type === "cdb" && (
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="inv-end">
									Vencimento{" "}
									<span className="text-muted-foreground">(opcional)</span>
								</Label>
								<Input
									id="inv-end"
									type="date"
									value={endDate}
									onChange={(e) => setEndDate(e.target.value)}
								/>
							</div>
						)}
					</div>

					<Separator />
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="inv-initial-amount">
							Saldo inicial{" "}
							<span className="text-muted-foreground">(opcional)</span>
						</Label>
						<p className="text-xs text-muted-foreground">
							Valor já aplicado antes do primeiro aporte registrado. Não afeta o
							saldo da conta.
						</p>
						<CurrencyInput
							id="inv-initial-amount"
							value={initialAmount}
							onValueChange={setInitialAmount}
							placeholder="R$ 0,00"
						/>
					</div>
				</div>

				<DialogFooter>
					<Button
						variant="outline"
						onClick={() => setIsOpen(false)}
						disabled={isPending}
					>
						Cancelar
					</Button>
					<Button onClick={handleSubmit} disabled={isPending}>
						{isPending
							? "Salvando…"
							: mode === "create"
								? "Criar investimento"
								: "Salvar alterações"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
