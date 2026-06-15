import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	boolean,
	date,
	foreignKey,
	index,
	integer,
	jsonb,
	numeric,
	pgTable,
	primaryKey,
	smallint,
	text,
	timestamp,
	unique,
	uniqueIndex,
	uuid,
} from "drizzle-orm/pg-core";

export const tokensApi = pgTable(
	"tokens_api",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		name: text().notNull(),
		tokenHash: text("token_hash").notNull(),
		tokenPrefix: text("token_prefix").notNull(),
		lastUsedAt: timestamp("last_used_at", {
			withTimezone: true,
			mode: "string",
		}),
		lastUsedIp: text("last_used_ip"),
		expiresAt: timestamp("expires_at", { withTimezone: true, mode: "string" }),
		revokedAt: timestamp("revoked_at", { withTimezone: true, mode: "string" }),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("tokens_api_token_hash_idx").using(
			"btree",
			table.tokenHash.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "tokens_api_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const anexos = pgTable(
	"anexos",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		chaveArquivo: text("chave_arquivo").notNull(),
		nomeArquivo: text("nome_arquivo").notNull(),
		tamanhoBytes: integer("tamanho_bytes").notNull(),
		mimeType: text("mime_type").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("anexos_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "anexos_user_id_user_id_fk",
		}).onDelete("cascade"),
		unique("anexos_chave_arquivo_unique").on(table.chaveArquivo),
	],
);

export const orcamentos = pgTable(
	"orcamentos",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		valor: numeric({ precision: 10, scale: 2 }).notNull(),
		periodo: text().notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
		categoriaId: uuid("categoria_id"),
	},
	(table) => [
		index("orcamentos_categoria_id_idx").using(
			"btree",
			table.categoriaId.asc().nullsLast().op("uuid_ops"),
		),
		uniqueIndex("orcamentos_user_id_categoria_id_periodo_key").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.categoriaId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("uuid_ops"),
		),
		index("orcamentos_user_id_period_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "orcamentos_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.categoriaId],
			foreignColumns: [categorias.id],
			name: "orcamentos_categoria_id_categorias_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
	],
);

export const categorias = pgTable(
	"categorias",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		nome: text().notNull(),
		tipo: text().notNull(),
		icone: text(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
	},
	(table) => [
		index("categorias_user_id_type_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.tipo.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "categorias_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const contas = pgTable(
	"contas",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		nome: text().notNull(),
		tipoConta: text("tipo_conta").notNull(),
		anotacao: text(),
		status: text().notNull(),
		logo: text().notNull(),
		saldoInicial: numeric("saldo_inicial", { precision: 12, scale: 2 })
			.default("0")
			.notNull(),
		excluirDoSaldo: boolean("excluir_do_saldo").default(false).notNull(),
		excluirSaldoInicialReceitas: boolean("excluir_saldo_inicial_receitas")
			.default(false)
			.notNull(),
		userId: text("user_id").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "contas_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const cartoes = pgTable(
	"cartoes",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		nome: text().notNull(),
		dtFechamento: text("dt_fechamento").notNull(),
		dtVencimento: text("dt_vencimento").notNull(),
		anotacao: text(),
		limite: numeric({ precision: 10, scale: 2 }).default("0").notNull(),
		bandeira: text(),
		logo: text(),
		status: text().notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
		contaId: uuid("conta_id").notNull(),
	},
	(table) => [
		index("cartoes_conta_id_idx").using(
			"btree",
			table.contaId.asc().nullsLast().op("uuid_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "cartoes_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.contaId],
			foreignColumns: [contas.id],
			name: "cartoes_conta_id_contas_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
	],
);

export const dashboardNotificationStates = pgTable(
	"dashboard_notification_states",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		notificationKey: text("notification_key").notNull(),
		fingerprint: text().notNull(),
		readAt: timestamp("read_at", { withTimezone: true, mode: "string" }),
		archivedAt: timestamp("archived_at", {
			withTimezone: true,
			mode: "string",
		}),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("dashboard_notification_states_user_id_key_unique").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.notificationKey.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "dashboard_notification_states_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const account = pgTable(
	"account",
	{
		id: text().primaryKey().notNull(),
		accountId: text().notNull(),
		providerId: text().notNull(),
		userId: text().notNull(),
		accessToken: text(),
		refreshToken: text(),
		idToken: text(),
		accessTokenExpiresAt: timestamp({ withTimezone: true, mode: "string" }),
		refreshTokenExpiresAt: timestamp({ withTimezone: true, mode: "string" }),
		scope: text(),
		password: text(),
		createdAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
	},
	(table) => [
		index("account_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_userId_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const antecipacoesParcelas = pgTable(
	"antecipacoes_parcelas",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		seriesId: uuid("series_id").notNull(),
		periodoAntecipacao: text("periodo_antecipacao").notNull(),
		dataAntecipacao: date("data_antecipacao").notNull(),
		parcelasAntecipadas: jsonb("parcelas_antecipadas").notNull(),
		valorTotal: numeric("valor_total", { precision: 12, scale: 2 }).notNull(),
		qtdeParcelas: smallint("qtde_parcelas").notNull(),
		desconto: numeric({ precision: 12, scale: 2 }).default("0").notNull(),
		lancamentoId: uuid("lancamento_id").notNull(),
		pagadorId: uuid("pagador_id"),
		categoriaId: uuid("categoria_id"),
		anotacao: text(),
		userId: text("user_id").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("antecipacoes_parcelas_categoria_id_idx").using(
			"btree",
			table.categoriaId.asc().nullsLast().op("uuid_ops"),
		),
		index("antecipacoes_parcelas_lancamento_id_idx").using(
			"btree",
			table.lancamentoId.asc().nullsLast().op("uuid_ops"),
		),
		index("antecipacoes_parcelas_pagador_id_idx").using(
			"btree",
			table.pagadorId.asc().nullsLast().op("uuid_ops"),
		),
		index("antecipacoes_parcelas_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.lancamentoId],
			foreignColumns: [lancamentos.id],
			name: "antecipacoes_parcelas_lancamento_id_lancamentos_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.pagadorId],
			foreignColumns: [pagadores.id],
			name: "antecipacoes_parcelas_pagador_id_pagadores_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.categoriaId],
			foreignColumns: [categorias.id],
			name: "antecipacoes_parcelas_categoria_id_categorias_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "antecipacoes_parcelas_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const faturas = pgTable(
	"faturas",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		statusPagamento: text("status_pagamento"),
		periodo: text(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
		cartaoId: uuid("cartao_id"),
	},
	(table) => [
		index("faturas_cartao_id_period_idx").using(
			"btree",
			table.cartaoId.asc().nullsLast().op("uuid_ops"),
			table.periodo.asc().nullsLast().op("uuid_ops"),
		),
		uniqueIndex("faturas_user_id_cartao_id_periodo_key").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.cartaoId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("uuid_ops"),
		),
		index("faturas_user_id_period_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "faturas_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.cartaoId],
			foreignColumns: [cartoes.id],
			name: "faturas_cartao_id_cartoes_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
	],
);

export const anotacoes = pgTable(
	"anotacoes",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		titulo: text(),
		descricao: text(),
		tipo: text().default("nota").notNull(),
		tasks: text(),
		arquivada: boolean().default(false).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
	},
	(table) => [
		index("anotacoes_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "anotacoes_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const preLancamentos = pgTable(
	"pre_lancamentos",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		sourceApp: text("source_app").notNull(),
		sourceAppName: text("source_app_name"),
		originalTitle: text("original_title"),
		originalText: text("original_text").notNull(),
		notificationTimestamp: timestamp("notification_timestamp", {
			withTimezone: true,
			mode: "string",
		}).notNull(),
		parsedName: text("parsed_name"),
		parsedAmount: numeric("parsed_amount", { precision: 12, scale: 2 }),
		status: text().default("pending").notNull(),
		lancamentoId: uuid("lancamento_id"),
		processedAt: timestamp("processed_at", {
			withTimezone: true,
			mode: "string",
		}),
		discardedAt: timestamp("discarded_at", {
			withTimezone: true,
			mode: "string",
		}),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("pre_lancamentos_lancamento_id_idx").using(
			"btree",
			table.lancamentoId.asc().nullsLast().op("uuid_ops"),
		),
		index("pre_lancamentos_user_id_created_at_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.createdAt.asc().nullsLast().op("text_ops"),
		),
		index("pre_lancamentos_user_id_status_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.status.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "pre_lancamentos_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.lancamentoId],
			foreignColumns: [lancamentos.id],
			name: "pre_lancamentos_lancamento_id_lancamentos_id_fk",
		}).onDelete("set null"),
	],
);

export const compartilhamentosPagador = pgTable(
	"compartilhamentos_pagador",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		pagadorId: uuid("pagador_id").notNull(),
		sharedWithUserId: text("shared_with_user_id").notNull(),
		permission: text().default("read").notNull(),
		createdByUserId: text("created_by_user_id").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("compartilhamentos_pagador_created_by_user_id_idx").using(
			"btree",
			table.createdByUserId.asc().nullsLast().op("text_ops"),
		),
		index("compartilhamentos_pagador_shared_with_user_id_idx").using(
			"btree",
			table.sharedWithUserId.asc().nullsLast().op("text_ops"),
		),
		uniqueIndex("compartilhamentos_pagador_unique").using(
			"btree",
			table.pagadorId.asc().nullsLast().op("uuid_ops"),
			table.sharedWithUserId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.pagadorId],
			foreignColumns: [pagadores.id],
			name: "compartilhamentos_pagador_pagador_id_pagadores_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.sharedWithUserId],
			foreignColumns: [user.id],
			name: "compartilhamentos_pagador_shared_with_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.createdByUserId],
			foreignColumns: [user.id],
			name: "compartilhamentos_pagador_created_by_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const passkey = pgTable(
	"passkey",
	{
		id: text().primaryKey().notNull(),
		name: text(),
		publicKey: text().notNull(),
		userId: text().notNull(),
		credentialId: text().notNull(),
		counter: integer().notNull(),
		deviceType: text().notNull(),
		backedUp: boolean().notNull(),
		transports: text(),
		aaguid: text(),
		createdAt: timestamp({ withTimezone: true, mode: "string" }),
	},
	(table) => [
		index("passkey_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "passkey_userId_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const insightsSalvos = pgTable(
	"insights_salvos",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		period: text().notNull(),
		modelId: text("model_id").notNull(),
		data: text().notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		uniqueIndex("insights_salvos_user_period_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.period.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "insights_salvos_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const session = pgTable(
	"session",
	{
		id: text().primaryKey().notNull(),
		expiresAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		token: text().notNull(),
		createdAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		ipAddress: text(),
		userAgent: text(),
		userId: text().notNull(),
	},
	(table) => [
		index("session_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_userId_user_id_fk",
		}).onDelete("cascade"),
		unique("session_token_unique").on(table.token),
	],
);

export const pagadores = pgTable(
	"pagadores",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		nome: text().notNull(),
		email: text(),
		avatarUrl: text("avatar_url"),
		status: text().notNull(),
		anotacao: text(),
		role: text(),
		isAutoSend: boolean("is_auto_send").default(false).notNull(),
		shareCode: text("share_code").notNull(),
		lastMail: timestamp("last_mail", { withTimezone: true, mode: "string" }),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
	},
	(table) => [
		uniqueIndex("pagadores_share_code_key").using(
			"btree",
			table.shareCode.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "pagadores_user_id_user_id_fk",
		}).onDelete("cascade"),
	],
);

export const lancamentos = pgTable(
	"lancamentos",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		condicao: text().notNull(),
		nome: text().notNull(),
		formaPagamento: text("forma_pagamento").notNull(),
		anotacao: text(),
		valor: numeric({ precision: 12, scale: 2 }).notNull(),
		dataCompra: date("data_compra").notNull(),
		tipoTransacao: text("tipo_transacao").notNull(),
		qtdeParcela: smallint("qtde_parcela"),
		periodo: text().notNull(),
		parcelaAtual: smallint("parcela_atual"),
		qtdeRecorrencia: integer("qtde_recorrencia"),
		dataVencimento: date("data_vencimento"),
		dtPagamentoBoleto: date("dt_pagamento_boleto"),
		realizado: boolean().default(false),
		dividido: boolean().default(false),
		antecipado: boolean().default(false),
		antecipacaoId: uuid("antecipacao_id"),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		userId: text("user_id").notNull(),
		cartaoId: uuid("cartao_id"),
		contaId: uuid("conta_id"),
		categoriaId: uuid("categoria_id"),
		pagadorId: uuid("pagador_id"),
		seriesId: uuid("series_id"),
		splitGroupId: uuid("split_group_id"),
		transferId: uuid("transfer_id"),
		ofxFitId: text("ofx_fit_id"),
		importBatchId: text("import_batch_id"),
		investimentoId: uuid("investimento_id"),
	},
	(table) => [
		index("lancamentos_antecipacao_id_idx").using(
			"btree",
			table.antecipacaoId.asc().nullsLast().op("uuid_ops"),
		),
		index("lancamentos_cartao_id_period_idx").using(
			"btree",
			table.cartaoId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("uuid_ops"),
		),
		index("lancamentos_categoria_id_idx").using(
			"btree",
			table.categoriaId.asc().nullsLast().op("uuid_ops"),
		),
		index("lancamentos_conta_id_idx").using(
			"btree",
			table.contaId.asc().nullsLast().op("uuid_ops"),
		),
		uniqueIndex("lancamentos_ofx_fit_id_user_id_idx")
			.using(
				"btree",
				table.userId.asc().nullsLast().op("text_ops"),
				table.ofxFitId.asc().nullsLast().op("text_ops"),
			)
			.where(sql`(ofx_fit_id IS NOT NULL)`),
		index("lancamentos_pagador_id_period_idx").using(
			"btree",
			table.pagadorId.asc().nullsLast().op("uuid_ops"),
			table.periodo.asc().nullsLast().op("uuid_ops"),
		),
		index("lancamentos_series_id_idx").using(
			"btree",
			table.seriesId.asc().nullsLast().op("uuid_ops"),
		),
		index("lancamentos_transfer_id_idx").using(
			"btree",
			table.transferId.asc().nullsLast().op("uuid_ops"),
		),
		index("lancamentos_user_id_condition_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.condicao.asc().nullsLast().op("text_ops"),
		),
		index("lancamentos_user_id_pagador_id_period_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("uuid_ops"),
			table.pagadorId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("text_ops"),
		),
		index("lancamentos_user_id_period_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("text_ops"),
		),
		index("lancamentos_user_id_period_type_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.periodo.asc().nullsLast().op("text_ops"),
			table.tipoTransacao.asc().nullsLast().op("text_ops"),
		),
		index("lancamentos_user_id_purchase_date_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.dataCompra.asc().nullsLast().op("date_ops"),
		),
		index("lancamentos_user_id_split_group_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.splitGroupId.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.antecipacaoId],
			foreignColumns: [antecipacoesParcelas.id],
			name: "lancamentos_antecipacao_id_antecipacoes_parcelas_id_fk",
		}).onDelete("set null"),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "lancamentos_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.cartaoId],
			foreignColumns: [cartoes.id],
			name: "lancamentos_cartao_id_cartoes_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
		foreignKey({
			columns: [table.contaId],
			foreignColumns: [contas.id],
			name: "lancamentos_conta_id_contas_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
		foreignKey({
			columns: [table.categoriaId],
			foreignColumns: [categorias.id],
			name: "lancamentos_categoria_id_categorias_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
		foreignKey({
			columns: [table.pagadorId],
			foreignColumns: [pagadores.id],
			name: "lancamentos_pagador_id_pagadores_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
		foreignKey({
			columns: [table.investimentoId],
			foreignColumns: [investimentos.id],
			name: "lancamentos_investimento_id_investimentos_id_fk",
		}).onDelete("set null"),
	],
);

export const user = pgTable(
	"user",
	{
		id: text().primaryKey().notNull(),
		name: text().notNull(),
		email: text().notNull(),
		emailVerified: boolean().notNull(),
		image: text(),
		createdAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
		updatedAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
	},
	(table) => [unique("user_email_unique").on(table.email)],
);

export const verification = pgTable("verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp({ withTimezone: true, mode: "string" }).notNull(),
	createdAt: timestamp({ withTimezone: true, mode: "string" }),
	updatedAt: timestamp({ withTimezone: true, mode: "string" }),
});

export const preferenciasUsuario = pgTable(
	"preferencias_usuario",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		extratoNoteAsColumn: boolean("extrato_note_as_column")
			.default(false)
			.notNull(),
		lancamentosColumnOrder: jsonb("lancamentos_column_order"),
		attachmentMaxSizeMb: integer("attachment_max_size_mb")
			.default(50)
			.notNull(),
		mostrarResumoLancamento: boolean("mostrar_resumo_lancamento")
			.default(true)
			.notNull(),
		dashboardWidgets: jsonb("dashboard_widgets"),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		taxaCdiAnual: numeric("taxa_cdi_anual", { precision: 6, scale: 4 })
			.default("0.1315")
			.notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "preferencias_usuario_user_id_user_id_fk",
		}).onDelete("cascade"),
		unique("preferencias_usuario_user_id_unique").on(table.userId),
	],
);

export const investimentos = pgTable(
	"investimentos",
	{
		id: uuid().defaultRandom().primaryKey().notNull(),
		userId: text("user_id").notNull(),
		contaId: uuid("conta_id").notNull(),
		nome: text().notNull(),
		tipo: text().notNull(),
		pctCdi: numeric("pct_cdi", { precision: 5, scale: 2 }).notNull(),
		faixasCdi: jsonb("faixas_cdi"),
		dataInicio: date("data_inicio").notNull(),
		dataVencimento: date("data_vencimento"),
		status: text().default("ativo").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
		saldoInicial: numeric("saldo_inicial", { precision: 12, scale: 2 })
			.default("0")
			.notNull(),
	},
	(table) => [
		index("investimentos_conta_id_idx").using(
			"btree",
			table.contaId.asc().nullsLast().op("uuid_ops"),
		),
		index("investimentos_user_id_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
		),
		index("investimentos_user_id_status_idx").using(
			"btree",
			table.userId.asc().nullsLast().op("text_ops"),
			table.status.asc().nullsLast().op("text_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "investimentos_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.contaId],
			foreignColumns: [contas.id],
			name: "investimentos_conta_id_contas_id_fk",
		})
			.onUpdate("cascade")
			.onDelete("cascade"),
	],
);

export const lancamentoAnexos = pgTable(
	"lancamento_anexos",
	{
		lancamentoId: uuid("lancamento_id").notNull(),
		anexoId: uuid("anexo_id").notNull(),
	},
	(table) => [
		index("lancamento_anexos_anexo_id_idx").using(
			"btree",
			table.anexoId.asc().nullsLast().op("uuid_ops"),
		),
		foreignKey({
			columns: [table.lancamentoId],
			foreignColumns: [lancamentos.id],
			name: "lancamento_anexos_lancamento_id_lancamentos_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.anexoId],
			foreignColumns: [anexos.id],
			name: "lancamento_anexos_anexo_id_anexos_id_fk",
		}).onDelete("cascade"),
		primaryKey({
			columns: [table.lancamentoId, table.anexoId],
			name: "lancamento_anexos_lancamento_id_anexo_id_pk",
		}),
	],
);

export const establishmentLogos = pgTable(
	"establishment_logos",
	{
		userId: text("user_id").notNull(),
		nameKey: text("name_key").notNull(),
		domain: text().notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "establishment_logos_user_id_user_id_fk",
		}).onDelete("cascade"),
		primaryKey({
			columns: [table.userId, table.nameKey],
			name: "establishment_logos_user_id_name_key_pk",
		}),
	],
);

export const importCategoryMappings = pgTable(
	"import_category_mappings",
	{
		userId: text("user_id").notNull(),
		descriptionKey: text("description_key").notNull(),
		categoryId: uuid("category_id").notNull(),
		updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" })
			.defaultNow()
			.notNull(),
	},
	(table) => [
		index("import_category_mappings_category_id_idx").using(
			"btree",
			table.categoryId.asc().nullsLast().op("uuid_ops"),
		),
		foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "import_category_mappings_user_id_user_id_fk",
		}).onDelete("cascade"),
		foreignKey({
			columns: [table.categoryId],
			foreignColumns: [categorias.id],
			name: "import_category_mappings_category_id_categorias_id_fk",
		}).onDelete("cascade"),
		primaryKey({
			columns: [table.userId, table.descriptionKey],
			name: "import_category_mappings_user_id_description_key_pk",
		}),
	],
);
