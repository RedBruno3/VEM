# 📊 SCHEMA.md: Constituição dos Dados e Contratos de API (V2 - Validador de Figurinhas)

## 📑 1. Identificação do Modelo

**Projeto:** Sistema de Validação de Figurinhas (Anti-falsificação)
**Arquiteta de Dados:** Ana (Backend)
**Versão:** 2.0

---

## 🏛️ 2. Entidades e Atributos (The Law)

### 👤 Tabela: `figurinhas`

| Campo | Tipo | Restrição | Descrição |
| :--- | :--- | :--- | :--- |
| `id` | Integer | Primary Key | Identificador único autoincremento. |
| `codigo` | String | UNIQUE, Not Null | Código impresso na figurinha (ex: BRA-10). |
| `jogador` | String | Not Null | Nome do jogador ou item. |
| `tipo` | String | Not Null | Categoria/Raridade (ex: Base, Holográfica). |
| `peso_oficial` | String | Not Null | Peso para validação física (ex: 1.14g). |
| `marcas_seguranca` | String | Not Null | Texto descritivo sobre marcas d'água ou detalhes gráficos. |
| `timestamp` | DateTime | Default: NOW | Data e hora automática do registro no catálogo. |

---

## 📜 3. Contrato de API (JSON is Law)

### 📥 Cadastro de Figurinha (POST /api/admin/figurinhas) - Restrito (Header X-Admin-Token)
```json
{
  "codigo": "BRA-10",
  "jogador": "Neymar Jr.",
  "tipo": "Ouro",
  "peso_oficial": "1.14g",
  "marcas_seguranca": "Borda brilhante e textura fosca no fundo."
}
```

### 📤 Consulta de Figurinha (GET /api/figurinhas/buscar?q=BRA-10) - Público
```json
[
  {
    "codigo": "BRA-10",
    "jogador": "Neymar Jr.",
    "tipo": "Ouro",
    "peso_oficial": "1.14g",
    "marcas_seguranca": "Borda brilhante e textura fosca no fundo."
  }
]
```
