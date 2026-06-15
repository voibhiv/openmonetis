import { relations } from "drizzle-orm/relations";
import {
	account,
	anexos,
	anotacoes,
	antecipacoesParcelas,
	cartoes,
	categorias,
	compartilhamentosPagador,
	contas,
	dashboardNotificationStates,
	establishmentLogos,
	faturas,
	importCategoryMappings,
	insightsSalvos,
	investimentos,
	lancamentoAnexos,
	lancamentos,
	orcamentos,
	pagadores,
	passkey,
	preferenciasUsuario,
	preLancamentos,
	session,
	tokensApi,
	user,
} from "./schema";

export const tokensApiRelations = relations(tokensApi, ({ one }) => ({
	user: one(user, {
		fields: [tokensApi.userId],
		references: [user.id],
	}),
}));

export const userRelations = relations(user, ({ many }) => ({
	tokensApis: many(tokensApi),
	anexos: many(anexos),
	orcamentos: many(orcamentos),
	categorias: many(categorias),
	contas: many(contas),
	cartoes: many(cartoes),
	dashboardNotificationStates: many(dashboardNotificationStates),
	accounts: many(account),
	antecipacoesParcelas: many(antecipacoesParcelas),
	faturas: many(faturas),
	anotacoes: many(anotacoes),
	preLancamentos: many(preLancamentos),
	compartilhamentosPagadors_sharedWithUserId: many(compartilhamentosPagador, {
		relationName: "compartilhamentosPagador_sharedWithUserId_user_id",
	}),
	compartilhamentosPagadors_createdByUserId: many(compartilhamentosPagador, {
		relationName: "compartilhamentosPagador_createdByUserId_user_id",
	}),
	passkeys: many(passkey),
	insightsSalvos: many(insightsSalvos),
	sessions: many(session),
	pagadores: many(pagadores),
	lancamentos: many(lancamentos),
	preferenciasUsuarios: many(preferenciasUsuario),
	investimentos: many(investimentos),
	establishmentLogos: many(establishmentLogos),
	importCategoryMappings: many(importCategoryMappings),
}));

export const anexosRelations = relations(anexos, ({ one, many }) => ({
	user: one(user, {
		fields: [anexos.userId],
		references: [user.id],
	}),
	lancamentoAnexos: many(lancamentoAnexos),
}));

export const orcamentosRelations = relations(orcamentos, ({ one }) => ({
	user: one(user, {
		fields: [orcamentos.userId],
		references: [user.id],
	}),
	categoria: one(categorias, {
		fields: [orcamentos.categoriaId],
		references: [categorias.id],
	}),
}));

export const categoriasRelations = relations(categorias, ({ one, many }) => ({
	orcamentos: many(orcamentos),
	user: one(user, {
		fields: [categorias.userId],
		references: [user.id],
	}),
	antecipacoesParcelas: many(antecipacoesParcelas),
	lancamentos: many(lancamentos),
	importCategoryMappings: many(importCategoryMappings),
}));

export const contasRelations = relations(contas, ({ one, many }) => ({
	user: one(user, {
		fields: [contas.userId],
		references: [user.id],
	}),
	cartoes: many(cartoes),
	lancamentos: many(lancamentos),
	investimentos: many(investimentos),
}));

export const cartoesRelations = relations(cartoes, ({ one, many }) => ({
	user: one(user, {
		fields: [cartoes.userId],
		references: [user.id],
	}),
	conta: one(contas, {
		fields: [cartoes.contaId],
		references: [contas.id],
	}),
	faturas: many(faturas),
	lancamentos: many(lancamentos),
}));

export const dashboardNotificationStatesRelations = relations(
	dashboardNotificationStates,
	({ one }) => ({
		user: one(user, {
			fields: [dashboardNotificationStates.userId],
			references: [user.id],
		}),
	}),
);

export const accountRelations = relations(account, ({ one }) => ({
	user: one(user, {
		fields: [account.userId],
		references: [user.id],
	}),
}));

export const antecipacoesParcelasRelations = relations(
	antecipacoesParcelas,
	({ one, many }) => ({
		lancamento: one(lancamentos, {
			fields: [antecipacoesParcelas.lancamentoId],
			references: [lancamentos.id],
			relationName: "antecipacoesParcelas_lancamentoId_lancamentos_id",
		}),
		pagadore: one(pagadores, {
			fields: [antecipacoesParcelas.pagadorId],
			references: [pagadores.id],
		}),
		categoria: one(categorias, {
			fields: [antecipacoesParcelas.categoriaId],
			references: [categorias.id],
		}),
		user: one(user, {
			fields: [antecipacoesParcelas.userId],
			references: [user.id],
		}),
		lancamentos: many(lancamentos, {
			relationName: "lancamentos_antecipacaoId_antecipacoesParcelas_id",
		}),
	}),
);

export const lancamentosRelations = relations(lancamentos, ({ one, many }) => ({
	antecipacoesParcelas: many(antecipacoesParcelas, {
		relationName: "antecipacoesParcelas_lancamentoId_lancamentos_id",
	}),
	preLancamentos: many(preLancamentos),
	antecipacoesParcela: one(antecipacoesParcelas, {
		fields: [lancamentos.antecipacaoId],
		references: [antecipacoesParcelas.id],
		relationName: "lancamentos_antecipacaoId_antecipacoesParcelas_id",
	}),
	user: one(user, {
		fields: [lancamentos.userId],
		references: [user.id],
	}),
	cartoe: one(cartoes, {
		fields: [lancamentos.cartaoId],
		references: [cartoes.id],
	}),
	conta: one(contas, {
		fields: [lancamentos.contaId],
		references: [contas.id],
	}),
	categoria: one(categorias, {
		fields: [lancamentos.categoriaId],
		references: [categorias.id],
	}),
	pagadore: one(pagadores, {
		fields: [lancamentos.pagadorId],
		references: [pagadores.id],
	}),
	investimento: one(investimentos, {
		fields: [lancamentos.investimentoId],
		references: [investimentos.id],
	}),
	lancamentoAnexos: many(lancamentoAnexos),
}));

export const pagadoresRelations = relations(pagadores, ({ one, many }) => ({
	antecipacoesParcelas: many(antecipacoesParcelas),
	compartilhamentosPagadors: many(compartilhamentosPagador),
	user: one(user, {
		fields: [pagadores.userId],
		references: [user.id],
	}),
	lancamentos: many(lancamentos),
}));

export const faturasRelations = relations(faturas, ({ one }) => ({
	user: one(user, {
		fields: [faturas.userId],
		references: [user.id],
	}),
	cartoe: one(cartoes, {
		fields: [faturas.cartaoId],
		references: [cartoes.id],
	}),
}));

export const anotacoesRelations = relations(anotacoes, ({ one }) => ({
	user: one(user, {
		fields: [anotacoes.userId],
		references: [user.id],
	}),
}));

export const preLancamentosRelations = relations(preLancamentos, ({ one }) => ({
	user: one(user, {
		fields: [preLancamentos.userId],
		references: [user.id],
	}),
	lancamento: one(lancamentos, {
		fields: [preLancamentos.lancamentoId],
		references: [lancamentos.id],
	}),
}));

export const compartilhamentosPagadorRelations = relations(
	compartilhamentosPagador,
	({ one }) => ({
		pagadore: one(pagadores, {
			fields: [compartilhamentosPagador.pagadorId],
			references: [pagadores.id],
		}),
		user_sharedWithUserId: one(user, {
			fields: [compartilhamentosPagador.sharedWithUserId],
			references: [user.id],
			relationName: "compartilhamentosPagador_sharedWithUserId_user_id",
		}),
		user_createdByUserId: one(user, {
			fields: [compartilhamentosPagador.createdByUserId],
			references: [user.id],
			relationName: "compartilhamentosPagador_createdByUserId_user_id",
		}),
	}),
);

export const passkeyRelations = relations(passkey, ({ one }) => ({
	user: one(user, {
		fields: [passkey.userId],
		references: [user.id],
	}),
}));

export const insightsSalvosRelations = relations(insightsSalvos, ({ one }) => ({
	user: one(user, {
		fields: [insightsSalvos.userId],
		references: [user.id],
	}),
}));

export const sessionRelations = relations(session, ({ one }) => ({
	user: one(user, {
		fields: [session.userId],
		references: [user.id],
	}),
}));

export const investimentosRelations = relations(
	investimentos,
	({ one, many }) => ({
		lancamentos: many(lancamentos),
		user: one(user, {
			fields: [investimentos.userId],
			references: [user.id],
		}),
		conta: one(contas, {
			fields: [investimentos.contaId],
			references: [contas.id],
		}),
	}),
);

export const preferenciasUsuarioRelations = relations(
	preferenciasUsuario,
	({ one }) => ({
		user: one(user, {
			fields: [preferenciasUsuario.userId],
			references: [user.id],
		}),
	}),
);

export const lancamentoAnexosRelations = relations(
	lancamentoAnexos,
	({ one }) => ({
		lancamento: one(lancamentos, {
			fields: [lancamentoAnexos.lancamentoId],
			references: [lancamentos.id],
		}),
		anexo: one(anexos, {
			fields: [lancamentoAnexos.anexoId],
			references: [anexos.id],
		}),
	}),
);

export const establishmentLogosRelations = relations(
	establishmentLogos,
	({ one }) => ({
		user: one(user, {
			fields: [establishmentLogos.userId],
			references: [user.id],
		}),
	}),
);

export const importCategoryMappingsRelations = relations(
	importCategoryMappings,
	({ one }) => ({
		user: one(user, {
			fields: [importCategoryMappings.userId],
			references: [user.id],
		}),
		categoria: one(categorias, {
			fields: [importCategoryMappings.categoryId],
			references: [categorias.id],
		}),
	}),
);
