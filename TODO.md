# Entregas

## 1. Cadastros persistentes de operação

- [x] O sistema deve ter um banco de dados onde fiquem cadastrados os veículos, motoristas e postos. Implementado no schema Drizzle/MySQL com as tabelas `vehicles`, `drivers` e `fuel_stations`, além da migração `0001_greedy_starfox.sql`.
- [x] Deve ser possível cadastrar e consultar postos com Razão Social do Posto, CNPJ do Posto, Cidade e Estado. Cidade e UF são persistidas no banco, aparecem na seleção/revisão e são incluídas no PDF.
- [x] Deve ser possível editar o cadastro existente de um posto, alterando Razão Social, CNPJ, Cidade e Estado, com ações de salvar e cancelar.
- [x] O cadastro do posto deve aceitar o Nome da rede como informação opcional, permitindo deixá-lo em branco para postos independentes; quando informado, deve aparecer na edição, seleção, revisão e PDF.
- [x] Ao finalizar a requisição, ao clicar para exportar o PDF, o documento deve ser gerado e baixado diretamente no dispositivo, sem abrir a tela de seleção de impressão.
- [x] A requisição deve identificar o autorizante como Gean Almeida no PDF enviado ao posto.
- [x] A requisição deve permitir informar a data do abastecimento, salvá-la no histórico e exibi-la na revisão e no PDF.
- [x] No PDF, os telefones de contato devem ficar separados do bloco "Autorizante: Gean Almeida", sem sobreposição visual.
- [x] O PDF deve exibir explicitamente a Data da requisição, separada da Data do abastecimento.
- [x] O nome do arquivo PDF deve incluir a data em que a requisição foi realizada, além da placa e do nome do motorista.
- [x] A quilometragem deve ser opcional e a requisição deve permitir informar uma litragem específica opcional, salvando e exibindo esses dados na revisão, histórico e PDF.
- [x] Deve ser possível cadastrar e consultar veículos com Placa do Veículo e identificação de frota. Implementado na aba Cadastros, API tRPC e seleção da requisição.
- [x] Deve ser possível cadastrar e consultar motoristas por Nome do Motorista. Implementado na aba Cadastros, API tRPC e seleção da requisição.

## 2. Criação e revisão da requisição

- [x] A requisição deve permitir selecionar um posto previamente cadastrado.
- [x] A requisição deve permitir selecionar um veículo previamente cadastrado e registrar placa e frota.
- [x] A requisição deve permitir selecionar um motorista previamente cadastrado.
- [x] A requisição deve permitir selecionar o Tipo de combustível entre Arla, Diesel, Arla e Diesel, Gasolina e Etanol.
- [x] A requisição deve registrar a Km do Veículo.
- [x] O fluxo deve apresentar uma revisão dos dados antes da conclusão.
- [x] A interface deve ser responsiva e otimizada para preenchimento rápido em celular, com navegação inferior, campos de 16px e controles táteis.

## 3. Histórico e exportação

- [x] Ao preencher as informações, deve ser possível exportar cada requisição em PDF para enviar ao posto. Implementado com documento operacional dedicado e diálogo nativo de impressão/Salvar como PDF.
- [x] O sistema deve manter histórico de requisições concluídas para consulta e reexportação.
- [x] Cada documento deve apresentar os dados operacionais necessários para o posto: posto, CNPJ, veículo, frota, motorista, combustível, quilometragem, identificador e data.

## 4. Qualidade de entrega

- [x] A aplicação deve persistir os dados via backend e banco gerenciado. Migração aplicada, API tRPC conectada e consulta `stations.list` validada via HTTP.
- [x] Rotas e diagnósticos TypeScript devem permanecer válidos. `pnpm check` concluído sem erros e `manus-routes.json` servido com as rotas `/` e `/404`.
- [x] O fluxo principal deve funcionar em telas estreitas de celular e em desktop. Preview capturado em 375x812 e build de produção concluído com `pnpm build`.
