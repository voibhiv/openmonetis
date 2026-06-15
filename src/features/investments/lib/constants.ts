export const INVESTMENT_TYPES = ["cdb", "cofrinho"] as const;
export type InvestmentType = (typeof INVESTMENT_TYPES)[number];

export const INVESTMENT_TYPE_LABELS: Record<InvestmentType, string> = {
	cdb: "CDB",
	cofrinho: "Cofrinho",
};

export const INVESTMENT_STATUS = ["ativo", "encerrado"] as const;
export type InvestmentStatus = (typeof INVESTMENT_STATUS)[number];

export const INVESTMENT_PAYMENT_METHODS = ["Aporte", "Resgate"] as const;
export type InvestmentPaymentMethod =
	(typeof INVESTMENT_PAYMENT_METHODS)[number];

export const INVESTMENT_TRANSACTION_TYPE = "Investimento" as const;

export const DEFAULT_CDI_RATE = 0.1315;
