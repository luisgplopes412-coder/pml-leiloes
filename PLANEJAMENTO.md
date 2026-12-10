# Planejamento — PML Leilões (RFB → Mercado Livre)

> Documento vivo. Decisões e questões abertas ficam em `DECISOES.md`; contexto geral em `CLAUDE.md`.
> Legenda: ✅ feito/validado · 🟡 em andamento/a confirmar · ⚪ mais adiante

Última atualização: 2026-12-10

---

## 1. Tese

Comprar lotes de mercadorias apreendidas nos leilões eletrônicos da Receita Federal (SLE) e revender
no Mercado Livre (ou em pequena escala). Ganho vem da seleção: lotes homogêneos, em bom estado, com
volume razoável e demanda clara no ML. Começar pequeno e aprender com 1 ou 2 arremates de teste.

## 2. Roadmap

| Fase | O quê | Status |
|---|---|---|
| 0. Ferramenta de triagem | App + extensão: puxar editais/lotes/fotos, galeria, notas, radar de prazos | ✅ |
| 1. Preparação do teste | Definir veículo (PML/PF/LTDA), checar NF-e/ICMS, critérios do lote-teste, modelo de custo completo, checklist de underwriting (inclui Anatel) | 🟡 |
| 2. Arremates de teste | 1–2 lotes pequenos; registrar custo real, prazo de retirada, tempo de venda, margem | ⚪ |
| 3. Estrutura | Abrir LTDA com CNAE de comércio, conta ML vendedor, emissão de NF-e | ⚪ |
| 4. Escala e IA | Underwriting assistido por IA (fotos + comps do ML), automação de anúncios, gestão de estoque | ⚪ |

Próximo passo: fechar os itens em aberto de `DECISOES.md` que destravam a Fase 2.

---

## 3. App — aba RFB (screening) ✅ construído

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
- ~~Importação automática do portal RFB~~ → **agora em curso** (ver §4).
- Notificação com o app fechado (por isso o .ics/Outlook é o mecanismo de lembrete real).

---

## 4. Extensão RFB — captação automática + underwriting ✅ construído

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
