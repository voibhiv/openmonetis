CREATE TABLE "investimentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"conta_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"tipo" text NOT NULL,
	"pct_cdi" numeric(5, 2) NOT NULL,
	"faixas_cdi" jsonb,
	"data_inicio" date NOT NULL,
	"data_vencimento" date,
	"status" text DEFAULT 'ativo' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lancamentos" ADD COLUMN "investimento_id" uuid;--> statement-breakpoint
ALTER TABLE "preferencias_usuario" ADD COLUMN "taxa_cdi_anual" numeric(6, 4) DEFAULT '0.1315' NOT NULL;--> statement-breakpoint
ALTER TABLE "investimentos" ADD CONSTRAINT "investimentos_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "investimentos" ADD CONSTRAINT "investimentos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX "investimentos_user_id_idx" ON "investimentos" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "investimentos_conta_id_idx" ON "investimentos" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "investimentos_user_id_status_idx" ON "investimentos" USING btree ("user_id","status");--> statement-breakpoint
ALTER TABLE "lancamentos" ADD CONSTRAINT "lancamentos_investimento_id_investimentos_id_fk" FOREIGN KEY ("investimento_id") REFERENCES "public"."investimentos"("id") ON DELETE set null ON UPDATE no action;