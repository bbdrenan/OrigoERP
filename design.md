# ReLuiz Business - Design de Interface Móvel

## Visão Geral
O ReLuiz Business é um aplicativo de gestão de negócios para MEI e pequenos empreendedores, focado em transformar dados em decisões estratégicas através de inteligência de negócios integrada.

**Plataforma:** iOS e Android em modo retrato (9:16)  
**Orientação:** Portrait com suporte a one-handed usage  
**Padrão:** Apple Human Interface Guidelines (HIG) - sentir como app nativo iOS

---

## Estrutura de Telas

### 1. **Onboarding & Autenticação**
- **Tela de Boas-vindas**: Apresentação do app e seus diferenciais
- **Tela de Configuração Inicial**: Seleção de porte (MEI/ME/EPP), tipo de negócio
- **Tela de Dados Básicos**: Nome do negócio, moeda, período fiscal

### 2. **Dashboard Principal** (Hub Central)
- **Indicadores Visuais**: Semáforo (Verde/Amarelo/Vermelho) com KPIs principais
  - Margem de lucro (%)
  - Ticket médio (R$)
  - Giro de estoque (dias)
  - Ponto de equilíbrio (R$)
- **Modo Consultor**: Card destacado com insights automáticos
  - "Seu lucro caiu por causa do aumento do custo X"
  - "Você pode aumentar seu preço em 8% sem perder margem"
  - "Esse produto te dá prejuízo e você não percebeu"
- **Resumo Rápido**: Faturamento hoje, lucro do mês, tendência
- **Atalhos Rápidos**: Botões para Venda Rápida, Novo Produto, Consultar Estoque

### 3. **Módulo de Estoque**
- **Tela de Produtos**: Lista com filtros (ativo/inativo, categoria)
  - Cada produto mostra: nome, SKU, estoque atual, preço, status
  - Indicador visual: verde (ok), amarelo (mínimo), vermelho (crítico)
- **Tela de Detalhes do Produto**:
  - Dados básicos (nome, SKU, categoria, descrição)
  - Preço de custo, preço de venda, margem calculada
  - Estoque atual, mínimo, máximo
  - Histórico de movimentação
  - Gráfico de vendas (últimos 30 dias)
- **Tela de Entrada de Estoque**: Registrar compra/recebimento
  - Produto, quantidade, custo unitário, data
  - Foto do recibo (opcional)
- **Tela de Saída de Estoque**: Registrar venda/devolução
  - Produto, quantidade, preço, cliente (opcional)
- **Alertas de Estoque**: 
  - Produtos com estoque mínimo
  - Sugestão de recompra automática
  - Previsão de falta (baseado em vendas)

### 4. **Módulo de Vendas**
- **Venda Rápida**: Interface simplificada para registrar venda em tempo real
  - Busca rápida de produto
  - Quantidade, preço (com sugestão)
  - Desconto (opcional)
  - Cliente (opcional)
  - Botão "Finalizar Venda"
- **Histórico de Vendas**: Lista com filtros (data, cliente, produto)
  - Cada venda mostra: data, cliente, total, lucro
- **Perfil do Cliente**:
  - Quem compra mais (ranking)
  - Frequência de compra
  - Ticket médio por cliente
  - Histórico de compras

### 5. **Módulo Financeiro**
- **DRE Simplificada** (Demonstração de Resultado):
  - Receita total (período selecionável)
  - (-) Custos variáveis (% do faturamento)
  - (-) Custos fixos (rateados)
  - = Lucro líquido
  - Explicação em linguagem simples (sem jargão contábil)
- **Formação de Preço**:
  - Input: Custo da matéria-prima, custos fixos rateados, margem desejada
  - Output: Preço ideal de venda, lucro por unidade
  - Simulador: "E se eu baixar/aumentar o preço?"
- **Fluxo de Caixa Projetado**:
  - Saldo atual
  - Previsão dos próximos dias/semanas
  - Aviso de possível falta de dinheiro
  - Gráfico de tendência

### 6. **Dashboard de Indicadores**
- **Margem de Lucro por Produto**: Top 5 mais lucrativos, Top 5 menos lucrativos
- **Margem Geral do Negócio**: % da receita que vira lucro
- **Ponto de Equilíbrio**: Quanto precisa vender para não ter prejuízo
- **Ticket Médio**: Valor médio por venda
- **Lucratividade vs Rentabilidade**: Diferença visual e explicação
- **Giro de Estoque**: Quantas vezes o estoque "roda" por mês

### 7. **Modo Consultor** (Diferencial Principal)
- **Análise Automática**: O app analisa dados e gera insights
  - "Você está vendendo bem, mas lucrando pouco"
  - "Se reduzir custo X, seu lucro sobe Y%"
  - "Seu preço está abaixo do ideal"
  - "Esse produto é um 'vira lata' (baixa margem, alto giro)"
- **Recomendações Acionáveis**: Sugestões práticas baseadas em dados
- **Histórico de Insights**: Acompanhar evolução das recomendações

### 8. **Relatórios & Análises**
- **Relatório Semanal Automático**:
  - Faturamento
  - Lucro
  - O que melhorou/piorou
  - Top 3 produtos
- **Comparação Mês a Mês**: Gráficos de evolução
- **Simulador de Crescimento**: "Se vender X, quanto lucra?"
- **Controle de Metas**: Definir e acompanhar metas de faturamento/lucro
- **Checklist de Gestão**: "Você não registrou custos essa semana"

### 9. **Configurações & Perfil**
- **Dados da Empresa**: Nome, porte (MEI/ME/EPP), tipo de negócio
- **Configurações Financeiras**: Moeda, período fiscal, custos fixos
- **Preferências**: Notificações, tema (claro/escuro), idioma
- **Backup & Sincronização**: Opção de backup local
- **Sobre**: Versão, ajuda, contato

---

## Fluxos de Usuário Principais

### Fluxo 1: Registrar uma Venda
1. Usuário toca em "Venda Rápida" no dashboard
2. Busca o produto (por nome ou SKU)
3. Insere quantidade
4. Preço é sugerido automaticamente
5. Seleciona cliente (opcional)
6. Toca "Finalizar Venda"
7. Estoque é atualizado automaticamente
8. Dashboard reflete a nova venda

### Fluxo 2: Analisar Lucratividade de um Produto
1. Usuário vai para "Estoque" → Seleciona um produto
2. Vê detalhes: custo, preço, margem, estoque
3. Vê gráfico de vendas (últimos 30 dias)
4. Modo Consultor sugere: "Aumentar preço em 5% não vai afetar vendas"
5. Usuário pode simular novo preço
6. Confirma ou descarta a sugestão

### Fluxo 3: Consultar Modo Consultor
1. Usuário vai para Dashboard
2. Vê card "Modo Consultor" com insights
3. Toca para ver análise completa
4. Vê recomendações acionáveis com base em dados
5. Pode explorar cada recomendação em detalhes

### Fluxo 4: Gerar Relatório Semanal
1. Usuário vai para "Relatórios"
2. Seleciona período (semana, mês, customizado)
3. Vê resumo visual: faturamento, lucro, tendência
4. Pode compartilhar ou exportar (PDF/imagem)

---

## Paleta de Cores (ReLuiz Brand)

| Elemento | Cor | Uso |
|----------|-----|-----|
| **Primary** | #0066CC (Azul Corporativo) | Botões, links, destaque |
| **Success** | #22C55E (Verde) | Indicador positivo, margem boa |
| **Warning** | #F59E0B (Amarelo) | Alerta, estoque mínimo |
| **Error** | #EF4444 (Vermelho) | Crítico, prejuízo |
| **Background** | #FFFFFF / #0F172A (Dark) | Fundo das telas |
| **Surface** | #F8FAFC / #1E293B (Dark) | Cards, superfícies |
| **Foreground** | #0F172A / #F1F5F9 (Dark) | Texto principal |
| **Muted** | #64748B / #94A3B8 (Dark) | Texto secundário |

---

## Componentes Reutilizáveis

### 1. **KPI Card** (Indicador)
- Título, valor, unidade, tendência (↑↓)
- Cor de fundo baseada em status (verde/amarelo/vermelho)
- Ícone representativo

### 2. **Product Card**
- Nome, SKU, estoque, preço
- Indicador visual de status
- Ações rápidas (editar, deletar)

### 3. **Sale Item**
- Produto, quantidade, preço, total
- Margem calculada
- Ações (remover, editar)

### 4. **Insight Card** (Modo Consultor)
- Ícone, título, descrição
- Recomendação acionável
- Botão "Explorar" ou "Aplicar"

### 5. **Chart Component**
- Gráficos de linha (vendas, lucro)
- Gráficos de pizza (distribuição de vendas)
- Gráficos de barra (comparação)

---

## Padrões de Interação

### Navegação
- **Tab Bar Inferior**: 5 abas principais
  1. Dashboard (casa)
  2. Estoque (caixa)
  3. Vendas (carrinho)
  4. Financeiro (gráfico)
  5. Mais (menu)

### Feedback Visual
- **Press Feedback**: Escala 0.97 + haptic leve
- **Loading States**: Spinner com mensagem contextual
- **Success Feedback**: Toast verde com ícone de check
- **Error Feedback**: Toast vermelho com ícone de alerta

### Gestos
- **Swipe para voltar**: Padrão iOS
- **Pull-to-refresh**: Em listas (vendas, estoque)
- **Long-press**: Menu de contexto (deletar, editar)

---

## Adaptação por Porte

### MEI (Microempreendedor Individual)
- Interface simplificada
- Foco em: Venda Rápida, Estoque Básico, Lucro/Prejuízo
- Sem: Múltiplos usuários, relatórios complexos

### ME (Microempresa)
- Interface intermediária
- Foco em: Estoque completo, Análises, Modo Consultor
- Inclui: Perfil de cliente, DRE simplificada

### EPP (Empresa de Pequeno Porte)
- Interface completa
- Foco em: Análises avançadas, Simulador, Metas
- Inclui: Múltiplos produtos, fluxo de caixa projetado

---

## Prioridades de Implementação

### Fase 1 (MVP)
- [ ] Onboarding básico
- [ ] Dashboard com KPIs
- [ ] Módulo de Estoque (CRUD básico)
- [ ] Venda Rápida
- [ ] Persistência local (AsyncStorage)

### Fase 2
- [ ] Modo Consultor (análises automáticas)
- [ ] DRE Simplificada
- [ ] Relatórios básicos
- [ ] Perfil de cliente

### Fase 3
- [ ] Formação de preço automática
- [ ] Fluxo de caixa projetado
- [ ] Simulador de crescimento
- [ ] Integração com WhatsApp (futura)

---

## Notas de Design

- **Acessibilidade**: Texto legível, contraste adequado, suporte a VoiceOver
- **Performance**: Listas com FlatList, lazy loading de dados
- **Offline-first**: Tudo funciona sem internet, sincroniza quando conecta
- **Responsividade**: Adaptado para telas de 5" a 6.7"
