# 📝 02-DERS_MESTRE.md: Especificação Mestre de Requisitos

## 📑 1. Identificação e Controle de Versão

- **Projeto:** Sistema de Registro de Presença Offline-First.
- **Versão:** 1.0 (Baseada no VEM).
- **Responsáveis:** Equipe de Engenharia.
- **Histórico:** Consolidação inicial pós-North Star.

---

## 🎯 2. Visão Geral e Escopo

- **Objetivo Central:** Garantir a coleta autônoma de dados de presença em tempo real para emissão de certificados.
- **Público-Alvo:** **João** (Aluno que precisa de rapidez) e **Ana** (Gestora que precisa de dados consolidados).
- **Fora de Escopo:** Aplicativos nativos, login social e biometria (Princípio Karpathy contra o *bloat*).

---

## 👥 3. Requisitos de Usuário (RU)

*Descrições abstratas das necessidades, escritas em linguagem natural para stakeholders.*

- **RU01:** O aluno deseja registrar sua presença usando o próprio celular sem enfrentar filas.
- **RU02:** A gestora deseja exportar a lista de presentes em um formato compatível com planilhas.

---

## ⚙️ 4. Requisitos de Sistema (RS)

*Detalhamento técnico das funções para orientar a implementação pela IA.*

- **RS01:** O sistema deve validar se o e-mail inserido segue o padrão acadêmico.
- **RS02:** O motor de persistência deve utilizar **SQLite** local para garantir operação sem internet.

---

## ✅ 5. Requisitos Funcionais (RF) e Priorização

*Funcionalidades específicas mapeadas por prioridade.*

| ID | Descrição do Requisito | Tipo | Prioridade | Critério de Aceite (Sucesso) |
| :--- | :--- | :--- | :--- | :--- |
| **RF01** | Capturar dados via formulário web simples. | RS | **Essencial** | João preenche em < 15s e salva no banco. |
| **RF02** | Exportar lista de presença em CSV com BOM. | RS | **Importante** | Arquivo gerado com cabeçalhos `nome, email, matricula`. |
| **RF03** | Painel administrativo com login seguro. | RS | **Essencial** | Senha via Header `X-Admin-Token` (nunca na URL). |

> **Legenda de Prioridade:**
>
> - **Essencial:** Imprescindível para o funcionamento básico (Regra 80/20).
> - **Importante:** O sistema opera sem ele, mas com lacunas de controle.
> - **Desejável:** Funcionalidades acessórias para versões futuras (Giro do PDCA).

---

## 📏 6. Regras de Negócio (RN)

*Restrições que controlam a operação e a integridade do sistema.*

| ID | Descrição da Regra | Requisito Relacionado |
| :--- | :--- | :--- |
| **RN01** | Um aluno não pode registrar presença duas vezes no mesmo `evento_id`. | RF01 |
| **RN02** | O campo `matricula` deve aceitar apenas dígitos numéricos. | RS01 |

---

## 🛡️ 7. Requisitos Não Funcionais (RNF)

*Atributos de qualidade seguindo o modelo **FURPS**.*

| ID | Nome / Atributo | Categoria | Prioridade | Descrição Técnica |
| :--- | :--- | :--- | :--- | :--- |
| **RNF01** | Latência Zero | Performance | **Essencial** | Resposta das APIs em menos de 2s em rede local. |
| **RNF02** | Acessibilidade AAA | Usabilidade | **Importante** | Seguir princípios **POUR** (WCAG). |
| **RNF03** | Offline-First | Confiabilidade | **Essencial** | Funcionar 100% sem dependência de internet ou CDNs. |

---

## ⚖️ 8. Diretrizes Karpathy de Implementação (VEM)

*Instruções comportamentais inegociáveis para a IA José e Ana.*

1. **Pense antes de codar:** Explicite suposições no `FINDINGS.md` se o RF for ambíguo.
2. **Simplicidade Radical:** Implementar o código mínimo (HTML/JS Vanilla) para satisfazer o contrato.
3. **Mudanças Cirúrgicas:** Ao corrigir erros de validação, altere apenas as linhas afetadas no `app.py`.

---

## 🔗 9. Matriz de Rastreabilidade Simples

*Mapeamento para garantir que nenhum objetivo do North Star foi esquecido.*

- **RU01** → RF01, RNF01, RN01.
- **RU02** → RF02, RS02, RN02.

---

**💡 Instrução para a IA:** Se durante o desenvolvimento for solicitada uma função que não esteja listada neste documento, você deve "empurrar de volta" (*push back*) citando a soberania do DERS e da Regra 80/20.
