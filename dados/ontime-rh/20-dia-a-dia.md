# OnTime — rotina do dia a dia

### [OnTime] Dashboard
Mostra a situação de um dia (setas "Dia anterior" e "Próximo dia", botão "Hoje").
- O bloco **Precisa de atenção** leva às justificativas pendentes e aos dias em aberto.
- A lista **Entradas do dia** traz Colaborador, Previsto, Registrado e Situação. Dá para buscar por nome e filtrar por situação. Clique no nome para abrir o perfil do colaborador.
- Um alerta de local aparece quando a batida foi feita fora dos locais de trabalho ou sem localização (veja "Locais de trabalho").
- Situações: Trabalhando, Cumpriu, Ainda não chegou, Falta provável, Folga, Férias, Ausência, Feriado e Sem jornada. "Atrasado" aparece à parte quando a entrada passa 5 minutos do previsto.
- Quem tem problema (falta, dia em aberto, atraso) aparece primeiro.
- "Falta provável" é só um aviso: a falta é confirmada no espelho do mês.
- No dia corrente, batida ímpar significa que a pessoa ainda não saiu; só vira "dia em aberto" depois que o dia termina.

### [OnTime] Dias em aberto
Lista, por mês, os dias em que o colaborador deixou de bater uma marcação (número ímpar de batidas).
1. Abra **Dias em aberto** e escolha o **Mês**.
2. Clique em **Tratar** no dia: a tela de Ajustes abre no colaborador e mês certos.
3. Inclua a batida que faltou (veja "Ajustes — incluir batida").
O dia de hoje não entra na lista, porque ainda está em andamento.

### [OnTime] Ajustes — como a tela funciona
1. Abra **Ajustes**, escolha o **Colaborador** e o **Mês**.
2. Aparece a grade do mês com as batidas de cada dia. As batidas incluídas ou corrigidas pelo admin e as desconsideradas aparecem destacadas; passe o mouse sobre uma batida para ver o motivo.
3. Batida fora do local ou sem localização tem um alerta; quando há posição, dá para ver no mapa.
4. O filtro **Só dias com ajustes** mostra apenas os dias já tratados (**Todos os dias** volta à lista completa).

### [OnTime] Ajustes — incluir batida (esquecimento)
1. Na grade, clique no **+** da célula vazia do dia ("Adicionar registro manual").
2. Escolha o **Tipo de registro** (Entrada, Saída para almoço, Retorno do almoço, Saída).
3. Informe o **Horário** real da batida (o dia já vem do dia em que você clicou).
4. Escreva o **Motivo** (obrigatório, no mínimo 5 caracteres). Ex.: "Colaborador esqueceu de marcar ponto na entrada — confirmado pelo gestor."
Não é possível lançar batida no futuro.

### [OnTime] Ajustes — corrigir horário de uma batida
1. Clique na batida errada: abre **Ajustar marcação**.
2. Informe o **Novo horário** (e o tipo, se precisar) e o **Motivo**.
3. Clique em **Salvar ajuste**. O sistema desconsidera a batida original e cria a corrigida, ligadas entre si. A original continua guardada e aparece como desconsiderada na grade.

### [OnTime] Ajustes — anular batida (ex.: clique duplicado)
1. Clique na batida e, em **Ajustar marcação**, preencha o **Motivo**.
2. Clique em **Anular**. A batida sai do cálculo, mas continua guardada.

### [OnTime] Ajustes — reverter anulação
Clique na batida anulada e confirme em **Reverter anulação**. Só a anulação avulsa (feita pelo botão Anular) pode ser revertida; a batida trocada por um "Salvar ajuste" não tem reversão.

### [OnTime] Perfil do colaborador
Em **Colaboradores** (ou no Dashboard), clique no nome da pessoa. O perfil mostra o dia de referência, a semana dela (entrada, intervalo, saída, atrasos e batidas faltando) e cards do período: presença, pontualidade, onde atrasa e saldo de horas. Tem atalhos para **Ver espelho** e **Banco de horas**.

### [OnTime] Justificativas
Tela para faltas justificadas (atestado, por exemplo).
- O colaborador envia pela tela dele (data da falta, motivo e anexo). O RH também pode lançar em **Nova justificativa**: Colaborador, Data da falta, Motivo e Anexo opcional (PNG, JPG ou PDF).
- Filtre por status e período. Em cada pedido: **Aprovar**, **Rejeitar** ou **Remover**; clique no anexo para visualizar.
- Só a justificativa **aprovada** abona o dia no espelho. Pendente ou rejeitada continua como falta.
