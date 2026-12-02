# OnTime — como o sistema calcula as horas

### [OnTime] Pares de marcação
As batidas do dia são lidas em pares (entrada/saída) na ordem em que aconteceram. Dia com número ímpar de batidas fica **Incompleto** (dia em aberto) e não fecha o cálculo até o RH tratar. Um dia pode ter mais de dois pares.

### [OnTime] Tolerância de atraso (CLT, art. 58, § 1º)
Variações de até **5 minutos por marcação**, com limite de **10 minutos somados no dia**, não contam: o dia é apurado como se cumprido no horário contratual (sem extra e sem déficit). Se passar de qualquer um dos dois limites, a tolerância cai inteira e conta o tempo real (Súmula 366 do TST). Vale para todas as batidas do dia, não só entrada e saída. Não se aplica a dia incompleto, sem jornada ou com número de batidas diferente do previsto. O espelho marca esses dias na coluna Ocorrência. (A Portaria 671 não trata de tolerância.)

### [OnTime] Hora noturna
Trabalho entre 22h e 5h é contado como hora noturna reduzida. Jornada que passa da meia-noite é uma jornada só, do dia em que começou.

### [OnTime] Extras, déficit, falta e abono
- **Extra**: tempo trabalhado acima do horário contratual do dia.
- **Déficit**: atraso ou saída antecipada além da tolerância.
- **Falta**: dia com expediente previsto e nenhuma batida, sem ausência aprovada. Conta o dia contratual inteiro.
- **Abono**: férias, justificativa aprovada ou folga compensatória — o dia não conta como falta.
- Dia sem expediente (folga, feriado fora da escala): não gera falta; se trabalhar, é extra.

### [OnTime] Banco de horas
- Não existe saldo digitado: o banco é calculado a partir do espelho, então os dois nunca divergem.
- **Crédito** = horas extras. **Débito** = déficit dos dias trabalhados. **Falta não entra no banco** (é tratada como falta).
- Movimentos contam até ontem.
- **Folga compensatória**: em **Banco de horas**, abra o extrato do colaborador e use **Lançar folga compensatória** (data inicial, Até, Motivo opcional). Ela consome do banco as horas contratuais do dia, e o dia fica abonado no espelho. Para desfazer, use **Cancelar**.
- A tela mostra o ciclo atual, o vencimento, créditos, débitos e folgas e o saldo de cada colaborador. Clique no colaborador para ver o extrato e escolher outro ciclo.
- **No vencimento do ciclo**: saldo positivo deve ser pago como hora extra; saldo negativo é zerado ou descontado, conforme configurado em **Empresa**.
- Se a empresa escolher "Sem banco de horas", a tela avisa e extras e déficits ficam só no espelho.
