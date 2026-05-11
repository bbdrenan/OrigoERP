# 🧪 GUIA DE TESTES FINAIS - SEXTA-FEIRA
## OrigoERP v1.0.0 - Testes Completos Antes do Lançamento

**Data:** 11 de Maio de 2026  
**Versão:** 1.0.0  
**Duração Estimada:** 8-10 horas  
**Objetivo:** Validar 100% das funcionalidades antes do lançamento comercial

---

## 📱 PARTE 1: TESTES MOBILE iOS (2-3 horas)

### Pré-requisitos
- [ ] iPhone com iOS 13+ (ou simulador)
- [ ] Expo Go instalado
- [ ] QR code gerado (`pnpm qr`)
- [ ] Conexão de internet estável
- [ ] Bateria do dispositivo > 50%

### 1.1 Autenticação (15 minutos)

#### Teste 1.1.1: Registrar Novo Usuário
```
1. Abrir app no Expo Go
2. Clicar em "Criar Conta"
3. Preencher:
   - Email: teste@origoerp.com.br
   - Senha: Senha123!@
   - Confirmar Senha: Senha123!@
4. Clicar em "Registrar"
5. Verificar se redirecionou para dashboard
```
**Esperado:** ✅ Usuário criado e logado automaticamente

#### Teste 1.1.2: Login com Email/Senha
```
1. Fazer logout (Menu > Configurações > Logout)
2. Na tela de login, preencher:
   - Email: teste@origoerp.com.br
   - Senha: Senha123!@
3. Clicar em "Entrar"
4. Verificar se redirecionou para dashboard
```
**Esperado:** ✅ Login bem-sucedido

#### Teste 1.1.3: Recuperação de Senha
```
1. Na tela de login, clicar em "Esqueceu a senha?"
2. Preencher email: teste@origoerp.com.br
3. Clicar em "Enviar"
4. Verificar se apareceu mensagem de sucesso
```
**Esperado:** ✅ Email de recuperação enviado

#### Teste 1.1.4: Logout
```
1. No dashboard, ir para Menu > Configurações
2. Clicar em "Logout"
3. Confirmar logout
4. Verificar se voltou para tela de login
```
**Esperado:** ✅ Logout bem-sucedido

---

### 1.2 Dashboard (15 minutos)

#### Teste 1.2.1: Exibição de KPIs
```
1. Fazer login
2. Verificar se dashboard mostra:
   - Faturamento (R$ 0,00 no início)
   - Lucro (R$ 0,00 no início)
   - Margem de Lucro (0%)
   - Ticket Médio (R$ 0,00)
   - Ponto de Equilíbrio (R$ 0,00)
3. Verificar se todos os valores estão formatados em Real
```
**Esperado:** ✅ Todos os KPIs exibidos corretamente

#### Teste 1.2.2: Navegação por Abas
```
1. No dashboard, clicar em cada aba:
   - Dashboard (casa)
   - Vendas (gráfico)
   - Estoque (caixa)
   - Financeiro (moeda)
   - Mais (três pontos)
2. Verificar se cada aba carrega corretamente
3. Voltar para dashboard
```
**Esperado:** ✅ Todas as abas navegáveis

#### Teste 1.2.3: Logo e Branding
```
1. No dashboard, verificar:
   - Logo dos 3 nodes (azul → verde → amarelo) visível
   - Nome "OrigoERP" exibido
   - Cores profissionais (azul principal)
   - Design limpo e organizado
```
**Esperado:** ✅ Branding correto

---

### 1.3 Módulo de Vendas (30 minutos)

#### Teste 1.3.1: Registrar Venda Simples
```
1. Ir para aba "Vendas"
2. Clicar em "Nova Venda"
3. Preencher:
   - Cliente: "João Silva"
   - Produto: "Produto Teste"
   - Quantidade: 2
   - Preço Unitário: R$ 50,00
   - Modo de Pagamento: Dinheiro
4. Clicar em "Registrar Venda"
5. Verificar se venda foi adicionada ao histórico
```
**Esperado:** ✅ Venda registrada com lucro calculado

#### Teste 1.3.2: Verificar Cálculo de Lucro
```
1. Criar venda com:
   - Preço de Custo: R$ 30,00
   - Preço de Venda: R$ 50,00
   - Quantidade: 1
2. Verificar se lucro calculado = R$ 20,00
3. Verificar se margem = 40%
```
**Esperado:** ✅ Cálculo correto

#### Teste 1.3.3: Histórico de Vendas
```
1. Ir para "Histórico de Vendas"
2. Verificar se todas as vendas aparecem
3. Testar filtros:
   - Por data
   - Por cliente
   - Por modo de pagamento
4. Testar busca por cliente
```
**Esperado:** ✅ Histórico completo com filtros funcionando

#### Teste 1.3.4: Deletar Venda
```
1. No histórico, clicar em uma venda
2. Clicar em "Deletar"
3. Confirmar deleção
4. Verificar se venda foi removida
5. Verificar se estoque foi restaurado
```
**Esperado:** ✅ Venda deletada e estoque restaurado

#### Teste 1.3.5: Múltiplos Modos de Pagamento
```
1. Registrar vendas com diferentes modos:
   - Dinheiro
   - Cartão de Crédito
   - Cartão de Débito
   - PIX
   - Boleto
2. Verificar se todos aparecem no histórico
```
**Esperado:** ✅ Todos os modos de pagamento funcionando

---

### 1.4 Módulo de Estoque (30 minutos)

#### Teste 1.4.1: Criar Produto
```
1. Ir para aba "Estoque"
2. Clicar em "Novo Produto"
3. Preencher:
   - Nome: "Camiseta Azul"
   - Quantidade: 50
   - Preço de Custo: R$ 20,00
   - Preço de Venda: R$ 50,00
   - Unidade: Unidade
4. Clicar em "Criar"
5. Verificar se produto foi adicionado
```
**Esperado:** ✅ Produto criado com sucesso

#### Teste 1.4.2: Editar Produto
```
1. Clicar em um produto
2. Clicar em "Editar"
3. Alterar:
   - Quantidade: 45
   - Preço de Venda: R$ 55,00
4. Clicar em "Salvar"
5. Verificar se alterações foram salvas
```
**Esperado:** ✅ Produto editado corretamente

#### Teste 1.4.3: Alertas de Estoque
```
1. Criar produto com:
   - Quantidade: 5
   - Mínimo: 10
2. Verificar se aparece alerta "Estoque Crítico"
3. Criar produto com:
   - Quantidade: 15
   - Mínimo: 10
4. Verificar se aparece alerta "Estoque Baixo"
```
**Esperado:** ✅ Alertas exibidos corretamente

#### Teste 1.4.4: Reposição Rápida
```
1. Clicar em produto com estoque baixo
2. Clicar em "+ Adicionar"
3. Preencher quantidade: 20
4. Clicar em "Confirmar"
5. Verificar se estoque foi atualizado
```
**Esperado:** ✅ Reposição realizada

#### Teste 1.4.5: Unidades de Medida
```
1. Criar produtos com diferentes unidades:
   - Unidade (un)
   - Quilograma (kg)
   - Litro (l)
   - Metro (m)
2. Verificar se cada unidade é exibida corretamente
```
**Esperado:** ✅ Todas as unidades funcionando

#### Teste 1.4.6: Deletar Produto
```
1. Clicar em um produto
2. Clicar em "Deletar"
3. Confirmar deleção
4. Verificar se produto foi removido
```
**Esperado:** ✅ Produto deletado

---

### 1.5 Módulo Financeiro (30 minutos)

#### Teste 1.5.1: Ponto de Equilíbrio
```
1. Ir para aba "Financeiro"
2. Ir para "Ponto de Equilíbrio"
3. Preencher:
   - Custos Fixos: R$ 1.000,00
   - Margem de Contribuição: 40%
4. Verificar se PE calculado = R$ 2.500,00
```
**Esperado:** ✅ PE calculado corretamente

#### Teste 1.5.2: Alertas de PE
```
1. Com PE = R$ 2.500,00
2. Criar vendas totalizando:
   - R$ 2.000,00 (deve aparecer CRITICAL)
   - R$ 2.250,00 (deve aparecer WARNING)
   - R$ 2.500,00 (deve aparecer SAFE)
```
**Esperado:** ✅ Alertas exibidos corretamente

#### Teste 1.5.3: Simulador "E Se..."
```
1. No Ponto de Equilíbrio, clicar em "Simular"
2. Simular:
   - Aumento de custos fixos: +20%
   - Redução de margem: -10%
3. Verificar novo PE calculado
4. Verificar interpretação automática
```
**Esperado:** ✅ Simulador funcionando

#### Teste 1.5.4: DRE
```
1. Ir para "Relatórios"
2. Clicar em "DRE"
3. Verificar se mostra:
   - Faturamento
   - Custos
   - Lucro Bruto
   - Despesas
   - Lucro Líquido
4. Verificar formatação em Real
```
**Esperado:** ✅ DRE exibido corretamente

#### Teste 1.5.5: Fluxo de Caixa
```
1. Ir para "Fluxo de Caixa"
2. Verificar se mostra:
   - Entradas
   - Saídas
   - Saldo
3. Verificar por período (dia, semana, mês)
```
**Esperado:** ✅ Fluxo de caixa exibido

#### Teste 1.5.6: Relatórios com Gráficos
```
1. Ir para "Relatórios"
2. Verificar gráficos:
   - Linha (vendas por dia)
   - Pizza (modo de pagamento)
   - Barras (top 5 produtos)
3. Testar seletores de período
```
**Esperado:** ✅ Gráficos exibidos corretamente

---

### 1.6 Modo Consultor (20 minutos)

#### Teste 1.6.1: Recomendação de Rateio
```
1. Criar várias vendas de diferentes produtos
2. Ir para "Modo Consultor"
3. Verificar se aparece recomendação de rateio
4. Verificar se % de vendas está correto
5. Verificar se quantidade recomendada faz sentido
```
**Esperado:** ✅ Recomendação baseada em histórico

#### Teste 1.6.2: Exportar Recomendação em PDF
```
1. No Modo Consultor, clicar em "Exportar PDF"
2. Verificar se PDF foi gerado
3. Verificar conteúdo do PDF
4. Verificar se pode compartilhar
```
**Esperado:** ✅ PDF gerado e compartilhável

---

### 1.7 Notificações (10 minutos)

#### Teste 1.7.1: Notificações Push
```
1. Ir para Configurações > Notificações
2. Ativar notificações
3. Criar uma venda importante
4. Verificar se recebeu notificação
```
**Esperado:** ✅ Notificação recebida

#### Teste 1.7.2: Alertas de Estoque
```
1. Criar produto com estoque crítico
2. Verificar se recebeu alerta
```
**Esperado:** ✅ Alerta recebido

---

### 1.8 Modo Offline (15 minutos)

#### Teste 1.8.1: Funcionar Sem Internet
```
1. Desativar WiFi e dados móveis
2. Tentar registrar venda
3. Verificar se venda foi salva localmente
4. Reativar internet
5. Verificar se sincronizou automaticamente
```
**Esperado:** ✅ Funciona offline e sincroniza

#### Teste 1.8.2: Indicador de Sincronização
```
1. Com internet, verificar indicador
2. Desativar internet
3. Verificar se indicador mudou
4. Reativar internet
5. Verificar se sincronizou
```
**Esperado:** ✅ Indicador funciona corretamente

---

### 1.9 Temas (10 minutos)

#### Teste 1.9.1: Trocar Tema
```
1. Ir para Configurações > Tema
2. Testar cada tema:
   - Light
   - Dark
   - Azul
   - Verde
   - Roxo
   - Rosa
3. Verificar se cores estão corretas
```
**Esperado:** ✅ Todos os temas funcionando

#### Teste 1.9.2: Modo Escuro/Claro
```
1. Ir para Configurações > Modo
2. Testar:
   - Automático
   - Claro
   - Escuro
3. Verificar se muda conforme seleção
```
**Esperado:** ✅ Modo escuro/claro funciona

---

### 1.10 Acessibilidade (10 minutos)

#### Teste 1.10.1: Tamanho de Fonte
```
1. Ir para Configurações > Acessibilidade
2. Aumentar tamanho de fonte
3. Verificar se texto fica maior
4. Diminuir tamanho
5. Verificar se volta ao normal
```
**Esperado:** ✅ Tamanho de fonte ajustável

#### Teste 1.10.2: Contraste
```
1. Ativar contraste alto
2. Verificar se cores ficam mais contrastadas
3. Desativar
4. Verificar se volta ao normal
```
**Esperado:** ✅ Contraste funciona

---

### 1.11 Performance (10 minutos)

#### Teste 1.11.1: Tempo de Carregamento
```
1. Abrir app
2. Medir tempo até dashboard aparecer
3. Deve ser < 3 segundos
```
**Esperado:** ✅ < 3 segundos

#### Teste 1.11.2: Navegação Rápida
```
1. Clicar entre abas rapidamente
2. Verificar se não trava
3. Verificar se carrega rápido
```
**Esperado:** ✅ Navegação fluida

#### Teste 1.11.3: Uso de Memória
```
1. Abrir app
2. Navegar por todas as telas
3. Verificar se não fica lento
4. Verificar se não fecha inesperadamente
```
**Esperado:** ✅ Sem travamentos

---

## 🤖 PARTE 2: TESTES MOBILE Android (2-3 horas)

### Pré-requisitos
- [ ] Android 8.0+ (ou emulador)
- [ ] Expo Go instalado
- [ ] QR code gerado
- [ ] Conexão de internet estável

### Repetir TODOS os testes da Parte 1 (1.1 a 1.11)

**Observações Específicas do Android:**
- [ ] Verificar se botão voltar funciona
- [ ] Verificar se notificações aparecem na bandeja
- [ ] Verificar se permissões são solicitadas corretamente
- [ ] Verificar se ícone adaptativo aparece corretamente

---

## 🌐 PARTE 3: TESTES WEB (2 horas)

### Pré-requisitos
- [ ] Computador com navegador moderno
- [ ] Conexão de internet estável
- [ ] Conta de teste criada

### 3.1 Navegadores (30 minutos)

Testar em:
- [ ] Chrome (versão atual)
- [ ] Safari (versão atual)
- [ ] Firefox (versão atual)
- [ ] Edge (versão atual)

Para cada navegador, verificar:
- [ ] Login funciona
- [ ] Dashboard carrega
- [ ] Todos os módulos funcionam
- [ ] Sem erros no console

### 3.2 Responsividade (20 minutos)

Testar em diferentes resoluções:
- [ ] Desktop (1920x1080)
- [ ] Laptop (1366x768)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

Verificar:
- [ ] Layout se adapta
- [ ] Texto legível
- [ ] Botões clicáveis
- [ ] Sem scroll horizontal

### 3.3 Funcionalidades Web (1 hora)

Repetir testes principais:
- [ ] Login/Registro
- [ ] Dashboard
- [ ] Vendas
- [ ] Estoque
- [ ] Financeiro
- [ ] Relatórios

---

## 🔄 PARTE 4: TESTES DE SINCRONIZAÇÃO (1 hora)

### 4.1 Mobile → Web

#### Teste 4.1.1: Venda no Mobile
```
1. Registrar venda no mobile
2. Abrir web em outro dispositivo/navegador
3. Aguardar 5 segundos
4. Verificar se venda apareceu no web
```
**Esperado:** ✅ Sincronizou em < 5 segundos

#### Teste 4.1.2: Produto no Mobile
```
1. Criar produto no mobile
2. Abrir web
3. Verificar se produto apareceu
```
**Esperado:** ✅ Sincronizou

---

### 4.2 Web → Mobile

#### Teste 4.2.1: Venda no Web
```
1. Registrar venda no web
2. Abrir mobile
3. Aguardar sincronização
4. Verificar se venda apareceu
```
**Esperado:** ✅ Sincronizou

#### Teste 4.2.2: Estoque no Web
```
1. Editar estoque no web
2. Abrir mobile
3. Verificar se quantidade foi atualizada
```
**Esperado:** ✅ Sincronizou

---

### 4.3 Conflitos de Sincronização

#### Teste 4.3.1: Edição Simultânea
```
1. Abrir mesmo produto no mobile e web
2. Editar quantidade no mobile: 50
3. Editar quantidade no web: 60
4. Aguardar sincronização
5. Verificar qual valor prevaleceu (último a ser salvo)
```
**Esperado:** ✅ Sem erro, último valor prevalece

---

## 💳 PARTE 5: TESTES DE PAGAMENTO (30 minutos)

### Pré-requisitos
- [ ] Stripe em modo teste
- [ ] Cartão de teste: 4242 4242 4242 4242
- [ ] Expiração: 12/25
- [ ] CVC: 123

### 5.1 Upgrade para Premium

#### Teste 5.1.1: Fluxo de Pagamento
```
1. No mobile, ir para Configurações > Planos
2. Clicar em "Upgrade para Premium"
3. Preencher dados do cartão (teste)
4. Clicar em "Pagar"
5. Verificar se pagamento foi processado
```
**Esperado:** ✅ Pagamento bem-sucedido

#### Teste 5.1.2: Webhook Stripe
```
1. Após pagamento, verificar no Stripe Dashboard
2. Confirmar se webhook foi recebido
3. Verificar se status foi atualizado no app
```
**Esperado:** ✅ Webhook recebido e processado

#### Teste 5.1.3: Acesso a Features Premium
```
1. Após upgrade, verificar se:
   - Limite de produtos removido
   - Limite de vendas removido
   - Relatórios avançados desbloqueados
```
**Esperado:** ✅ Features premium acessíveis

---

## 🔐 PARTE 6: TESTES DE SEGURANÇA (30 minutos)

### 6.1 Autenticação

#### Teste 6.1.1: Senha Fraca
```
1. Tentar registrar com senha: "123"
2. Verificar se foi rejeitado
3. Tentar com: "Senha123!"
4. Verificar se foi aceito
```
**Esperado:** ✅ Validação de senha funciona

#### Teste 6.1.2: Token Expirado
```
1. Fazer login
2. Aguardar 24 horas (ou simular)
3. Tentar acessar dados
4. Verificar se foi redirecionado para login
```
**Esperado:** ✅ Token expirado tratado

### 6.2 Dados Sensíveis

#### Teste 6.2.1: Criptografia
```
1. Abrir DevTools (F12)
2. Verificar localStorage
3. Confirmar que senha NÃO está em texto plano
4. Confirmar que dados sensíveis estão criptografados
```
**Esperado:** ✅ Dados criptografados

---

## 📊 PARTE 7: TESTES DE PERFORMANCE (30 minutos)

### 7.1 Mobile

#### Teste 7.1.1: Tempo de Inicialização
```
1. Fechar app completamente
2. Abrir app
3. Medir tempo até dashboard aparecer
4. Deve ser < 3 segundos
```
**Esperado:** ✅ < 3 segundos

#### Teste 7.1.2: Navegação
```
1. Clicar entre abas
2. Medir tempo de carregamento
3. Deve ser < 500ms
```
**Esperado:** ✅ < 500ms

### 7.2 Web

#### Teste 7.2.1: Tempo de Carregamento
```
1. Abrir site em novo navegador
2. Medir tempo até dashboard aparecer
3. Deve ser < 2 segundos
```
**Esperado:** ✅ < 2 segundos

#### Teste 7.2.2: Tamanho de Bundle
```
1. Abrir DevTools
2. Verificar tamanho dos arquivos JS
3. Deve ser < 500KB
```
**Esperado:** ✅ < 500KB

---

## 📋 CHECKLIST FINAL

### Antes de Começar
- [ ] Todos os testes preparados
- [ ] Dispositivos carregados
- [ ] Internet estável
- [ ] Contas de teste criadas
- [ ] Stripe em modo teste
- [ ] Cronômetro/timer preparado

### Durante os Testes
- [ ] Documentar qualquer bug encontrado
- [ ] Tomar screenshots de problemas
- [ ] Anotar tempo de cada teste
- [ ] Verificar console para erros

### Após os Testes
- [ ] Compilar relatório de bugs
- [ ] Compilar relatório de performance
- [ ] Compilar relatório de sucesso
- [ ] Preparar para lançamento

---

## 🐛 TEMPLATE PARA RELATAR BUGS

```
**Título:** [Breve descrição do bug]

**Plataforma:** iOS / Android / Web

**Navegador:** (se web)

**Passos para Reproduzir:**
1. ...
2. ...
3. ...

**Resultado Esperado:**
...

**Resultado Obtido:**
...

**Screenshots:**
[Anexar]

**Severidade:** Crítico / Alto / Médio / Baixo

**Impacto no Lançamento:** Bloqueia / Não Bloqueia
```

---

## ✅ CRITÉRIOS DE SUCESSO

### Para Lançamento
- [ ] 100% dos testes críticos passando
- [ ] 0 bugs críticos encontrados
- [ ] Performance dentro dos limites
- [ ] Sincronização funcionando
- [ ] Pagamento funcionando
- [ ] Segurança validada

### Métricas
- [ ] Tempo de inicialização < 3s
- [ ] Navegação < 500ms
- [ ] 0 crashes durante testes
- [ ] 0 erros no console
- [ ] 100% de cobertura de funcionalidades

---

## 📞 CONTATOS EM CASO DE PROBLEMA

**Suporte Técnico:** support@origoerp.com.br  
**Emergência:** +55 11 99999-9999  
**Slack:** #origo-erp-launch

---

## 📝 NOTAS IMPORTANTES

1. **Não pule testes** - Cada um é importante
2. **Documente tudo** - Mesmo testes bem-sucedidos
3. **Teste em dispositivos reais** - Não apenas simuladores
4. **Teste com dados reais** - Não apenas dados de teste
5. **Teste em conexões lentas** - Simule 3G/4G
6. **Teste com bateria baixa** - Simule modo econômico
7. **Teste com muitos dados** - 1000+ vendas, 500+ produtos
8. **Teste com múltiplos usuários** - Se possível

---

**Documento preparado em:** 11 de Maio de 2026  
**Versão:** 1.0.0  
**Status:** ✅ Pronto para Execução

**Boa sorte nos testes! 🚀**
