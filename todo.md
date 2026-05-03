# ReLuiz Business - TODO

## Fase 1: MVP (Estrutura Base + Funcionalidades Essenciais)

### Onboarding & Autenticação
- [ ] Tela de boas-vindas com apresentação do app
- [ ] Tela de seleção de porte (MEI/ME/EPP)
- [ ] Tela de configuração inicial (nome negócio, moeda, tipo)
- [ ] Persistência de configurações iniciais

### Estrutura Base
- [x] Configurar navegação por abas (Tab Bar com 5 abas)
- [x] Criar componentes reutilizáveis (KPI Card, Product Card, etc)
- [x] Implementar tema de cores ReLuiz
- [x] Configurar AsyncStorage para persistência local
- [x] Criar estrutura de tipos TypeScript para domínio

### Dashboard Principal
- [x] Tela principal com resumo de KPIs
- [x] Exibir indicadores visuais (semáforo)
- [x] Implementar cálculo automático de margem de lucro
- [x] Implementar cálculo de ticket médio
- [x] Implementar cálculo de ponto de equilíbrio
- [x] Atalhos rápidos (Venda Rápida, Novo Produto)

### Módulo de Estoque (CRUD Básico)
- [x] Tela de lista de produtos
- [x] Tela de detalhes do produto
- [x] Criar novo produto
- [ ] Editar produto existente
- [x] Deletar produto
- [x] Indicadores visuais de estoque (verde/amarelo/vermelho)
- [x] Filtros básicos (ativo/inativo, categoria)

### Módulo de Vendas (Venda Rápida)
- [x] Tela de venda rápida com busca de produto
- [x] Inserir quantidade e preço
- [x] Calcular total e margem automaticamente
- [ ] Registrar cliente (opcional)
- [x] Finalizar venda e atualizar estoque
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
- [x] Tela de DRE com receita, custos, lucro
- [x] Explicação em linguagem simples
- [x] Filtro por período (semana, mês, customizado)
- [x] Gráfico de evolução

### Relatórios Básicos
- [x] Relatório semanal automático
- [x] Comparação mês a mês
- [x] Top 5 produtos mais vendidos
- [x] Top 5 clientes
- [x] Gráficos visuais (linha, pizza, barra)

### Perfil de Cliente
- [ ] Registrar cliente em cada venda
- [ ] Tela de clientes com ranking
- [ ] Frequência de compra por cliente
- [ ] Ticket médio por cliente
- [ ] Histórico de compras

---

## Fase 3: Recursos Avançados

### Formação de Preço Automática
- [x] Input de custo, custos fixos, margem desejada
- [x] Cálculo automático de preço ideal
- [x] Simulador de preço (e se aumentar/diminuir)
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
