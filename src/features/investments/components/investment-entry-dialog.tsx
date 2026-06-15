"use client";

import { RiArrowDownLine, RiArrowUpLine, RiBankLine } from "@remixicon/react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createInvestmentEntryAction } from "@/features/investments/actions";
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
import { Textarea } from "@/shared/components/ui/textarea";
import { resolveLogoSrc } from "@/shared/lib/logo";

type AccountOption = { id: string; name: string; logo: string | null };

type InvestmentOption = {
	id: string;
	name: string;
	type: string;
	accountId: string;
	accountName: string;
};

interface InvestmentEntryDialogProps {
	investments: InvestmentOption[];
	accountOptions: AccountOption[];
	defaultInvestmentId?: string;
	defaultEntryType?: "Aporte" | "Resgate";
	trigger?: React.ReactNode;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
}

function AccountSelectItem({ acc }: { acc: AccountOption }) {
	const logoSrc = resolveLogoSrc(acc.logo);
	return (
		<SelectItem value={acc.id}>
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
}

export function InvestmentEntryDialog({
	investments,
	accountOptions,
	defaultInvestmentId,
	defaultEntryType = "Aporte",
	trigger,
	open: controlledOpen,
	onOpenChange,
}: InvestmentEntryDialogProps) {
	const [open, setOpen] = useState(false);
	const isControlled = controlledOpen !== undefined;
	const isOpen = isControlled ? controlledOpen : open;
	const setIsOpen = (v: boolean) => {
		if (!isControlled) setOpen(v);
		onOpenChange?.(v);
	};

	const [isPending, startTransition] = useTransition();

	const [investmentId, setInvestmentId] = useState(
		defaultInvestmentId ?? investments[0]?.id ?? "",
	);
	const [entryType, setEntryType] = useState<"Aporte" | "Resgate">(
		defaultEntryType,
	);
	const [amount, setAmount] = useState("");
	const [date, setDate] = useState(
		new Date().toISOString().split("T")[0] ?? "",
	);
	const [note, setNote] = useState("");

	const selectedInvestment = investments.find((i) => i.id === investmentId);
	const [sourceAccountId, setSourceAccountId] = useState(
		() => selectedInvestment?.accountId ?? accountOptions[0]?.id ?? "",
	);

	const handleInvestmentChange = (id: string) => {
		setInvestmentId(id);
		const inv = investments.find((i) => i.id === id);
		if (inv) setSourceAccountId(inv.accountId);
	};

	const handleSubmit = () => {
		const parsedAmount = Number.parseFloat(amount);
		if (
			!investmentId ||
			Number.isNaN(parsedAmount) ||
			parsedAmount <= 0 ||
			!date ||
			!sourceAccountId
		) {
			toast.error("Preencha todos os campos obrigatórios.");
			return;
		}

		startTransition(async () => {
			const result = await createInvestmentEntryAction({
				investmentId,
				sourceAccountId,
				entryType,
				amount: parsedAmount,
				date,
				note: note || null,
			});

			if (!result.success) {
				toast.error(result.error);
				return;
			}

			toast.success(result.message);
			setAmount("");
			setNote("");
			setIsOpen(false);
		});
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			{trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Lançamento de Investimento</DialogTitle>
				</DialogHeader>

				<div className="flex flex-col gap-4 py-2">
					<div className="flex flex-col gap-1.5">
						<Label>Investimento</Label>
						<Select value={investmentId} onValueChange={handleInvestmentChange}>
							<SelectTrigger className="w-full h-auto py-2">
								<SelectValue placeholder="Selecione o investimento" />
							</SelectTrigger>
							<SelectContent>
								{investments.map((inv) => {
									const accLogo = accountOptions.find(
										(a) => a.id === inv.accountId,
									)?.logo;
									const logoSrc = resolveLogoSrc(accLogo ?? null);
									return (
										<SelectItem key={inv.id} value={inv.id}>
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
												<span className="flex flex-col">
													<span>{inv.name}</span>
													<span className="text-xs text-muted-foreground">
														{inv.accountName}
													</span>
												</span>
											</span>
										</SelectItem>
									);
								})}
							</SelectContent>
						</Select>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label>Tipo</Label>
						<div className="flex gap-2">
							<button
								type="button"
								onClick={() => setEntryType("Aporte")}
								className={`flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
									entryType === "Aporte"
										? "border-green-600 bg-green-600 text-white"
										: "border-border bg-background hover:bg-accent"
								}`}
							>
								<RiArrowDownLine className="size-4" />
								Aporte
							</button>
							<button
								type="button"
								onClick={() => setEntryType("Resgate")}
								className={`flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
									entryType === "Resgate"
										? "border-amber-500 bg-amber-500 text-white"
										: "border-border bg-background hover:bg-accent"
								}`}
							>
								<RiArrowUpLine className="size-4" />
								Resgate
							</button>
						</div>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label>
							{entryType === "Aporte" ? "Conta de origem" : "Conta de destino"}
						</Label>
						<Select value={sourceAccountId} onValueChange={setSourceAccountId}>
							<SelectTrigger className="w-full">
								<SelectValue placeholder="Selecione a conta" />
							</SelectTrigger>
							<SelectContent>
								{accountOptions.map((acc) => (
									<AccountSelectItem key={acc.id} acc={acc} />
								))}
							</SelectContent>
						</Select>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="entry-amount">Valor</Label>
						<CurrencyInput
							id="entry-amount"
							value={amount}
							onValueChange={setAmount}
							placeholder="R$ 0,00"
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="entry-date">Data</Label>
						<Input
							id="entry-date"
							type="date"
							value={date}
							onChange={(e) => setDate(e.target.value)}
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="entry-note">
							Observação{" "}
							<span className="text-muted-foreground">(opcional)</span>
						</Label>
						<Textarea
							id="entry-note"
							placeholder="Ex: aporte mensal de emergência"
							value={note}
							onChange={(e) => setNote(e.target.value)}
							rows={2}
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
					<Button
						onClick={handleSubmit}
						disabled={isPending || investments.length === 0}
						className={
							entryType === "Aporte"
								? "bg-green-600 hover:bg-green-700 text-white"
								: ""
						}
					>
						{isPending ? "Salvando…" : `Registrar ${entryType}`}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
