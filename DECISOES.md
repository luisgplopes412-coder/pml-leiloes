# Registro de decisões

Mais recente primeiro. Formato: data · decisão · motivo. Questões ainda abertas ficam no final.

## 2026-12-10

- **Projeto no GitHub** (`luisgplopes412-coder/pml-leiloes`, público, com site no GitHub Pages). Esta pasta
  virou o clone local e segue como hub, no OneDrive mesmo. Alterações por branch + pull request.
  Substitui o "sem GitHub por enquanto" de 2026-12-07.
- **Melhorias da aba RFB feitas no GitHub incorporadas** (desconto vs avaliação, ficha que salva sozinha,
  Desfazer, menu Backup etc.). Detalhes em `PLANEJAMENTO.md` §4.

## 2026-12-07

- **Hub do projeto = esta pasta.** Cowork para estratégia, pesquisa e underwriting; Claude Code para código.
  Memória comum em `CLAUDE.md`, `DECISOES.md` e `PLANEJAMENTO.md`, já que conversas não passam entre ferramentas.
- **Sem GitHub por enquanto.** Arquivos ficam nesta pasta. *(Revisto em 2026-12-10.)*
- **Dados do navegador (Edge) não são essenciais.** Não precisam de backup.
- **Foco do projeto: leilões RFB + revenda no Mercado Livre.** O pipeline de imóveis judiciais foi para `IMOVEIS-JUDICIAIS.md`.

## Antes de 2026-12 (consolidado do PLANEJAMENTO original)

- **RFB, captação:** extensão do Edge lendo a API pública do SLE (sem login), em vez de lançamento manual. Entrada manual fica como fallback.
- **RFB, underwriting:** galeria com fotos + ficha/lightbox. Nota 1/2/3 = shortlist (1 = mais atrativo) + "Descartar". Status de funil ("Vou dar lance", "Arrematado") na ficha.
- **RFB, filtros:** só editais abertos por padrão; filtro "só PF"; seleção de vários editais (chips) no app e download combinado na extensão.
- **RFB, custos na triagem:** leve (lance mínimo, revenda estimada, potencial). ICMS e retirada só nos promissores.
- **RFB, lembretes:** radar de prazos no app + `.ics` para o Outlook (prazo de proposta; retirada em 30 dias após arremate).
- **App:** HTML único, local, single-user, dados no navegador com Exportar/Importar JSON. Nuvem/login adiados.
- **Imóveis judiciais:** decisões em `IMOVEIS-JUDICIAIS.md` §2.

## Em aberto

1. **Veículo dos arremates de teste.** PML (holding, sem CNAE de comércio), PF (só lotes que aceitam PF; revenda habitual pode caracterizar atividade comercial) ou abrir a LTDA antes. Validar com contador.
2. **Emissão de NF-e e ICMS na revenda pelo ML.** Exige inscrição estadual e CNAE adequado. Ver impacto na margem.
3. **Restrições por categoria no ML.** Celulares e eletrônicos com rádio exigem homologação Anatel; itens apreendidos podem ser modelos estrangeiros. Incluir no checklist de underwriting.
4. **Critérios do primeiro lote-teste.** Ticket máximo, categorias, UF/unidade (logística de retirada), margem mínima.
5. **Custo completo no underwriting.** Lance + ICMS + retirada/frete + taxas ML + impostos na venda + devoluções.
