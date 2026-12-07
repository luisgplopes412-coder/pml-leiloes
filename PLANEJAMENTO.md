# Planejamento — SaaS de Pipeline para Leilões Judiciais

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

## 9. Módulo 2 — Leilões RFB (Screening) ✅ construído

> **Construído** como 2ª aba em `PML-Leiloes.html` (dados próprios em `localStorage` chave
> `pml_rfb_v1`; Exportar/Importar por aba). Verificado: sintaxe ✅, alinhamento ✅, sem XSS ✅,
> módulo de apartamentos intacto ✅.


Segunda **aba** no mesmo `PML-Leiloes.html`, paralela ao pipeline de apartamentos, para
**triagem rápida dos leilões eletrônicos da Receita Federal (SLE)** com controle e lembretes.

**Contexto RFB (pesquisado):** lotes fechados de mercadorias apreendidas; cada lote tem
descrição, lance mínimo, unidade da RFB (local), edital e datas (proposta → sessão de lances).
Custo real = lance + **ICMS** (estadual, varia por UF/produto) + retirada/transporte. Retirada
em até 30 dias. Acesso por gov.br Prata/Ouro → e-CAC. **Sem importação automática** (login + JS).

### Decisões validadas ✅
| Tema | Decisão |
|---|---|
| Estrutura | **2 abas no mesmo HTML** (navegação no topo); dados separados por aba |
| Foco | **Geral** — qualquer lote atrativo; filtro por categoria e UF |
| Custos na triagem | **Leve** — lance mínimo + revenda estimada + atratividade; ICMS/retirada só nos promissores (opcional) |
| Lembretes | **Radar de prazos no app + botão "Adicionar ao calendário (.ics)"** (lembrete real no Outlook) |
| Entrada de dados | **Manual** (link do edital como referência) |

### Campos propostos 🟡
Lote/título · Link do edital · **Unidade RFB (cidade-UF)** · **Categoria** (Eletrônicos, Veículos,
Informática, Vestuário, Eletrodomésticos, Diversos) · Lance mínimo (R$) · Valor estimado de
revenda (R$) · Atratividade (1–3; **1 = mais atrativo**) · **Decisão** (A avaliar / Interessante /
Vou dar lance / Descartado / Arrematado) · **Prazo de propostas** (data) · Data da sessão (data) ·
Observações · *(opcional, recolhível)* ICMS (%) e Retirada/transporte (R$).

### Cálculos (leves) 🟡
- **Potencial bruto** = Revenda estimada − Lance mínimo.
- *(se ICMS% e retirada preenchidos)* Custo total = Lance + Lance×ICMS% + Retirada; **Margem** = (Revenda − Custo) ÷ Custo.
- **Dias até o prazo** de propostas.

### Tela (tabela de screening) 🟡
Colunas: `Lote · Categoria · Unidade (UF) · Lance mínimo · Revenda estim. · Potencial · Atratividade · Decisão · Prazo propostas · Dias até · 📅 · [ações]`.
Ordenável/filtrável (dropdowns). Totalizadores: nº de lotes, Σ lance mínimo, Σ revenda, Σ potencial.

### Radar de prazos + lembretes 🟡
- Ao abrir a aba: destaque "X lotes com prazo nos próximos 7 dias"; linha colorida por urgência (vermelho ≤2 dias, amarelo ≤7).
- Botão **📅 (.ics)** por lote → baixa evento do prazo de propostas (com alarme 1 dia antes) para importar no Outlook.
- Ao marcar "Arrematado": opção de gerar .ics do **prazo de retirada (30 dias)**.

### Fora do escopo (constraints) ⚪
- ~~Importação automática do portal RFB~~ → **agora em curso** (ver §10).
- Notificação com o app fechado (por isso o .ics/Outlook é o mecanismo de lembrete real).

---

## 10. RFB — captação automática + underwriting ✅ Fase B construída

> **Construído:** extensão `rfb-extension/` (busca editais → lotes+fotos → gera JSON) + **galeria de
> underwriting** na aba RFB (⬇ Importar lotes, grid com fotos, filtros por categoria/unidade/decisão,
> marcar atratividade/Interessante/Descartar em 1 clique, ficha/lightbox com fotos grandes + descrição).
> Os aprovados alimentam a tabela/radar/.ics. A extensão de recon (`rfb-extension-recon/`) cumpriu o
> papel e pode ser removida.


**Objetivo:** acabar com o lançamento manual. Puxar lotes + **fotos** direto do portal RFB e ter
uma visão de **galeria + ficha** para underwriting rápido (sem ir e voltar no portal lento).

### Decisões ✅
| Tema | Decisão |
|---|---|
| Acesso aos dados | **Público** — lotes/descrições/valores/fotos visíveis **sem login** (login só para dar lance) |
| Forma de captação | **Extensão do Edge** (1 clique puxa os lotes+fotos; usa o navegador; sem Python/servidor) |
| Visão de underwriting | **Galeria com fotos + ficha/lightbox** por lote (marcar atratividade/decisão sem sair do app) |
| Entrada manual | Mantida como **fallback** |

### Realidade técnica / pré-requisito 🟡
O portal é um **app JavaScript** com estrutura de dados desconhecida → **não dá para construir o
extrator às cegas**. Antes de codar, precisamos **capturar 1 amostra real** de um edital (nomes dos
campos + URLs das imagens). Plano em 2 fases:
- **Fase A — Recon:** captura (HAR via DevTools, ou extensão de recon) → mapear campos e URLs de fotos.
- **Fase B — Construção:** extensão de 1 clique (puxa lotes+fotos) + galeria/ficha + lembretes (.ics/radar já feitos).

### Constraints ⚪
- Extensão instalada em **modo desenvolvedor (unpacked)** no Edge.
- **Fragilidade:** se o portal mudar, a captação pode quebrar (manutenção pontual).
- Respeitar termos/ritmo do portal (uso pessoal de **dado público**, sem sobrecarregar o servidor).

### Mapa da API (descoberto na recon ✅)
Base: `https://www25.receita.fazenda.gov.br/sle-sociedade/api/`
- **`GET editais-disponiveis`** → `{ situacoes:[ { situacao, lista:[ edital ] } ] }`. Cada `edital`: `edital`,
  `edle` (= `unidade/numero/ano`, ex.: `800100/6/2026`), `codigoSituacao`, `permitePF`, `tipo`,
  `uaNm` (unidade), `cidade`, `dataInicioPropostas`, `dataFimPropostas`, `dataAberturaLances`, `lotes` (qtd).
- **`GET edital/{edle}`** → metadados + datas + **`listaLotes`** já com tudo: `nrAtribuido`, `tipo` (categoria),
  `valorMinimo`, `valorAvaliacao`, `possuiImagens`, `permitePF`, `imagens:[{ src, min, w, h }]`.
- **`GET lote/{edle}/{nrAtribuido}`** → detalhe + `itensDetalhesLote:[{ descricao, quantidade, unMedida, recintoArmazenador }]` + `imagens[]`.
- **Imagens:** URLs públicas em `storagegw.estaleiro.serpro.gov.br` (`src` = grande, `min` = miniatura).

### Fase B — proposta de construção
Extensão do Edge com uma **galeria ao vivo**: 1 clique → busca os editais → escolhe edital → mostra os
lotes como **cards com foto, valor mínimo, avaliação e tipo**; abrir um card = **ficha/lightbox** com
descrição e todas as fotos; marcar **atratividade/decisão** (salvo na extensão); **radar de prazos**
(usa `dataFimPropostas`); **exportar os aprovados** para a aba RFB do app + **.ics** do prazo.

### Refinamentos (pós-uso) ✅
- **Editais participáveis:** a extensão filtra por padrão só os **abertos** (prazo de propostas não encerrado);
  rótulo mostra `[ABERTO/EM BREVE]`, cidade, nº de lotes, prazo e `PF+PJ`/`só PJ`. Checkboxes:
  "Mostrar todos (inclui encerrados)" e "Só os que permitem PF".
- **Menu de editais no app:** barra de **chips** na aba RFB (vale para Tabela **e** Galeria) para
  **selecionar 1+ editais** a visualizar (multi-seleção; chip "Todos" limpa).
- **Imagens confirmadas:** URLs do SERPRO são **públicas (HTTP 200, sem referer)** — carregam fora do portal.
  Fotos vêm do **detalhe do lote** (`possuiImagens` da RFB é furado), e a extensão mostra o contador
  "(N com foto)". Nem todo edital tem foto (porto/caminhão às vezes não têm).
- **Link direto do lote:** o link de cada produto abre o **anúncio do lote**
  (`/portal/edital/{edle}/lote/{nr}`), não o edital. (Re-importar atualiza links antigos.)
- **Download múltiplo:** na extensão dá para **selecionar vários editais** (Ctrl/Shift) e baixar
  tudo num JSON combinado (`rfb-lotes-multi.json`).
- **Modelo de triagem simplificado:** **nota 1/2/3 = shortlist/prioridade** (dar nota já marca como
  interessante) + **✕ Descartar**. Removido o status "Interessante" (era redundante). Status de funil
  ("Vou dar lance"/"Arrematado") ficam na ficha. Galeria filtra por **categoria, unidade, decisão e
  atratividade**. Radar destaca **nota 1–2 / vou dar lance** com prazo próximo.
- **Desconto vs avaliação (2026-12-07):** `Desconto = (1 − Lance mínimo ÷ Avaliação RFB) × 100`.
  Aparece como coluna ordenável na tabela, etiqueta no card da galeria ("62% abaixo da aval."),
  opção de ordenação na galeria e linha de valores da ficha. Lotes sem avaliação mostram "—" e
  vão para o fim da ordenação.
- **Potencial só com revenda:** sem revenda estimada preenchida, o Potencial mostra "—" (antes
  aparecia negativo em vermelho nos lotes importados); o total do rodapé soma só os lotes com revenda.

### Pacote de qualidade de vida (2026-12-07) ✅
- **Ficha do lote salva sozinha** (observações, proposta, PF/PJ, hora, nota, decisão). Fechar com Esc,
  clicar fora ou ir para outro lote não perde mais nada. Botão "Salvar" virou só "Fechar".
- **Atalhos na ficha:** `1` `2` `3` nota · `D` descartar/reativar · `P` proposta feita · `←` `→` lote · `Esc`.
  A navegação usa a lista do momento em que a ficha foi aberta (não "se perde" ao descartar).
- **Foto em tela cheia:** clicar na foto da ficha amplia; `←` `→` trocam a foto; `Esc` fecha.
- **"Editar" não dá mais nota 1 sozinho** (nova opção "— sem nota"; lote manual novo também começa sem nota).
- **Filtros ativos visíveis:** faixa com etiquetas (× remove, "Limpar todos"). O filtro de edital escolhido
  na Galeria agora aparece também na Tabela.
- **Cabeçalho:** botão principal "⬇ Importar lotes da extensão"; exportar/restaurar foram para o menu
  **Backup ▾** (avisa que restaurar substitui os dados). Arquivo de backup leva a data no nome.
- **Lembrete de backup:** o menu mostra a data da última cópia; o botão ganha um "●" se passou 7+ dias
  (ou se nunca houve cópia). Chave `localStorage["pml_backup_v1"]`.
- **Barra de seleção enxuta:** ações em massa (descartar todos os filtrados, excluir encerrados) ficam em
  **Mais ações ▾**.
- **Desfazer:** descartar (card ou em massa), excluir lote (RFB e Apartamentos) e excluir encerrados mostram
  um aviso no rodapé com **Desfazer** em vez de janelas de confirmação (excluir encerrados mantém a confirmação).
- **Importar lotes** abre direto a Galeria e mostra o resumo num aviso discreto.
- **Cores:** borda do card conforme a nota (1 verde, 2 âmbar, 3 cinza) — antes qualquer nota ficava verde.
- **Contador na aba RFB** (⏰ N) com lotes cujo prazo de propostas vence em até 7 dias.
- Radar de prazos passa a atualizar também na Galeria; cabeçalho quebra linha em telas estreitas.

Ainda não feito (fica para depois): filtros de faixa na tabela (ex.: "lance até R$ X"), ícones próprios no
lugar dos emojis, layout completo para celular.
