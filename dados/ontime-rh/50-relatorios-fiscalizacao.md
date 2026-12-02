# OnTime — relatórios, arquivos fiscais e auditoria

### [OnTime] Relatórios — espelho de ponto
Na aba do espelho, escolha **Colaborador** e **Mês** e clique em **Baixar PDF**. O espelho traz as marcações originais e as tratadas, o horário contratual e as horas de cada dia. Se não houver certificado digital configurado, o PDF sai sem assinatura e a tela avisa. O colaborador também consegue baixar o próprio espelho mensal pela área dele.

### [OnTime] Relatórios — consolidado mensal
Aba **Consolidado mensal**: escolha o **Mês** (e, se quiser, o **Departamento**) e clique em **Gerar**. Mostra Cumprimento, Saldo do mês, Faltas e Dias em aberto, e o **Detalhamento** por colaborador (dias trabalhados, justificativas). Cada linha tem atalho para abrir o espelho e para "Tratar nos ajustes".

### [OnTime] Relatórios — AFD, AEJ e Atestado Técnico
- **Baixar AFD**: arquivo com todas as batidas originais da empresa.
- **Baixar AEJ**: arquivo com a jornada tratada do mês selecionado.
- Os dois saem num `.zip` com o arquivo `.txt` e a assinatura digital `.p7s`. Sem certificado configurado no servidor, saem só em `.txt` e a tela avisa "SEM assinatura digital".
- **Atestado Técnico**: gera o PDF do Atestado Técnico e Termo de Responsabilidade no modelo do gov.br. As linhas dos responsáveis vêm em branco: eles assinam com e-CPF fora do sistema.

### [OnTime] Comprovante de marcação
A cada batida o colaborador tem um comprovante em PDF (com NSR e código hash da marcação). Ele lista os das últimas 48 horas na tela **Registrar Ponto** e também recebe por e-mail. Batidas incluídas pelo RH não geram comprovante, porque não foram feitas pelo colaborador.

### [OnTime] Auditoria
Confere se o diário de marcações está íntegro. Clique em **Verificar novamente** para refazer. Mostra:
- Batidas conferidas, Último NSR emitido, situação da cadeia de hash e NSRs ausentes. Se algo falhar, aparece "Onde a cadeia quebrou".
- **Relógio do REP × Hora Legal Brasileira**: diferença do relógio do servidor para a hora oficial (NTP.br).
Se a auditoria apontar quebra ou NSR ausente, acione o suporte técnico do sistema antes de entregar arquivos a uma fiscalização.

### [OnTime] Roteiro: o auditor-fiscal pediu os documentos
1. Em **Relatórios**, clique em **Baixar AFD** e entregue prontamente (art. 81, § 2º).
2. Gere o **AEJ** de cada mês pedido e os **espelhos** (Baixar PDF): prazo mínimo de dois dias, a critério do auditor (art. 85).
3. Tenha o **Atestado Técnico** assinado pelos responsáveis em PDF (art. 89, §§ 3º e 4º).
4. Antes de entregar, rode a **Auditoria** e confira se não há quebra na cadeia.
5. Valide a entrega com o jurídico.
