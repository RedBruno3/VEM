# 01-NORTH_STAR.md: Intenção e Limites do Projeto

## 🎯 1. Intenção Central (The North Star)

Uma única frase que define o sucesso absoluto do projeto.

R:Distribuição e promoção de figurinhas digitais com alta qualidade visual, facilitando o compartilhamento e a divulgação do conteúdo de forma mais eficiente.

## 😫 2. O Problema Real (A Dor)

Qual é a dor do mundo real que estamos resolvendo? 
R:Junto com a Copa do Mundo,o albúm e as figurinhas vem tomando a boca do povo e da criançada, mas infelizmente um grande problema vem junto: A venda de figurinhas falsificadas. Virou um problema nacional, pela procura, a quantidade de falsificadas vem aumentando exponencialmente, gerando grandes dúvidas sobre as próprias originais, além das que são roubadas das embalagens de refrigerantes.


## 👥 3. Público-Alvo (As Personas)

Lucas (Criança): Quer colecionar as figurinhas e completar o albúm, além de diversão, ser um fator de socialização entre as crianças. Ele não sabe diferenciar uma figurinha falsificada de uma original e se decepciona ao comprar um produto promocional que deveria conter alguma figurinha, mas não possui

José (Adulto/Pai do Lucas):O pai que é "obrigado" a comprar para o filho. Ele já colecionou antes com o pai e isso acaba despertando uma "obrigatoriedade" de fazer com o próprio filho. Ele só paga. É muito difícil de prestar atenção nos detalher sobre a figurinha ser falsa ou original.

Fabiano(Adulto/Pai do Fulano):O pai que gosta mais do que a própria criança. Ele já colecionou antes com o pai e isso acaba despertando uma "obrigatoriedade" de fazer com o próprio filho. Geralmente ele se compromente em só comprar originais, mas não tem total certeza sobre diferenciar os 2 tipos de figurinhas.

Predo (Adulto/Colecionador): É o tipo de pessoa que sempre compra o album mais caro e milhares de pacotinho no ínicio das vendas. Geralmente ele só gosta da parte de colecionar, mas pode haver alguma intenção de venda depois de um certas décadas. Ele tem muita noção sobre as figurinhas e sabe diferenciar uma original de uma pirata, mas acaba sofrendo com as figurinhas de produtos promocionais.

Geraldo (Adulto/Revendedor): É o tipo de pessoa que compra uma gigantesca quantidade de pacotes para poder tirar uma quantidade maior de cartas e ter mais chances de tirar as cartas mais raras, vendendo por um preço muito maior durante e depois da época de copa. Ele é enganado e acaba enganando muitos outros pela sua ignorância. Geralmente compra de muitos lugares diferentes e sem saber da sua procedência.

## 🔍 4. Checklist de Descoberta (5 Questões)

Critérios fundamentais que a IA deve respeitar ao propor soluções:
Fonte do dado: As informações das figurinhas devem vir de um sistema de cadastro simples (ex: formulário ou API leve), sem necessidade de login complexo.
Entrega: O sistema deve permitir identificar e validar a autenticidade das figurinhas de forma rápida e acessível para o usuário.
Regra de ouro: O sistema deve ajudar o usuário a diferenciar figurinhas originais de falsificadas de forma simples e intuitiva.
Resiliência: A solução deve funcionar mesmo com conexão limitada, priorizando carregamento rápido e baixa dependência de internet.
Interface: A experiência deve ser simples, visual e voltada para usuários leigos (crianças e adultos), com foco em clareza e facilidade de uso.

## 🚫 5. Limites e Fora de Escopo

NÃO haverá sistema de compra e venda de figurinhas dentro da plataforma.
NÃO será implementado um sistema complexo de autenticação ou login por redes sociais.
NÃO haverá integração com bancos ou meios de pagamento.
NÃO será utilizado reconhecimento de imagem avançado (IA pesada) para validação de autenticidade.


## ⚖️ 6. Mindset de Simplicidade (Karpathy Style)

Este projeto segue a regra 80/20: a maior parte do valor está em uma solução simples e direta para identificar e promover a autenticidade de figurinhas.
Foco: uma interface web simples ou o aplicativo que permite ao usuário consultar ou validar figurinhas de forma rápida, sem complexidade desnecessária. O MVP deve priorizar clareza, velocidade e usabilidade, evitando qualquer excesso de funcionalidades que não impactem diretamente a experiência do usuário.

### 🛂 Instrução para a IA

"Antes de iniciar a Fase 2 (Requisitos), leia este arquivo. Qualquer funcionalidade sugerida que fira os limites do Item 5 ou o Mindset do Item 6 deve ser descartada imediatamente".
