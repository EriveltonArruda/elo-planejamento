# Dados extraídos da planilha real da ADEPE

Extraído de `PLANILHA_DE_PLANEJAMENTO_ADEPE_2026_-_CompiladoV2.xlsx` em 16/08/2026.
Use estes arquivos como seed data no Claude Code — evita reparsear a planilha inteira lá.

## Arquivos

- **`diretorias.json`** — as 10 Diretorias (sigla + nome completo). Fonte: nomes das abas + linha de cabeçalho de cada aba.
- **`krs_extraidos.json`** — 297 KRs, cada um já vinculado à sua Diretoria, ao Objetivo Estratégico e ao OKR "pai". Inclui descrição, fórmula de medição, periodicidade, fonte de dados e meta 2026.
- **`naturezas_despesa.json`** — 178 Naturezas de Despesa distintas (código + nome), extraídas da aba "Orçamento Geral". Use isso para o dropdown de Natureza no cadastro de item orçamentário.
- **`conflitos_natureza_despesa.json`** — 28 códigos de Natureza que aparecem com nomes diferentes em linhas diferentes da planilha original (provável erro de digitação/copy-paste na fonte). **Não usei nenhum critério pra escolher qual nome está certo** — cada `naturezas_despesa.json` ficou com a primeira variação encontrada. Antes de usar em produção, alguém da ADEPE (Planejamento/Orçamento) precisa validar esses 28 códigos.

## Observações importantes para quem for montar o schema

1. **A aba "DP" (Diretoria da Presidência) não tem KRs**, só orçamento — parece não ter OKRs próprios. Confirmar se isso é esperado ou se falta preencher.
2. **297 KRs nas abas por Diretoria** vs **95 KRs nas abas "OKRs - OBJETIVO ESTRATÉGICO 1/2/3"** — são conjuntos diferentes. As abas por Diretoria parecem ser a fonte mais completa (é a que foi usada aqui). As abas "OKRs - OBJETIVO ESTRATÉGICO X" parecem ser um recorte numerado/consolidado, possivelmente desatualizado. Vale confirmar com o Planejamento qual é a fonte oficial antes de ir pra produção.
3. O modelo de dados combinado (planilha + o que o solicitante confirmou):
   `Diretoria → Objetivo Estratégico → OKR → KR → API (Ação/Projeto/Iniciativa) → Item orçamentário → Natureza de Despesa`
