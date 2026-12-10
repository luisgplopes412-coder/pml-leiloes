# Imóveis em leilão judicial — pipeline (projeto secundário)

> Separado do PLANEJAMENTO.md em 2026-12-07. Foco atual do projeto é RFB; este módulo segue como aba 1 do `PML-Leiloes.html`.

> Documento vivo. Construído **aos poucos**, validando tudo em conjunto.
> Legenda: ✅ validado · 🟡 a confirmar com você · ⚪ decidir mais adiante

Última atualização: 2026-06-07

---

## 1. Visão geral

Ferramenta para **gerir o pipeline de oportunidades de compra de apartamentos em leilão judicial**.
A pessoa cadastra uma oportunidade (link do leilão + dados), a plataforma **calcula os custos de
aquisição e o lucro/margem estimados**, e acompanha a oportunidade pelas etapas até a venda.

**Filosofia:** começar bem básico e ir construindo pouco a pouco, validando cada funcionalidade
antes de adicioná-la. Portfólio fica para uma fase futura — **agora é só pipeline**.

---

## 2. Decisões já validadas ✅

| Tema | Decisão |
|---|---|
| Valor de aquisição | **Lance manual** — você digita o lance pretendido; os custos incidem sobre ele |
| Resultado principal | **Lucro (R$) e Margem (%)** estimados |
| Link do leilão | **Só guardado como referência** — dados preenchidos manualmente (sem extração automática na v1) |
| Onde roda / quem usa | **Local, single-user, no navegador** (v1). Caminho para nuvem/SaaS fica para depois |
| Etapas do pipeline | **Enxuto (4 + descarte):** Em análise → Vou dar lance → Arrematado → Vendido · (+ Descartado/Perdido) |
| Tela principal | **Tabela/lista** com coluna de **data do leilão**, podendo **ordenar e filtrar** |
| Alíquotas | **Pré-preenchidas (ITBI 3% · custas 1% · comissão leiloeiro 5%) e editáveis por imóvel** |
| ID do leilão | **Gerado do URL** em formato próprio (ex.: `LJ-3F9K2A`), em coluna própria |
| Nome do imóvel | **Sugerido a partir do URL**, editável |
| Ocupação | Coluna **Sim/Não** (imóvel ocupado?) |
| Ordenação/Filtro | **Todas as colunas** podem ser ordenadas e filtradas |
| Totalizadores | **Sempre visíveis** no rodapé, refletindo os filtros aplicados |
| Atratividade | **1 = mais atrativo** (prioridade 1), 3 = menos atrativo |
| Margem | **Sobre o investido** — Lucro ÷ Investimento total |
| Custos extras | **Campos nomeados:** reforma, condomínio em atraso, IPTU em atraso, desocupação |

---

## 3. Modelo de dados (uma oportunidade) 🟡

Campos propostos para o cadastro de cada imóvel:

| Campo | Tipo | Obrigatório | Observação |
|---|---|---|---|
| Link do leilão | URL | sim | Referência (abre em nova aba) + base do ID e do nome |
| ID do leilão | auto | — | **Gerado do URL** (formato próprio, ex.: `LJ-3F9K2A`), somente leitura |
| Nome do imóvel | texto | sim | **Sugerido a partir do URL**, editável |
| Data do leilão | data | sim | Usada para ordenar/filtrar na tabela |
| Atratividade | 1–3 | sim | **1 = mais atrativo** (prioridade 1), 3 = menos |
| Ocupação | Sim/Não | sim | Imóvel ocupado? (relevante em leilão judicial) |
| Lance pretendido (R$) | número | sim | Base dos custos |
| Valor almejado de venda (R$) | número | sim | Base do lucro |
| ITBI (%) | número | sim | Pré-preenchido **3%**, editável |
| Custas (%) | número | sim | Pré-preenchido **1%**, editável |
| Comissão leiloeiro (%) | número | sim | Pré-preenchido **5%**, editável |
| Reforma (R$) | número | não | Custo estimado de reforma |
| Condomínio em atraso (R$) | número | não | Dívida de condomínio assumida |
| IPTU em atraso (R$) | número | não | Dívida de IPTU assumida |
| Desocupação (R$) | número | não | Custos de desocupação / honorários |
| Outros custos (R$) | número | não | Catch-all para o que não se encaixar acima |
| Etapa | seleção | sim | Uma das 4 etapas (+ Descartado) |
| Observações | texto longo | não | Anotações livres |

**Campos derivados / calculados (somente leitura):**
- **ID do leilão** — gerado do URL (formato próprio)
- ITBI (R$), Custas (R$), Comissão (R$)
- **Investimento total / all-in (R$)**
- **Lucro estimado (R$)**
- **Margem (%) sobre o investido**
- **Dias até o leilão** — derivado da data do leilão

---

## 4. Fórmulas ✅

```
ITBI (R$)      = Lance × ITBI%            (padrão 3%)
Custas (R$)    = Lance × Custas%          (padrão 1%)
Comissão (R$)  = Lance × Comissão%        (padrão 5%)

Custos extras  = Reforma + Condomínio em atraso + IPTU em atraso + Desocupação + Outros

Investimento total = Lance + ITBI + Custas + Comissão + Custos extras

Lucro estimado = Valor almejado de venda − Investimento total

Margem (%)     = Lucro estimado ÷ Investimento total × 100      (sobre o investido)
```

⚪ **Custos de venda ainda não entram no lucro** (corretagem na revenda ~6%, IR sobre ganho de
capital ~15%). Por ora o lucro é **bruto da revenda**. Podemos incluir depois.

---

## 5. Tela principal (v1) ✅

Uma **tabela** com as oportunidades, uma linha por imóvel. Colunas previstas:

`ID leilão · Nome do imóvel · Comentários · Atratividade · Ocupação · Data do leilão · Dias até o leilão · Lance · Investimento total · Venda almejada · Lucro · Margem % · Etapa · [ações]`

- **Ordenar e filtrar em TODAS as colunas** (clique no cabeçalho ordena; linha de filtros abaixo).
- **Totalizadores sempre visíveis** no rodapé: nº de imóveis, Σ lance, Σ investimento, Σ venda, Σ lucro e margem agregada — **refletindo os filtros aplicados**.
- Botão **"+ Nova oportunidade"** abre o formulário do §3.
- Ações por linha: **editar**, **abrir link**, **excluir**.
- **Comentários por imóvel:** coluna com balão + contador; clicar abre um **painel lateral** para escrever e ver comentários (com data; excluir individual). Dados salvos junto da oportunidade.
- **Detecção de leilão duplicado:** ao colar um link cujo ID já existe, o formulário avisa na hora (mostrando o ID e o imóvel já cadastrado) e, ao salvar, pede confirmação.
- Botões **Exportar / Importar** (JSON) para backup dos dados.

---

## 6. Em aberto — para validar agora

Tudo resolvido nesta rodada ✅ — registrado no §2, §3 e §4:
1. **Atratividade:** 1 = mais atrativo.
2. **Margem:** sobre o investido (`Lucro ÷ Investimento total`).
3. **Custos extras:** campos nomeados (reforma, condomínio em atraso, IPTU em atraso, desocupação) + "Outros".

---

## 7. Adiado de propósito — decidir mais adiante ⚪

- **Persistência dos dados** (onde/como salvar de forma durável; exportar/importar; backup).
- **Extração automática** dos dados a partir do link do leilão.
- **Etapas operacionais** mais detalhadas (Imissão/Desocupação, Reforma, À venda).
- **Custos de venda** (corretagem, IR ganho de capital) no cálculo de lucro.
- **Nuvem / login / multiusuário** (virar SaaS de verdade).
- **Módulo de portfólio** (fase futura, fora do escopo atual).

---

## 8. Status e próximos passos

**v1 construída** em `PML-Leiloes.html` (arquivo único, abre no navegador; dados salvos no
navegador via localStorage; com Exportar/Importar JSON). Passou por revisão multi-agente —
finanças ✅, segurança ✅, lógica ✅, requisitos ✅ (3 ajustes menores já aplicados).

Próximos passos sugeridos (a validar):
1. Você usa a v1 e me traz ajustes (campos, colunas, comportamento).
2. **Persistência durável** dos dados (hoje só no navegador) — primeiro item da fila do §7.
3. Conforme o uso, decidir os demais itens ⚪ do §7 (custos de venda, extração automática,
   nuvem/login, portfólio).

---
