# OnTime — cadastros

### [OnTime] Empresa
Dados e horários: Nome, Razão social, CNPJ, CAEPF/CNO, Local de prestação de serviços, horário de Abertura e Fechamento.
Banco de horas: escolha o regime — Sem banco de horas; Mensal (compensa no mesmo mês, CLT art. 59 §6º); Semestral (acordo individual, até 6 meses, §5º); Anual (convenção ou acordo coletivo, até 12 meses, §2º). Informe o **Início do primeiro ciclo** e o que fazer com saldo negativo no vencimento: **Zerar** (a empresa assume) ou **Descontar em folha**.

### [OnTime] Locais de trabalho (na tela Empresa)
Cadastre cada local com Nome, a posição no formato "latitude, longitude" (dá para colar do Google Maps), o raio em metros e se está Ativo → **Adicionar local**. Na batida, a posição do celular é comparada com esses locais. Se estiver fora de todos, ou sem localização, **a marcação entra do mesmo jeito** e só aparece como alerta no Dashboard e no espelho. Sem nenhum local ativo, a conferência fica desligada.

### [OnTime] Colaboradores
- **Novo colaborador**: Nome completo, E-mail, CPF, Cargo, Departamento, Data de admissão (obrigatórios), Status, Telefone e Jornada de trabalho.
- Ao cadastrar, o colaborador recebe um e-mail para definir a própria senha (link válido por 3 dias). Enquanto isso, a senha inicial é "Senha123".
- Status: Ativo, Inativo, Férias, Afastado. Busque por nome, e-mail ou cargo.
- **Excluir** desliga o colaborador: ele perde o acesso, mas todo o histórico de ponto continua guardado (a lei não permite apagar marcações).
- Colaborador **sem jornada** não tem horário previsto: não gera falta nem extra.

### [OnTime] Departamentos
**Novo Departamento** e **Editar**. Em **Alterar jornada em massa**, escolha uma jornada e clique em **Aplicar** para trocá-la de uma vez em todos os colaboradores do departamento (ou "Sem jornada" para desvincular).

### [OnTime] Jornadas
- **Nova Jornada**: Nome, **Vigente a partir de**, horários de Entrada, Saída Almoço, Retorno Almoço e Saída, e **Dias ativos**. A opção "Mesmo horário para todos os dias ativos" preenche tudo de uma vez.
- Ao **Editar**, a mudança vale a partir da data de vigência (por padrão, amanhã). Os meses anteriores continuam calculados com o horário antigo.

### [OnTime] Escala de folga
Para quem não folga sempre no mesmo dia da semana (6x1, 12x36, rodízio).
- A grade do mês mostra Trabalho, Folga, Feriado, Folga do banco, Ausência, Ajuste do dia e Alerta; filtre por departamento.
- **Ciclo**: clique no nome do colaborador e informe a **Sequência** (T = trabalho, F = folga; ex.: TTTTTTF = 6x1, TF = 12x36) e a data **A partir de**. A sequência precisa ter pelo menos um T e um F. O horário de cada dia continua vindo da jornada.
- **Troca pontual**: clique no dia e use **Marcar trabalho** ou marque folga, com motivo opcional (ex.: "troca com a Maria"). Trocar uma folga são dois ajustes. **Desfazer ajuste** volta ao ciclo.
- Prioridade: ajuste do dia > ciclo > jornada.
- Alertas (só aviso, não bloqueiam): mais de 6 dias seguidos de trabalho (CLT, art. 67) e 3 domingos seguidos de trabalho (comércio, Lei 10.101/2000, art. 6º).

### [OnTime] Férias
**Novo período**: Colaborador, Início, Fim e Observação → **Cadastrar**. Os dias de férias ficam abonados no espelho. Use **Remover** para cancelar um período.

### [OnTime] Feriados
- Os **feriados nacionais** já vêm prontos (calculados pela lei). Cadastre os **estaduais e municipais**: Data, Nome, Tipo (Feriado ou Ponto facultativo), Abrangência → **Adicionar**. As datas móveis do ano aparecem como sugestão.
- Cada feriado tem o botão **Fechado** / **Aberto · N na escala**: clique para escolher **quem trabalha** e **Salvar escala**.
- Fora da escala: dia sem expediente (sem falta, sem déficit; se trabalhar, as horas contam como extra).
- Na escala: segue a jornada normal e leva falta se não vier. No espelho aparece "Feriado trabalhado".
- Ponto facultativo nacional (ex.: Carnaval) precisa ser cadastrado.
