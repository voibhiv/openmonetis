"use client";

import {
	RiArrowDownLine,
	RiArrowUpLine,
	RiBankLine,
	RiCalendarLine,
	RiMoreLine,
	RiPencilLine,
	RiStopCircleLine,
} from "@remixicon/react";
import { useState } from "react";
import { toast } from "sonner";
import {
	closeInvestmentAction,
	deleteInvestmentAction,
} from "@/features/investments/actions";
import type { InvestmentWithBalance } from "@/features/investments/queries";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
	Card,
	CardContent,
	CardHeader,
	CardTitle,
} from "@/shared/components/ui/card";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { resolveLogoSrc } from "@/shared/lib/logo";
import { formatCurrency } from "@/shared/utils/currency";
import { InvestmentDialog } from "./investment-dialog";
import { InvestmentEntryDialog } from "./investment-entry-dialog";

type AccountOption = { id: string; name: string; logo: string | null };

interface InvestmentCardProps {
	investment: InvestmentWithBalance;
	accountOptions: AccountOption[];
	activeInvestments: Array<{
		id: string;
		name: string;
		type: string;
		accountId: string;
		accountName: string;
	}>;
}

const TYPE_LABELS: Record<string, string> = {
	cdb: "CDB",
	cofrinho: "Cofrinho",
};

function formatDate(dateStr: string | null): string {
	if (!dateStr) return "—";
	const [year, month, day] = dateStr.split("-");
	return `${day}/${month}/${year}`;
}

export function InvestmentCard({
	investment,
	accountOptions,
	activeInvestments,
}: InvestmentCardProps) {
	const [editOpen, setEditOpen] = useState(false);
	const [entryOpen, setEntryOpen] = useState(false);
	const [entryType, setEntryType] = useState<"Aporte" | "Resgate">("Aporte");
	const isActive = investment.status === "ativo";

	const openEntry = (type: "Aporte" | "Resgate") => {
		setEntryType(type);
		setEntryOpen(true);
	};

	const handleClose = async () => {
		const result = await closeInvestmentAction({ id: investment.id });
		if (!result.success) {
			toast.error(result.error);
			return;
		}
		toast.success(result.message);
	};

	const handleDelete = async () => {
		const result = await deleteInvestmentAction({ id: investment.id });
		if (!result.success) {
			toast.error(result.error);
			return;
		}
		toast.success(result.message);
	};

	const proj = investment.projection;
	const cdiLabel =
		investment.type === "cofrinho" && investment.cdiTiers
			? `${investment.cdiTiers.map((t) => `${t.cdiPct}%`).join(" / ")} CDI`
			: `${investment.cdiPct}% CDI`;

	const accountLogo = accountOptions.find(
		(a) => a.id === investment.accountId,
	)?.logo;
	const logoSrc = resolveLogoSrc(accountLogo ?? null);

	return (
		<>
			<Card
				className={`flex flex-col gap-3 py-4 ${!isActive ? "opacity-60" : ""}`}
			>
				<CardHeader className="px-4">
					<div className="flex items-start justify-between gap-2">
						<div className="flex items-start gap-2.5 min-w-0">
							{logoSrc ? (
								<img
									src={logoSrc}
									alt=""
									className="size-8 shrink-0 rounded-full object-contain mt-0.5"
								/>
							) : (
								<div className="size-8 shrink-0 rounded-full bg-muted flex items-center justify-center mt-0.5">
									<RiBankLine className="size-4 text-muted-foreground" />
								</div>
							)}
							<div className="flex flex-col gap-1 min-w-0">
								<div className="flex items-center gap-2 flex-wrap">
									<CardTitle className="text-base leading-tight truncate">
										{investment.name}
									</CardTitle>
									<Badge
										variant="outline"
										className={`shrink-0 text-xs ${
											investment.type === "cdb"
												? "border-info/30 bg-info/5 text-info dark:border-info/50 dark:bg-transparent"
												: "border-violet-400/30 bg-violet-50 text-violet-600 dark:border-violet-400/50 dark:bg-transparent dark:text-violet-400"
										}`}
									>
										{TYPE_LABELS[investment.type] ?? investment.type}
									</Badge>
									{!isActive && (
										<Badge
											variant="outline"
											className="shrink-0 text-xs text-muted-foreground"
										>
											Encerrado
										</Badge>
									)}
								</div>
								<span className="text-xs text-muted-foreground truncate">
									{investment.accountName}
								</span>
							</div>
						</div>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="ghost" size="icon" className="size-7 shrink-0">
									<RiMoreLine className="size-4" />
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end">
								{isActive && (
									<>
										<DropdownMenuItem onSelect={() => openEntry("Aporte")}>
											<RiArrowDownLine className="size-4" />
											Aporte
										</DropdownMenuItem>
										<DropdownMenuItem onSelect={() => openEntry("Resgate")}>
											<RiArrowUpLine className="size-4" />
											Resgate
										</DropdownMenuItem>
										<DropdownMenuSeparator />
										<DropdownMenuItem onSelect={() => setEditOpen(true)}>
											<RiPencilLine className="size-4" />
											Editar
										</DropdownMenuItem>
										<DropdownMenuItem
											className="text-destructive focus:text-destructive"
											onSelect={handleClose}
										>
											<RiStopCircleLine className="size-4" />
											Encerrar
										</DropdownMenuItem>
									</>
								)}
								{!isActive && (
									<DropdownMenuItem
										className="text-destructive focus:text-destructive"
										onSelect={handleDelete}
									>
										Remover
									</DropdownMenuItem>
								)}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</CardHeader>

				<CardContent className="px-4 flex flex-col gap-3 flex-1">
					<div className="grid grid-cols-2 gap-2">
						<div className="flex flex-col gap-0.5">
							<span className="text-xs text-muted-foreground">Saldo atual</span>
							<span
								className={`text-base font-semibold tabular-nums ${investment.netBalance >= 0 ? "text-green-600" : "text-destructive"}`}
							>
								{formatCurrency(Math.abs(investment.netBalance))}
							</span>
						</div>
						<div className="flex flex-col gap-0.5">
							<span className="text-xs text-muted-foreground">Rendimento</span>
							<span className="text-sm font-medium text-info">{cdiLabel}</span>
						</div>
					</div>

					{proj && (
						<div className="rounded-md bg-muted/50 px-3 py-2 flex flex-col gap-1.5">
							<span className="text-xs font-medium text-muted-foreground">
								Projeção até 1º do próximo mês
							</span>
							<div className="grid grid-cols-2 gap-2">
								<Tooltip>
									<TooltipTrigger asChild>
										<div className="flex flex-col gap-0.5 cursor-default">
											<span className="text-xs text-muted-foreground">
												Bruto
											</span>
											<span className="text-sm font-semibold tabular-nums text-green-600">
												+{formatCurrency(proj.grossReturn)}
											</span>
										</div>
									</TooltipTrigger>
									<TooltipContent>Rendimento antes de impostos</TooltipContent>
								</Tooltip>
								<Tooltip>
									<TooltipTrigger asChild>
										<div className="flex flex-col gap-0.5 cursor-default">
											<span className="text-xs text-muted-foreground">
												Líquido
												<span className="ml-1 text-[10px] text-muted-foreground/70">
													(IR {(proj.irRate * 100).toFixed(1)}%
													{proj.iofRate > 0
														? ` + IOF ${(proj.iofRate * 100).toFixed(0)}%`
														: ""}
													)
												</span>
											</span>
											<span className="text-sm font-semibold tabular-nums text-green-700">
												+{formatCurrency(proj.netReturn)}
											</span>
										</div>
									</TooltipTrigger>
									<TooltipContent>
										Após IR ({(proj.irRate * 100).toFixed(1)}%)
										{proj.iofRate > 0
											? ` e IOF (${(proj.iofRate * 100).toFixed(0)}%)`
											: ""}
									</TooltipContent>
								</Tooltip>
							</div>
						</div>
					)}

					<div className="flex items-center gap-3 text-xs text-muted-foreground">
						<div className="flex items-center gap-1">
							<RiCalendarLine className="size-3.5" />
							<span>Início: {formatDate(investment.startDate)}</span>
						</div>
						{investment.endDate && (
							<div className="flex items-center gap-1">
								<span>Venc.: {formatDate(investment.endDate)}</span>
							</div>
						)}
					</div>

					{isActive && (
						<div className="mt-auto flex gap-2 rounded-md border border-dashed bg-muted/30 px-3 py-2">
							<Button
								type="button"
								size="sm"
								variant="ghost"
								className="flex-1 h-8 gap-1.5 text-xs font-medium text-green-700 hover:text-green-700 hover:bg-green-50 dark:text-green-500 dark:hover:bg-green-950/40"
								onClick={() => openEntry("Aporte")}
							>
								<RiArrowDownLine className="size-3.5" />
								Aporte
							</Button>
							<div className="w-px bg-border" />
							<Button
								type="button"
								size="sm"
								variant="ghost"
								className="flex-1 h-8 gap-1.5 text-xs font-medium text-amber-600 hover:text-amber-600 hover:bg-amber-50 dark:text-amber-500 dark:hover:bg-amber-950/40"
								onClick={() => openEntry("Resgate")}
							>
								<RiArrowUpLine className="size-3.5" />
								Resgate
							</Button>
						</div>
					)}
				</CardContent>
			</Card>

			<InvestmentDialog
				mode="update"
				investment={investment}
				accountOptions={accountOptions}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>
			<InvestmentEntryDialog
				investments={activeInvestments}
				accountOptions={accountOptions}
				defaultInvestmentId={investment.id}
				defaultEntryType={entryType}
				open={entryOpen}
				onOpenChange={setEntryOpen}
			/>
		</>
	);
}
