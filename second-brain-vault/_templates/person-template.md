---
title: "{{title}}"
type: person
tier: T3
company: ""
role: ""
relationship: ""
confidence: ""
email: ""
phone: ""
linkedin: ""
tags: []
created: {{date}}
updated: {{date}}
last_contact: ""
next_contact: ""
source: ""
status: active
---

# {{title}}

> **Tier:** T3 | **Confiança:** — | **Relação:** — | **Status:** Ativo

## Compiled Truth

| Campo | Valor |
|-------|-------|
| **Empresa** | {{company}} |
| **Cargo** | {{role}} |
| **Relação** | {{relationship}} |
| **Confiança** | {{confidence}} |
| **Último Contato** | {{last_contact}} |
| **Próximo Contato** | {{next_contact}} |
| **Origem** | {{source}} |

### Contato

- 📧 **Email:** `{{email}}`
- 📱 **Telefone:** `{{phone}}`
- 🔗 **LinkedIn:** {{linkedin}}
- 🏷️ **Tags:** `{{tags}}`

---

## Timeline

> Formato: `### YYYY-MM-DD — Título do Evento`
> Cada entrada termina com: `[Source: [[caminho]] | YYYY-MM-DD | confidence: high|medium|low]`

### {{date}} — Perfil criado

- Perfil inicial registrado no People CRM.
  [Source: [[_templates/person-template.md]] | {{date}} | confidence: medium]

---

## Tier

| Tier | Critério | Status |
|------|----------|--------|
| **T3 (Stub)** | Perfil inicial, 1 menção. Campos obrigatórios: nome, empresa, relação. | ✅ Atual |
| **T2 (Moderate)** | 3+ menções ou interações documentadas. Requer: telefone/email, 3+ entradas na timeline. | ⬜ Próximo alvo |
| **T1 (Full)** | 8+ interações ou reunião formal. Requer: perfil completo, conexões mapeadas, revisão trimestral. | ⬜ Alongamento |

Regra: sempre que uma nova entrada é adicionada à timeline, reavaliar o tier.

---

## Observações

- 

## Conexões

- [[Companies/]] — contexto
- 

## Follow-up

- [ ] Próximo contato:
- [ ] Pendência:
