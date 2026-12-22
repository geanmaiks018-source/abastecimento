# Plano — Abastece

## Escopo aprovado

Aplicativo web responsivo, otimizado para celular, para criar, consultar e exportar requisições de abastecimento. O sistema mantém cadastros persistentes de postos, veículos e motoristas, permite selecionar esses registros ao criar uma requisição, registra combustível e quilometragem, apresenta uma revisão antes da conclusão, gera um documento imprimível para salvar/enviar como PDF e mantém histórico para consulta e reexportação.

## Implementação

- **Frontend:** React + TypeScript + Wouter, com uma única experiência de operação em celular e navegação por abas internas: Nova requisição, Histórico e Cadastros.
- **Backend:** Express + tRPC, com procedimentos para listar/criar cadastros e criar/listar/consultar requisições.
- **Persistência:** Drizzle ORM em MySQL gerenciado, com tabelas `fuel_stations`, `vehicles`, `drivers` e `fuel_requests`; a requisição guarda snapshots dos campos principais para que o documento histórico continue legível mesmo se um cadastro for alterado.
- **PDF:** documento de impressão dedicado, com CSS `@media print`, aberto em uma janela própria e acionado por `window.print()`; no celular o usuário escolhe “Salvar como PDF” ou compartilha pelo diálogo nativo do navegador.
- **Validação:** campos obrigatórios no cliente e no servidor; CNPJ, placa e frota com normalização; combustível limitado aos valores oficiais.
- **Rotas:** `/` como aplicação; `/404` para fallback padrão; `public/manus-routes.json` declara as páginas.

## Estrutura do projeto

- `client/src/pages/Home.tsx`: shell responsivo, navegação, formulários, histórico e cadastros.
- `client/src/index.css`: tokens visuais, responsividade, estados e layout de impressão.
- `server/routers.ts`: contratos tRPC e operações da aplicação.
- `server/db.ts`: conexão lazy e queries de domínio.
- `drizzle/schema.ts`: schema persistente e tipos inferidos.
- `drizzle/`: migrações geradas.
- `public/manus-routes.json`: manifesto de rotas servido estaticamente.

## Design aprovado — Operação Noturna

### Direção visual

Visual técnico de alto contraste inspirado em painéis de frota: superfícies grafite, campos amplos, bordas discretas e destaques âmbar para ações e status importantes. A interface deve parecer uma ferramenta de operação rápida, não um formulário administrativo genérico.

### Princípios centrais

1. **Leitura imediata:** hierarquia forte, números grandes e labels curtos para uso em pátio ou posto.
2. **Ação em primeiro plano:** a criação de requisição ocupa o centro da experiência e usa controles táteis largos.
3. **Estado sempre visível:** combustível, etapa, histórico e totais usam badges e acentos consistentes.
4. **Densidade com respiro:** cartões escuros agrupam a informação sem transformar a tela em uma grade apertada.

### Filosofia de cor

O grafite profundo reduz brilho e reforça o contexto operacional; âmbar sinaliza avanço, atenção e chamada para ação; azul-petróleo aparece em detalhes de navegação e confirmação. Texto branco suave e cinzas frios mantêm contraste sem agressividade.

### Paradigma de layout

Cabeçalho compacto com marca e contexto, seguido por uma faixa de status. No desktop, conteúdo em duas colunas assimétricas; no celular, uma coluna com fluxo vertical e uma barra de navegação inferior fixa. A requisição aparece como sequência de blocos, não como tabela.

### Elementos de assinatura

- Marca “Abastece” com símbolo de gota + marcador de rota.
- Botões âmbar com sombra curta e texto escuro.
- Cards com micro-rótulo monoespaçado, indicadores de etapa e linha lateral âmbar.

### Interação e animação

Toques e foco recebem anel âmbar claro. Seleções de combustível mudam o cartão com transição curta de 160ms. Entradas aparecem com fade/slide mínimo; não usar animações decorativas que atrasem o preenchimento. Feedback de sucesso deve ser textual e imediato via toast.

### Tipografia

Usar Barlow para títulos, números e CTAs; usar uma sans-serif de sistema para corpo e labels. Títulos em peso 700, micro-rótulos em 11–12px com espaçamento ampliado, campos com 16px no celular para evitar zoom automático.

### Essência da marca

**Requisições de abastecimento sem retrabalho, do pátio ao posto.** Personalidade: objetiva, confiável, operacional.

### Voz

- Headlines: diretas e orientadas à ação (“Nova requisição”, “Pronto para enviar”).
- CTAs: verbos específicos (“Revisar requisição”, “Salvar e gerar PDF”).
- Microcopy: “Escolha o veículo para preencher placa e frota automaticamente.”

### Wordmark e símbolo

Wordmark “ABASTECE” em caixa alta com peso condensado; ao lado, uma gota geométrica atravessada por uma linha de rota, sugerindo combustível + deslocamento.

### Cor proprietária

Âmbar de operação `#F59E0B`, usado como assinatura nos botões, indicadores e linha de destaque.
