---
title: Template Avaliação de Candidatos Executivos
type: template
created: '2026-10-22'
status: active
confidentiality: internal
horizonte: longo
updated: '2026-10-22'
updated_by: agent:mr-board
---
# {{date}} · Avaliação de candidatos a {{cargo}} · {{empresa}}

> Template de avaliação de executivos (C-level) para conselho. Primeiro uso: seleção do CIO do GDE, out/2026 (aprovado pelo usuário em 22/10/2026).
> Entrega final em .docx/PDF no padrão McKinsey (capa, CONFIDENCIAL, marca d'água, rodapé "SEU NOME · seu-site.com"), gerado com `gc_report.py`.

## Regras de uso
- Honestidade acima de preferência: avaliar com evidência, mesmo quando há um favorito.
- Separar fato (relato do candidato), cálculo (nota) e hipótese (leitura do conselheiro).
- "Sem evidência" não é "não tem a competência": é só o que ainda não apareceu.
- Nada de dados internos de conselho além do que a empresa já tem. Nada vai para os candidatos.
- Fora do relatório: números internos sensíveis, comentários pessoais do usuário, convites ou coaching dados aos candidatos.
- Rascunho primeiro. Envio só com sim explícito do usuário.

## Estrutura do relatório
1. **Capa:** empresa, processo, data, papel do board member ("Conselheiro do ..."), nota de uso restrito (empresa + headhunter, não compartilhar com candidatos).
2. **Sumário executivo:** título-conclusão; caixa "Em resumo" (notas, por que o líder lidera, onde ele pode surpreender, alternativa, leitura honesta dos limites, sugestão); "O que se pede à empresa e ao headhunter" (lista numerada).
3. **Método:** critérios e pesos ligados ao momento da empresa; escala de notas; caixa "Limites desta leitura".
4. **Uma seção por candidato:** título-conclusão com nota; contexto; scorecard; pontos fortes; riscos; perguntas em aberto para a próxima rodada.
5. **Candidato pendente:** [A CONFIRMAR] com a estrutura do scorecard já pronta.
6. **Lente técnica crítica** (ex.: cyber pelo NIST CSF 2.0 para CIO; trocar conforme o cargo) e recomendação de segunda opinião do especialista (ex.: Sentinela).
7. **Comparativo e recomendação:** tabela comparativa, teste de sensibilidade dos pesos, "o que mudaria esta recomendação", tabela de recomendação e condições (sugestão do conselheiro, sem votar).
8. **Próximos passos:** roteiro comum para a rodada seguinte; referências a checar fora da lista do candidato; nota sobre o documento.

## Critérios e pesos (base CIO; ajustar ao cargo e ao momento da empresa)
| Critério | Peso | O que se procura |
|---|---|---|
| Dados e governança | 20% | Base de dados com dono, catálogo e linhagem, sem travar o negócio. |
| IA aplicada | 15% | Casos com número, critério de parada, controle de licenças, uso responsável. |
| Cyber (NIST CSF 2.0) | 15% | Governança, independência de quem audita, resposta e recuperação testadas, OT. |
| Operação e supply chain | 15% | Tecnologia que mexe em estoque, frete, frota, ERP, terminais. |
| Liderança e montagem de time | 15% | Time enxuto do zero, comprar vs. construir, ganhar autoridade. |
| Aderência a margem baixa | 10% | Começar pequeno, pagar a conta com ganho, saber dizer não. |
| Encaixe cultural | 10% | Ex.: grupo familiar, pragmático, fundador-operacional, sede. |
| Riscos e condições | filtro | Quarentena, não-concorrência, sigilo, mudança, verificação de dados. Não entra na média. |

## Escala de notas (1 a 5)
| Nota | Significado |
|---|---|
| 1 | Evidência contrária ou sinal de risco no tema. |
| 2 | Sem evidência ou só discurso genérico. |
| 3 | Evidência adequada, mas incompleta, sem número ou pouco ligada à empresa. |
| 4 | Caso concreto, com número e ligado ao desafio da empresa, ainda relatado pelo candidato. |
| 5 | Como 4, e já confirmado por referência ou fonte pública. |

Nota final = média ponderada (sem o filtro de riscos). Ninguém chega a 5 antes de checagem.

## Scorecard por candidato
| Critério | Peso | Nota | Evidência (relato, com data da entrevista) |
|---|---|---|---|
| Dados e governança | 20% | | |
| IA aplicada | 15% | | |
| Cyber | 15% | | |
| Operação e supply chain | 15% | | |
| Liderança | 15% | | |
| Margem baixa | 10% | | |
| Encaixe cultural | 10% | | |
| **Média ponderada** | | | |
| Riscos e condições (filtro) | | | |

## Lente cyber (NIST CSF 2.0) por candidato
| Função | Candidato A | Candidato B |
|---|---|---|
| Governar | | |
| Identificar | | |
| Proteger | | |
| Detectar | | |
| Responder | | |
| Recuperar | | |

## Recomendação e condições (sugestão do conselheiro)
| Item | Sugestão |
|---|---|
| Recomendação | 1ª opção condicionada; alternativa; quando decidir. |
| Condição 1 | Quarentena, não-concorrência, data de início, mudança. |
| Condição 2 | Verificar ganhos relatados com fonte pública e referência. |
| Condição 3 | Caso prático e perguntas de escala na próxima rodada. |
| Condição 4 | Ponto de governança a fechar já na oferta. |

## Roteiro comum para a rodada presencial (base CIO)
| Tema | Pergunta |
|---|---|
| Margem baixa | "Me dê uma decisão de tecnologia que mexe em centavo por litro. Não vale 'eficiência' nem 'transformação'." |
| Cyber | "Sábado, 3h da manhã, um ransomware parou o faturamento e as bases não carregam caminhão. Me conte as primeiras 6 horas." |
| Recuperação | "Quando foi a última vez que você viu um restore de verdade, com relógio na mão? Quanto tempo levou?" |
| Governança | "A segurança da informação deveria responder a você? Agora me convença do contrário." |
| IA | "Me conte um projeto de IA que você matou. Quanto já tinha gasto e qual foi o critério?" |
| IA em produção | "Um agente de IA vai começar a decidir de verdade. Que 3 perguntas precisam estar respondidas por escrito antes?" |
| Orçamento | "Orçamento igual ao deste ano, e pedimos cyber melhor e IA rodando. De onde sai o dinheiro?" |
| Conselho | "Qual foi a última notícia ruim que você levou a um conselho antes de alguém perguntar?" |
| Fechamento | "Daqui a 12 meses o conselho vai te avaliar por uma única linha. Escreva essa linha agora, com número e data." |

## Fontes a cruzar
- Transcrições Granola das entrevistas (participantes trazem os e-mails do headhunter).
- Vault: Companies/{{empresa}}, People/ dos candidatos.
- Referências fora da lista indicada pelo candidato; reportagens para os números relatados.

## Referência
- Exemplo aplicado: `/home/box/shared/gde/2026-10-22-Avaliacao-Candidatos-CIO-GDE.pdf` (confidencial, GDE; não reutilizar conteúdo em outro board).
- Spec do gerador: `/home/box/shared/gde/2026-10-22-Avaliacao-CIO-spec.json` (estrutura de blocos para `gc_report.py`).
