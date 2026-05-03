# ReLuiz Business - TODO

## Fase 1: MVP (Estrutura Base + Funcionalidades Essenciais)

### Onboarding & Autenticação
- [ ] Tela de boas-vindas com apresentação do app
- [ ] Tela de seleção de porte (MEI/ME/EPP)
- [ ] Tela de configuração inicial (nome negócio, moeda, tipo)
- [ ] Persistência de configurações iniciais

### Estrutura Base
- [ ] Configurar navegação por abas (Tab Bar com 5 abas)
- [ ] Criar componentes reutilizáveis (KPI Card, Product Card, etc)
- [ ] Implementar tema de cores ReLuiz
- [ ] Configurar AsyncStorage para persistência local
- [ ] Criar estrutura de tipos TypeScript para domínio

### Dashboard Principal
- [ ] Tela principal com resumo de KPIs
- [ ] Exibir indicadores visuais (semáforo)
- [ ] Implementar cálculo automático de margem de lucro
- [ ] Implementar cálculo de ticket médio
- [ ] Implementar cálculo de ponto de equilíbrio
- [ ] Atalhos rápidos (Venda Rápida, Novo Produto)

### Módulo de Estoque (CRUD Básico)
- [ ] Tela de lista de produtos
- [ ] Tela de detalhes do produto
- [ ] Criar novo produto
- [ ] Editar produto existente
- [ ] Deletar produto
- [ ] Indicadores visuais de estoque (verde/amarelo/vermelho)
- [ ] Filtros básicos (ativo/inativo, categoria)

### Módulo de Vendas (Venda Rápida)
- [ ] Tela de venda rápida com busca de produto
- [ ] Inserir quantidade e preço
- [ ] Calcular total e margem automaticamente
- [ ] Registrar cliente (opcional)
- [ ] Finalizar venda e atualizar estoque
- [ ] Histórico de vendas com filtros

### Persistência de Dados
- [ ] Salvar produtos em AsyncStorage
- [ ] Salvar vendas em AsyncStorage
- [ ] Salvar configurações em AsyncStorage
- [ ] Implementar backup/restauração básica

---

## Fase 2: Inteligência de Negócios

### Modo Consultor (Diferencial Principal)
- [ ] Analisar dados de vendas e estoque
- [ ] Gerar insights automáticos sobre lucratividade
- [ ] Sugerir aumentos de preço baseado em margem
- [ ] Identificar produtos com prejuízo
- [ ] Criar card de insights no dashboard
- [ ] Implementar histórico de recomendações

### Módulo Financeiro - DRE Simplificada
- [ ] Tela de DRE com receita, custos, lucro
- [ ] Explicação em linguagem simples
- [ ] Filtro por período (semana, mês, customizado)
- [ ] Gráfico de evolução

### Relatórios Básicos
- [ ] Relatório semanal automático
- [ ] Comparação mês a mês
- [ ] Top 5 produtos mais vendidos
- [ ] Top 5 clientes
- [ ] Gráficos visuais (linha, pizza, barra)

### Perfil de Cliente
- [ ] Registrar cliente em cada venda
- [ ] Tela de clientes com ranking
- [ ] Frequência de compra por cliente
- [ ] Ticket médio por cliente
- [ ] Histórico de compras

---

## Fase 3: Recursos Avançados

### Formação de Preço Automática
- [ ] Input de custo, custos fixos, margem desejada
- [ ] Cálculo automático de preço ideal
- [ ] Simulador de preço (e se aumentar/diminuir)
- [ ] Sugestão de preço baseada em concorrência

### Fluxo de Caixa Projetado
- [ ] Saldo atual de caixa
- [ ] Previsão dos próximos dias/semanas
- [ ] Aviso de possível falta de dinheiro
- [ ] Gráfico de tendência

### Simulador de Crescimento
- [ ] Input: volume de vendas esperado
- [ ] Output: lucro projetado
- [ ] Cenários múltiplos (otimista, realista, pessimista)

### Controle de Metas
- [ ] Definir meta de faturamento
- [ ] Definir meta de lucro
- [ ] Acompanhar progresso visual
- [ ] Notificações de atingimento de metas

### Alertas Inteligentes
- [ ] Alerta de estoque mínimo
- [ ] Sugestão de recompra automática
- [ ] Previsão de falta de produto
- [ ] Checklist de gestão (custos não registrados)

---

## Fase 4: Integrações & Polimento

### Integrações
- [ ] Integração com WhatsApp (futura)
- [ ] QR code para venda presencial (futura)
- [ ] Exportar relatórios (PDF/imagem)

### Testes & QA
- [ ] Testes unitários de cálculos financeiros
- [ ] Testes de fluxo de vendas
- [ ] Testes de persistência de dados
- [ ] Testes em iOS e Android

### Polimento UI/UX
- [ ] Animações suaves
- [ ] Feedback haptic em ações principais
- [ ] Temas dark/light completos
- [ ] Acessibilidade (VoiceOver, TalkBack)

### Documentação
- [ ] README com instruções de uso
- [ ] Guia de funcionalidades
- [ ] FAQ

---

## Bugs & Melhorias Reportadas

(Nenhum por enquanto)

---

## Notas Gerais

- Usar AsyncStorage para persistência local (offline-first)
- Foco em MEI/ME inicialmente
- Modo Consultor é o diferencial principal
- Todas as análises devem ser automáticas e baseadas em dados reais
- Interface deve ser simples e intuitiva para usuários sem conhecimento financeiro
