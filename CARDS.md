# Controle de Contas · Quadro de trabalho

Cada linha é um card. As etapas são A fazer, Em andamento, Bloqueado e Concluído. A ordem dentro de cada etapa indica a sequência sugerida.

## Em andamento

| Card | Prioridade | Objetivo | Critério de aceite |
|---|---|---|---|
| CC-001 | Alta | Isolar o Git e publicar no GitHub | A raiz é Controle_Contas, o commit local está na main de JLSMarcos/controle-contas e não inclui banco, arquivos da IDE ou dados pessoais. |

## A fazer

| Card | Prioridade | Problema ou melhoria | Critério de aceite |
|---|---|---|---|
| CC-002 | Alta | Recorrências distintas podem se confundir por descrição e data | Identificar cada série separadamente. Gerar duas contas homônimas no mesmo dia e impedir duplicatas em repetições ou chamadas simultâneas. |
| CC-003 | Alta | Recorrência sem dia pode ser ignorada | Exigir data ou dia de 1 a 31 na API e na tela. Testar o dia 31 em fevereiro e março. |
| CC-004 | Alta | API sem autenticação | Antes do uso em rede, impedir leitura e alteração por usuários sem autorização. |
| CC-005 | Alta | Configuração do H2 para desenvolvimento | Restringir o console ao desenvolvimento e separar credenciais externas do código. |
| CC-006 | Média | Falta de testes automatizados | Executar no Maven testes de cadastro, pagamento, reabertura, filtros e recorrência com banco isolado. |
| CC-007 | Média | Contas atrasadas ficam pendentes | Distinguir ontem, hoje e amanhã na lista e nos filtros. Validar pagamento e reabertura. |
| CC-008 | Média | Filtro de situação altera os totais | Preservar os dois totais do período ao filtrar a lista. |
| CC-009 | Média | Falta de edição | Permitir corrigir valor, vencimento e descrição pela tela e API sem recriar a conta. |
| CC-010 | Média | Tela sem navegação mensal | Consultar o período escolhido e navegar entre dezembro e janeiro sem perder contas sem data. |
| CC-011 | Baixa | Consulta de existência duplicada | Remover a verificação repetida em BillService e conferir a geração mensal. |
| CC-012 | Média | Exemplos reaparecem ao reiniciar com banco vazio | Carregar exemplos apenas no modo de demonstração. Verificar reinício após excluir todas as contas. |
| CC-013 | Média | Recuperação de dados | Validar backup e restauração em banco separado e manter cópias fora do Git. |
| CC-014 | Média | Alterações automáticas do esquema | Versionar migrações e testar atualização preservando lançamentos. |

## Ideias para priorizar

| Card | Prioridade | Melhoria | Critério de aceite |
|---|---|---|---|
| CC-015 | Baixa | Painel mensal | Mostrar totais, categorias e evolução mensal conferidos com os lançamentos. |
| CC-016 | Baixa | Busca e filtros | Combinar descrição, categoria e situação. |
| CC-017 | Baixa | Uso no celular | Cadastrar e pagar sem rolagem horizontal em tela estreita. |
| CC-018 | Baixa | Tema escuro | Alternar tema mantendo a preferência. |
| CC-019 | Baixa | Receitas e saldo | Registrar entradas e calcular saldo do período. |
| CC-020 | Baixa | Cartões | Agrupar compras por cartão e fatura. |
| CC-021 | Baixa | Parcelamento | Distribuir parcelas mantendo o total exato em centavos. |
| CC-022 | Baixa | Metas | Exibir progresso por meta financeira. |
| CC-023 | Baixa | Histórico | Consultar pagamentos e reaberturas com suas datas. |
| CC-024 | Baixa | Relatórios | Exportar o período em PDF e Excel com totais conferidos. |

## Histórico e decisões

- CC-001 · Repositório próprio com branch main e identidade local. Manter data/, target/ e configurações da IDE fora do histórico. A análise inicial confirmou compilação com Java 21 e sintaxe do JavaScript. Ainda não há testes automatizados.
