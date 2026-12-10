# PML Leilões — contexto para o Claude

Leia este arquivo, `DECISOES.md` e `PLANEJAMENTO.md` antes de qualquer trabalho. Esta pasta é o hub
do projeto (estratégia, planejamento, código e operações). Conversas não são memória: o que importa
fica registrado nos arquivos.

## O negócio

- Comprar lotes em **leilões da Receita Federal (SLE)** e revender, principalmente no **Mercado Livre**.
- Alvo: lotes de boa qualidade (volume razoável, itens homogêneos, bom estado, fácil revenda). Pode ser
  pequena escala (ex.: 5 iPhones).
- **Começar devagar:** 1 ou 2 arremates de teste antes de escalar ou montar estrutura.
- Longo prazo: underwriting com IA, automação, gestão de estoque e anúncios no ML.

## Estrutura societária

- **PML**: S.A. com CNAE de holding, **sem CNAE de comércio varejista**.
- Plano: abrir uma **LTDA com CNAE correto** para operar, idealmente só depois dos testes.
- Pendente: como fazer os arremates de teste (PML, PF ou LTDA) — ver `DECISOES.md`, itens em aberto.

## Usuários

Pedro e o irmão (dono do repositório no GitHub). Nenhum dos dois programa: responder em português,
em linguagem simples, explicando o que mudou e por quê, sem jargão. Começar simples, validar cada passo
antes de construir o próximo.

## Arquivos

| Arquivo | O que é |
|---|---|
| `DECISOES.md` | Registro datado de decisões e questões em aberto. Atualizar ao fim de cada sessão relevante |
| `PLANEJAMENTO.md` | Roadmap do negócio RFB e especificação técnica do app/extensão |
| `IMOVEIS-JUDICIAIS.md` | Projeto anterior (pipeline de apartamentos em leilão judicial), hoje secundário |
| `PML-Leiloes.html` | App (arquivo único). Aba 1: pipeline de imóveis. Aba 2: RFB (tabela, galeria de underwriting, radar de prazos, .ics) |
| `index.html` | Só redireciona o site publicado para `PML-Leiloes.html`. Não renomear o app |
| `rfb-extension/` | Extensão do Edge (unpacked): busca editais/lotes/fotos na API pública do SLE e gera JSON para importar no app |
| `rfb-extension-recon/` | Extensão de recon, já cumpriu o papel. Pode ser removida |

**Não mover/renomear `rfb-extension/`** sem avisar: a extensão está instalada no Edge apontando para essa pasta.

## GitHub e site publicado

- Repositório: `https://github.com/luisgplopes412-coder/pml-leiloes` (**público**: tudo que for enviado
  fica visível). Esta pasta é o clone local (no OneDrive) e continua sendo o hub.
- O GitHub Pages publica a branch `main` em https://luisgplopes412-coder.github.io/pml-leiloes/.
  Enviar para `main` atualiza o site.
- Fluxo: `git pull` na `main` → criar branch → alterar → commit → push da branch → pull request para o
  outro revisar. Não enviar direto para `main` sem combinar.
- Fazer cópia da pasta antes de mudanças grandes no HTML.

## Técnico

Sem build, gerenciador de pacotes, linter ou testes. Tudo é HTML/JS puro, sem dependências.

- **App:** abrir `PML-Leiloes.html` direto no navegador (file://). Recarregar após editar.
- **Extensão:** carregar `rfb-extension/` como extensão descompactada no Edge (`edge://extensions` → Modo
  de desenvolvedor → "Carregar sem pacote") e recarregar lá após editar.
- Para checar a sintaxe do JS sem navegador: extrair o bloco `<script>` e rodar `node --check`.

### Arquitetura

Duas partes ligadas por um arquivo JSON, sem servidor:

1. **`rfb-extension/`** (Manifest V3, só popup). `popup.js` chama a API pública do SLE com
   `credentials: "omit"` e concorrência limitada (`pool`), achata os lotes e baixa `rfb-lotes-<edle>.json`
   ou `rfb-lotes-multi.json`. Mapa da API e peculiaridades em `PLANEJAMENTO.md` §4 (ex.: `possuiImagens`
   não é confiável, então as fotos vêm do detalhe do lote).
   - API (sem login para consulta): `https://www25.receita.fazenda.gov.br/sle-sociedade/api/`
     `GET editais-disponiveis` · `GET edital/{edle}` (lista de lotes) · `GET lote/{edle}/{nr}` (itens + imagens).
   - `edle` = `unidade/numero/ano` (ex.: `800100/6/2026`). Fotos em `storagegw.estaleiro.serpro.gov.br` (públicas).
   - Link do lote: `/sle-sociedade/portal/edital/{edle}/lote/{nr}`.
2. **`PML-Leiloes.html`**: arquivo único (CSS + markup + um `<script>` inline) com duas abas que só
   compartilham helpers:
   - **Apartamentos** (`#view-apto`): estado no array `records`, em `localStorage["pml_leiloes_v1"]`.
     `calc(r)` tem as fórmulas (`IMOVEIS-JUDICIAIS.md` §4). A tabela é guiada pelas definições `COLS`
     (ordenação, filtros e totais do rodapé via `SUM_KEYS`). Comentários por registro e Exportar/Importar JSON.
   - **Leilões RFB** (`#view-rfb`): estado em `rfbRecords`, no **IndexedDB** (`pml_leiloes_db`), porque o
     localStorage estourou a cota. `rfbInit` migra uma vez o antigo `localStorage["pml_rfb_v1"]`. Duas
     visões: tabela (`RFB_COLS`/`rfbRender`) e galeria (`gal*`), mais ficha/lightbox (`lb*`), radar de
     prazos e `.ics`. `rfbImportLotes` lê o JSON da extensão. O id é `rfb_<edle com / → _>_<nrAtribuido>`,
     então reimportar atualiza os lotes e preserva `decisao`/`atratividade`.
   - Estado da interface (aba ativa, visão RFB) em `localStorage["pml_ui_v1"]`; datas do último backup em
     `localStorage["pml_backup_v1"]`.
   - Helpers comuns: `showToast(msg, undoFn)` mostra aviso no rodapé com "Desfazer" opcional (preferir a
     `confirm()` em ações reversíveis). `wireMenuEl(btn, menu)` e `closeMenus()` cuidam dos menus.
   - A ficha do lote salva sozinha via `lbAutoSave`. A navegação ←/→ usa `lbState.list`, uma foto da lista
     tirada quando a ficha abre.
   - Funções da RFB usam os prefixos `rfb`/`gal`/`lb`. Funções sem prefixo são da aba de apartamentos.

### Restrições a preservar

- O DOM é montado com `createElement`/`textContent`, nunca `innerHTML` (revisado contra XSS; dados
  importados não são confiáveis). Links passam por `safeHref`.
- Mudar o formato de um registro tem de continuar compatível com dados já salvos nos navegadores e com
  arquivos exportados antigos. Não há versão de schema. Os dados do navegador não são essenciais, mas
  não devem quebrar.
- Nota de atratividade RFB: 1 = mais atrativo. Margem calculada sobre o valor investido.
- Respeitar o portal: uso pessoal de dado público, sem carga excessiva.
