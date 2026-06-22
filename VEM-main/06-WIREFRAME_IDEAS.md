# 🗺️ 06-WIREFRAME_IDEAS.md: Arquitetura Visual e Esboços

## 📑 1. Objetivo da Arquitetura

Este documento serve como o "esqueleto" e guia visual para a implementação. Ele garante a aplicação da **Regra 80/20** (foco no que entrega valor) e do princípio **Data-First**, onde a interface respeita rigorosamente o contrato do `SCHEMA.md`.

---

## 👥 2. Diagrama de Caso de Uso (DCU)

*Visão funcional de alto nível descrevendo quem faz o quê no sistema.*

```mermaid
useCaseDiagram
    actor "João (Aluno)" as J
    actor "Ana (Gestora)" as A
    
    package "Sistema de Presença VEM" {
        usecase "Registrar Presença (Mobile)" as UC1
        usecase "Aceitar Termos LGPD" as UC2
        usecase "Visualizar Painel de Controle" as UC3
        usecase "Exportar Lista CSV" as UC4
    }
    
    J --> UC1
    UC1 ..> UC2 : <<include>>
    A --> UC3
    A --> UC4
```

---

## 📱 3. Wireframe: Tela do João (Mobile-First)

*Foco: Registro ultra-rápido (< 15s) com design Glassmorphism.*

**Estrutura Visual:**

1. **Header:** Título da palestra e logo translúcido.
2. **Card Central (Glassmorphism):**
    * Fundo com `blur` e borda fina branca.
    * `aluno_nome`: Input com label visível.
    * `aluno_email`: Input com validação de formato.
    * `aluno_matricula`: Input com teclado numérico.
3. **Checkbox LGPD:** "Aceito o tratamento dos meus dados para fins de certificação" (Obrigatório).
4. **Botão CTA:** "Confirmar Presença" (Cor sólida para alto contraste AAA).

---

## 🖥️ 4. Wireframe: Painel da Ana (Desktop Admin)

*Foco: Gestão de dados e exportação limpa.*

**Estrutura Visual:**

1. **Dashboard:** Contador de presentes em tempo real (Total: X).
2. **Tabela de Dados:**
    * Colunas: Nome | E-mail | Matrícula | Horário do Registro.
3. **Barra de Ação:** Botão "Exportar CSV" que gera o arquivo com BOM e cabeçalhos corretos.

---

## 🔄 5. Diagrama de Sequência (Fluxo de Dados)

*Detalhamento da interação entre o celular do João e o motor da Ana.*

```mermaid
sequenceDiagram
    participant J as Celular do João (Frontend)
    participant S as Flask Server (Ana)
    participant DB as SQLite (database.db)
    
    J->>S: POST /api/registrar (JSON Payload)
    Note over S: Valida contra o SCHEMA.md
    S->>DB: INSERT INTO presencas
    DB-->>S: Confirmação de persistência
    S-->>J: Status 200 (Success Vibe)
```

---

## 🎨 6. Mock Data e Estética (The Vibe)

Para validar a interface antes da conexão real com o backend, o Agente José deve usar:

* **Paleta de Cores:** Gradientes lineares profundos (Deep Blue para Dark Purple).
* **Comportamento:** Ao clicar em enviar, o formulário deve sumir com uma transição suave, exibindo uma tela de sucesso com um ícone de "Check" animado (SVG embutido).
* **Resiliência:** A interface deve carregar apenas ativos locais para garantir o funcionamento **Offline-First**.

---

### 🛂 Instrução para a IA
>
> *"José, use este wireframe como base inegociável para o `index.html`. Não adicione 'enfeites' que aumentem a latência ou o consumo de dados. Ana, certifique-se de que o motor backend suporte exatamente o fluxo descrito no Diagrama de Sequência."*
