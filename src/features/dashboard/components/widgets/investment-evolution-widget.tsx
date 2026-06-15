"use client";

import { RiLineChartLine } from "@remixicon/react";
import { Bar, CartesianGrid, ComposedChart, XAxis } from "recharts";
import type { InvestmentHistoryData } from "@/features/dashboard/overview/investment-history-queries";
import { CardContent } from "@/shared/components/ui/card";
import {
	type ChartConfig,
	ChartContainer,
	ChartTooltip,
} from "@/shared/components/ui/chart";
import { WidgetEmptyState } from "@/shared/components/widgets/widget-empty-state";
import { formatCurrency } from "@/shared/utils/currency";

type InvestmentEvolutionWidgetProps = {
	data: InvestmentHistoryData;
};

const INVESTED_COLOR = "#4ade80";
const RETURNS_COLOR = "#16a34a";

const chartConfig = {
	invested: {
		label: "Investido",
		color: INVESTED_COLOR,
	},
	returns: {
		label: "Rendimento líquido",
		color: RETURNS_COLOR,
	},
} satisfies ChartConfig;

export function InvestmentEvolutionWidget({
	data,
}: InvestmentEvolutionWidgetProps) {
	const isEmpty = data.months.every((m) => m.invested === 0 && m.returns === 0);

	if (isEmpty) {
		return (
			<CardContent className="px-0">
				<WidgetEmptyState
					icon={<RiLineChartLine className="size-6 text-muted-foreground" />}
					title="Nenhum investimento registrado"
					description="Cadastre seus investimentos para visualizar a evolução do portfólio."
				/>
			</CardContent>
		);
	}

	const chartData = data.months.map((m) => ({
		month: m.monthLabel,
		invested: m.invested,
		returns: m.returns,
	}));

	return (
		<CardContent className="space-y-2 px-0">
			<ChartContainer
				config={chartConfig}
				className="h-[270px] w-full aspect-auto"
			>
				<ComposedChart
					data={chartData}
					margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
					accessibilityLayer
				>
					<CartesianGrid strokeDasharray="3 3" vertical={false} />
					<XAxis
						dataKey="month"
						tickLine={false}
						axisLine={false}
						tickMargin={8}
					/>
					<ChartTooltip
						content={({ active, payload }) => {
							if (!active || !payload || payload.length === 0) return null;

							const month = payload[0]?.payload.month as string | undefined;
							const invested =
								(payload.find((p) => p.dataKey === "invested")
									?.value as number) ?? 0;
							const returns =
								(payload.find((p) => p.dataKey === "returns")
									?.value as number) ?? 0;
							const total = invested + returns;

							return (
								<div className="rounded-lg border bg-background p-2 shadow-sm">
									{month ? (
										<p className="mb-2 text-xs font-medium text-muted-foreground">
											{month}
										</p>
									) : null}
									<div className="grid gap-1.5">
										<div className="flex items-center gap-2">
											<div
												className="size-2 rounded-full"
												style={{ backgroundColor: INVESTED_COLOR }}
											/>
											<span className="text-xs text-muted-foreground">
												Total investido:
											</span>
											<span className="text-xs font-medium tabular-nums">
												{formatCurrency(invested)}
											</span>
										</div>
										<div className="flex items-center gap-2">
											<div
												className="size-2 rounded-full"
												style={{ backgroundColor: RETURNS_COLOR }}
											/>
											<span className="text-xs text-muted-foreground">
												Rendimento líquido:
											</span>
											<span className="text-xs font-medium tabular-nums">
												{formatCurrency(returns)}
											</span>
										</div>
										<div className="mt-1 flex items-center gap-2 border-t pt-1.5">
											<div className="size-2 rounded-full bg-foreground" />
											<span className="text-xs font-medium text-muted-foreground">
												Total final:
											</span>
											<span className="text-xs font-semibold tabular-nums">
												{formatCurrency(total)}
											</span>
										</div>
									</div>
								</div>
							);
						}}
						cursor={{ fill: "var(--muted)", opacity: 0.3 }}
					/>
					<Bar
						dataKey="invested"
						stackId="portfolio"
						fill={INVESTED_COLOR}
						radius={[0, 0, 0, 0]}
						maxBarSize={60}
					/>
					<Bar
						dataKey="returns"
						stackId="portfolio"
						fill={RETURNS_COLOR}
						radius={[4, 4, 0, 0]}
						maxBarSize={60}
					/>
				</ComposedChart>
			</ChartContainer>
			<div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
				{Object.values(chartConfig).map((config) => (
					<div key={config.label} className="flex items-center gap-1.5">
						<div
							className="size-2 rounded-full"
							style={{ backgroundColor: config.color }}
						/>
						<span>{config.label}</span>
					</div>
				))}
			</div>
		</CardContent>
	);
}
