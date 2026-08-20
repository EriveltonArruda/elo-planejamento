-- CreateEnum
CREATE TYPE "Perfil" AS ENUM ('DIRETORIA', 'PLANEJAMENTO', 'ADMIN');

-- CreateEnum
CREATE TYPE "TipoApi" AS ENUM ('ACAO', 'PROJETO', 'INICIATIVA');

-- CreateEnum
CREATE TYPE "SituacaoApi" AS ENUM ('NOVA', 'EM_ANDAMENTO', 'CONTINUIDADE', 'ENCERRAMENTO');

-- CreateEnum
CREATE TYPE "PrioridadeApi" AS ENUM ('ESSENCIAL', 'ALTA', 'MEDIA', 'BAIXA');

-- CreateEnum
CREATE TYPE "StatusApi" AS ENUM ('EM_ELABORACAO', 'REVISAO_INTERNA', 'ENVIADO', 'EM_ANALISE', 'AJUSTE_SOLICITADO', 'VALIDADO');

-- CreateEnum
CREATE TYPE "CategoriaNecessidade" AS ENUM ('SERVICOS_TERCEIROS', 'MATERIAL_CONSUMO', 'BENS_EQUIPAMENTOS', 'OBRAS_INSTALACOES', 'TECNOLOGIA', 'CAPACITACAO_EVENTOS', 'VIAGENS_DIARIAS', 'PESSOAL', 'TRIBUTOS_ENCARGOS', 'SEM_IMPACTO_ORCAMENTARIO', 'OUTROS');

-- CreateEnum
CREATE TYPE "StatusTecnico" AS ENUM ('NAO_INICIADO', 'EM_ANALISE', 'AJUSTE_SOLICITADO', 'VALIDADO');

-- CreateEnum
CREATE TYPE "TipoEntidadeHistorico" AS ENUM ('API', 'ITEM');

-- CreateTable
CREATE TABLE "organizacoes" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organizacoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "organizacao_id" TEXT NOT NULL,
    "diretoria_id" TEXT,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "perfil" "Perfil" NOT NULL DEFAULT 'DIRETORIA',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diretorias" (
    "id" TEXT NOT NULL,
    "organizacao_id" TEXT NOT NULL,
    "sigla" TEXT NOT NULL,
    "nome" TEXT NOT NULL,

    CONSTRAINT "diretorias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "objetivos_estrategicos" (
    "id" TEXT NOT NULL,
    "organizacao_id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,

    CONSTRAINT "objetivos_estrategicos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "okrs" (
    "id" TEXT NOT NULL,
    "objetivo_estrategico_id" TEXT NOT NULL,
    "diretoria_id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,

    CONSTRAINT "okrs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "krs" (
    "id" TEXT NOT NULL,
    "okr_id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "formula" TEXT,
    "periodicidade" TEXT,
    "fonte_dados" TEXT,
    "meta_2026" DOUBLE PRECISION,
    "ativo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "krs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "naturezas_despesa" (
    "id" TEXT NOT NULL,
    "organizacao_id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "pendente_revisao" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "naturezas_despesa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "apis" (
    "id" TEXT NOT NULL,
    "codigo" TEXT NOT NULL,
    "kr_id" TEXT NOT NULL,
    "diretoria_id" TEXT NOT NULL,
    "gerencia_unidade" TEXT,
    "responsavel" TEXT,
    "titulo" TEXT NOT NULL,
    "tipo" "TipoApi" NOT NULL,
    "situacao" "SituacaoApi" NOT NULL DEFAULT 'NOVA',
    "prioridade" "PrioridadeApi" NOT NULL,
    "problema" TEXT NOT NULL,
    "o_que_sera_feito" TEXT NOT NULL,
    "entrega_concreta" TEXT NOT NULL,
    "como_contribui_para_kr" TEXT,
    "unidade_medida" TEXT,
    "meta_fisica_2027" DOUBLE PRECISION,
    "beneficiarios" TEXT,
    "local" TEXT,
    "prazo" TEXT,
    "dependencias" TEXT,
    "consequencia_nao_realizacao" TEXT,
    "observacoes" TEXT,
    "status" "StatusApi" NOT NULL DEFAULT 'EM_ELABORACAO',
    "criado_por_id" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "apis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itens_orcamentarios" (
    "id" TEXT NOT NULL,
    "api_id" TEXT NOT NULL,
    "categoria" "CategoriaNecessidade" NOT NULL,
    "necessidade" TEXT NOT NULL,
    "justificativa" TEXT,
    "quantidade_2027" DOUBLE PRECISION NOT NULL,
    "unidade" TEXT,
    "valor_unitario" DOUBLE PRECISION NOT NULL,
    "num_ocorrencias" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "custo_previsto_2027" DOUBLE PRECISION NOT NULL,
    "estimativa_2028" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "estimativa_2029" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "estimativa_2030" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "estimativa_2031" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total_2027_2031" DOUBLE PRECISION NOT NULL,
    "natureza_despesa_id" TEXT,
    "centro_resultado" TEXT,
    "conta" TEXT,
    "fonte" TEXT,
    "status_tecnico" "StatusTecnico" NOT NULL DEFAULT 'NAO_INICIADO',
    "observacao_tecnica" TEXT,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "itens_orcamentarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historico_status" (
    "id" TEXT NOT NULL,
    "entidade_tipo" "TipoEntidadeHistorico" NOT NULL,
    "api_id" TEXT,
    "status_anterior" TEXT,
    "status_novo" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacao" TEXT,

    CONSTRAINT "historico_status_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "organizacoes_slug_key" ON "organizacoes"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "diretorias_organizacao_id_sigla_key" ON "diretorias"("organizacao_id", "sigla");

-- CreateIndex
CREATE UNIQUE INDEX "objetivos_estrategicos_organizacao_id_codigo_key" ON "objetivos_estrategicos"("organizacao_id", "codigo");

-- CreateIndex
CREATE UNIQUE INDEX "krs_codigo_key" ON "krs"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "naturezas_despesa_organizacao_id_codigo_key" ON "naturezas_despesa"("organizacao_id", "codigo");

-- CreateIndex
CREATE UNIQUE INDEX "apis_codigo_key" ON "apis"("codigo");

-- CreateIndex
CREATE INDEX "apis_diretoria_id_idx" ON "apis"("diretoria_id");

-- CreateIndex
CREATE INDEX "itens_orcamentarios_api_id_idx" ON "itens_orcamentarios"("api_id");

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_organizacao_id_fkey" FOREIGN KEY ("organizacao_id") REFERENCES "organizacoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_diretoria_id_fkey" FOREIGN KEY ("diretoria_id") REFERENCES "diretorias"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diretorias" ADD CONSTRAINT "diretorias_organizacao_id_fkey" FOREIGN KEY ("organizacao_id") REFERENCES "organizacoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "objetivos_estrategicos" ADD CONSTRAINT "objetivos_estrategicos_organizacao_id_fkey" FOREIGN KEY ("organizacao_id") REFERENCES "organizacoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "okrs" ADD CONSTRAINT "okrs_objetivo_estrategico_id_fkey" FOREIGN KEY ("objetivo_estrategico_id") REFERENCES "objetivos_estrategicos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "okrs" ADD CONSTRAINT "okrs_diretoria_id_fkey" FOREIGN KEY ("diretoria_id") REFERENCES "diretorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "krs" ADD CONSTRAINT "krs_okr_id_fkey" FOREIGN KEY ("okr_id") REFERENCES "okrs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "naturezas_despesa" ADD CONSTRAINT "naturezas_despesa_organizacao_id_fkey" FOREIGN KEY ("organizacao_id") REFERENCES "organizacoes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apis" ADD CONSTRAINT "apis_kr_id_fkey" FOREIGN KEY ("kr_id") REFERENCES "krs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apis" ADD CONSTRAINT "apis_diretoria_id_fkey" FOREIGN KEY ("diretoria_id") REFERENCES "diretorias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "apis" ADD CONSTRAINT "apis_criado_por_id_fkey" FOREIGN KEY ("criado_por_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itens_orcamentarios" ADD CONSTRAINT "itens_orcamentarios_api_id_fkey" FOREIGN KEY ("api_id") REFERENCES "apis"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "itens_orcamentarios" ADD CONSTRAINT "itens_orcamentarios_natureza_despesa_id_fkey" FOREIGN KEY ("natureza_despesa_id") REFERENCES "naturezas_despesa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_status" ADD CONSTRAINT "historico_status_api_id_fkey" FOREIGN KEY ("api_id") REFERENCES "apis"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historico_status" ADD CONSTRAINT "historico_status_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
