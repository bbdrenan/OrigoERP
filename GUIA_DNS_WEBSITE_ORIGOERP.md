# 🌐 GUIA: CONFIGURAR DNS E HOSPEDAR WEBSITE EM origoerp.com.br

**Domínio:** origoerp.com.br**Tempo:** 1-2 horas (incluindo propagação DNS)**Custo:** Grátis (Vercel)

---

## 📋 OPÇÃO 1: USAR DNS DO REGISTRO.BR (MAIS FÁCIL)

Se você quer usar apenas o DNS do Registro.br (sem Vercel), siga estes passos:

### Passo 1.1: Acessar Painel do Registro.br

1. Vá para [**https://registro.br**](https://registro.br)

1. Clique em **"Meus Domínios"** (canto superior direito )

1. Faça login com seu email

1. Localize **origoerp.com.br**

1. Clique em **"Gerenciar"**

### Passo 1.2: Configurar Registros DNS

1. Procure por **"Zona DNS"** ou **"Configurar DNS"**

1. Clique em **"Editar Zona DNS"**

1. Você verá uma lista de registros (A, CNAME, MX, etc)

### Passo 1.3: Adicionar Registros para Website

**Se você quer hospedar em um servidor próprio:**

1. Clique em **"Adicionar Registro"**

1. Escolha tipo: **A**

1. Nome: deixe em branco (ou coloque @)

1. Valor: seu IP do servidor (ex: 192.168.1.1)

1. TTL: 3600

1. Clique em **"Salvar"**

**Resultado:** Seu domínio aponta para seu servidor

---

## 📋 OPÇÃO 2: USAR VERCEL (RECOMENDADO - GRÁTIS)

Vercel é mais fácil e grátis. Siga estes passos:

### Passo 2.1: Criar Conta Vercel
    1. Vá para [**https://vercel.com**](https://vercel.com)

1. Clique em **"Sign Up"** (canto superior direito )

1. Escolha **"Continue with GitHub"** (mais fácil)

1. Autorize Vercel

1. Pronto! Conta criada

### Passo 2.2: Criar Projeto no Vercel

**Opção A: Usar Template Pronto (Mais Rápido)**

1. No dashboard Vercel, clique em **"New Project"**

1. Clique em **"Clone Template"**

1. Procure por **"Next.js"** ou **"React"**

1. Clique em **"Deploy"**

1. Vercel faz o deploy automaticamente

1. Você recebe URL temporária (ex: meu-projeto.vercel.app)

**Opção B: Criar do Zero (Mais Customizado)**

1. Crie pasta no seu computador: `mkdir origoerp-website && cd origoerp-website`

1. Crie arquivo `index.html`:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OrigoERP - Consultoria para MEI, ME e EPP</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .container {
      max-width: 1000px;
      background: white;
      border-radius: 15px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      overflow: hidden;
    }
    header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 60px 40px;
      text-align: center;
    }
    header h1 {
      font-size: 48px;
      margin-bottom: 10px;
    }
    header p {
      font-size: 18px;
      opacity: 0.9;
    }
    .content {
      padding: 60px 40px;
    }
    .content h2 {
      color: #333;
      margin: 30px 0 15px 0;
      font-size: 24px;
    }
    .content p {
      color: #666;
      line-height: 1.6;
      margin-bottom: 15px;
    }
    .features {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin: 30px 0;
    }
    .feature {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 10px;
      border-left: 4px solid #667eea;
    }
    .feature h3 {
      color: #333;
      margin-bottom: 10px;
    }
    .feature p {
      color: #666;
      font-size: 14px;
    }
    .cta-button {
      display: inline-block;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 15px 40px;
      border-radius: 50px;
      text-decoration: none;
      font-weight: bold;
      margin: 20px 10px 20px 0;
      transition: transform 0.3s, box-shadow 0.3s;
    }
    .cta-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 10px 20px rgba(102, 126, 234, 0.4);
    }
    .links {
      background: #f8f9fa;
      padding: 40px;
      text-align: center;
      border-top: 1px solid #e0e0e0;
    }
    .links a {
      color: #667eea;
      text-decoration: none;
      margin: 0 20px;
      font-weight: 500;
    }
    .links a:hover {
      text-decoration: underline;
    }
    footer {
      background: #333;
      color: white;
      text-align: center;
      padding: 20px;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>🎯 OrigoERP</h1>
      <p>Consultoria Inteligente para MEI, ME e EPP</p>
    </header>

    <div class="content">
      <h2>Gerencie seu Negócio com Dados e Inteligência</h2>
      <p>OrigoERP é a plataforma completa de consultoria e gestão para microempreendedores, pequenas e médias empresas. Com dashboards inteligentes, análises em tempo real e insights personalizados, você toma melhores decisões para seu negócio.</p>

      <h2>✨ Principais Funcionalidades</h2>
      <div class="features">
        <div class="feature">
          <h3>📊 Dashboard Inteligente</h3>
          <p>KPIs em tempo real, análise de vendas, previsões de faturamento e modo consultor com insights.</p>
        </div>
        <div class="feature">
          <h3>🛍️ Gestão de Produtos</h3>
          <p>Cadastro ilimitado, filtros avançados, controle de estoque e análise de performance.</p>
        </div>
        <div class="feature">
          <h3>💰 Controle Financeiro</h3>
          <p>Fluxo de caixa, relatórios de vendas, análise de lucro e projeções financeiras.</p>
        </div>
        <div class="feature">
          <h3>👥 Gestão de Clientes</h3>
          <p>Base de dados centralizada, histórico de compras, segmentação e comunicação.</p>
        </div>
        <div class="feature">
          <h3>🔒 Segurança</h3>
          <p>Criptografia de dados, backup automático, conformidade LGPD e suporte dedicado.</p>
        </div>
        <div class="feature">
          <h3>📱 Multiplataforma</h3>
          <p>Funciona em iOS, Android e Web. Acesse de qualquer lugar, a qualquer hora.</p>
        </div>
      </div>

      <h2>💳 Planos</h2>
      <p><strong>Starter (Grátis):</strong> Dashboard básico, 100 produtos, suporte por email</p>
      <p><strong>Pro (R$ 79/mês):</strong> Dashboard completo, produtos ilimitados, modo consultor, backup automático, notificações push</p>
      <p><strong>Enterprise (R$ 199/mês):</strong> Tudo do Pro + suporte 24/7, API customizada, integração NF-e</p>

      <h2>🚀 Comece Agora</h2>
      <p>Baixe OrigoERP e transforme seu negócio com dados e inteligência.</p>
      <a href="https://apps.apple.com/br/app/origoerp" class="cta-button">App Store</a>
      <a href="https://play.google.com/store/apps/details?id=space.manus.origo.erp" class="cta-button">Google Play</a>
    </div>

    <div class="links">
      <a href="/termos.html">Termos de Serviço</a>
      <a href="/privacidade.html">Política de Privacidade</a>
      <a href="mailto:contato@origoerp.com.br">Contato</a>
    </div>

    <footer>
      <p>&copy; 2026 OrigoERP. Todos os direitos reservados.</p>
    </footer>
  </div>
</body>
</html>
```

1. Crie arquivo `termos.html`:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Termos de Serviço - OrigoERP</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 40px 20px; line-height: 1.6; color: #333; }
    h1 { color: #667eea; }
    h2 { color: #764ba2; margin-top: 30px; }
    a { color: #667eea; }
  </style>
</head>
<body>
  <h1>Termos de Serviço - OrigoERP</h1>
  
  <h2>1. Aceitação dos Termos</h2>
  <p>Ao usar OrigoERP, você concorda com estes termos. Se não concordar, não use o serviço.</p>

  <h2>2. Descrição do Serviço</h2>
  <p>OrigoERP é uma plataforma de consultoria e gestão empresarial para MEI, ME e EPP. Fornecemos dashboards, análises, controle financeiro e gestão de dados.</p>

  <h2>3. Conta do Usuário</h2>
  <p>Você é responsável por manter a confidencialidade de sua senha. Você concorda em notificar-nos imediatamente de qualquer uso não autorizado de sua conta.</p>

  <h2>4. Uso Aceitável</h2>
  <p>Você concorda em não usar OrigoERP para:</p>
  <ul>
    <li>Atividades ilegais ou fraudulentas</li>
    <li>Violar direitos de terceiros</li>
    <li>Transmitir malware ou código malicioso</li>
    <li>Interferir com o funcionamento do serviço</li>
  </ul>

  <h2>5. Propriedade Intelectual</h2>
  <p>Todo conteúdo, código e design de OrigoERP são propriedade intelectual nossa. Você não pode copiar, modificar ou distribuir sem permissão.</p>

  <h2>6. Limitação de Responsabilidade</h2>
  <p>OrigoERP é fornecido "como está". Não garantimos que o serviço será ininterrupto ou livre de erros. Não somos responsáveis por perdas de dados ou danos indiretos.</p>

  <h2>7. Cancelamento</h2>
  <p>Você pode cancelar sua assinatura a qualquer momento. Não há reembolsos por períodos já pagos.</p>

  <h2>8. Alterações nos Termos</h2>
  <p>Podemos alterar estes termos a qualquer momento. Notificaremos você por email.</p>

  <h2>9. Contato</h2>
  <p>Para dúvidas sobre estes termos, entre em contato: <a href="mailto:contato@origoerp.com.br">contato@origoerp.com.br</a></p>

  <p><strong>Última atualização:</strong> 9 de maio de 2026</p>

  <p><a href="/">Voltar para home</a></p>
</body>
</html>
```

1. Crie arquivo `privacidade.html`:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Política de Privacidade - OrigoERP</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 0 auto; padding: 40px 20px; line-height: 1.6; color: #333; }
    h1 { color: #667eea; }
    h2 { color: #764ba2; margin-top: 30px; }
    a { color: #667eea; }
  </style>
</head>
<body>
  <h1>Política de Privacidade - OrigoERP</h1>
  
  <h2>1. Introdução</h2>
  <p>A privacidade é importante para nós. Esta política explica como coletamos, usamos e protegemos seus dados pessoais.</p>

  <h2>2. Dados que Coletamos</h2>
  <p>Coletamos os seguintes dados:</p>
  <ul>
    <li>Nome, email, telefone</li>
    <li>Dados de sua empresa (CNPJ, razão social )</li>
    <li>Dados de produtos, vendas e clientes</li>
    <li>Informações de uso do app (logs, analytics)</li>
  </ul>

  <h2>3. Como Usamos Seus Dados</h2>
  <p>Usamos seus dados para:</p>
  <ul>
    <li>Fornecer o serviço OrigoERP</li>
    <li>Melhorar o app com analytics</li>
    <li>Enviar notificações e atualizações</li>
    <li>Cumprir obrigações legais</li>
  </ul>

  <h2>4. Proteção de Dados</h2>
  <p>Seus dados são criptografados e armazenados em servidores seguros. Fazemos backup automático. Apenas funcionários autorizados têm acesso.</p>

  <h2>5. Compartilhamento de Dados</h2>
  <p>Não compartilhamos seus dados com terceiros, exceto:</p>
  <ul>
    <li>Processadores de pagamento (Stripe)</li>
    <li>Provedores de hospedagem (Supabase)</li>
    <li>Quando exigido por lei</li>
  </ul>

  <h2>6. Seus Direitos (LGPD/GDPR)</h2>
  <p>Você tem direito a:</p>
  <ul>
    <li>Acessar seus dados</li>
    <li>Corrigir dados incorretos</li>
    <li>Solicitar exclusão (direito ao esquecimento)</li>
    <li>Exportar seus dados</li>
    <li>Revogar consentimento</li>
  </ul>

  <h2>7. Retenção de Dados</h2>
  <p>Mantemos seus dados enquanto sua conta estiver ativa. Após exclusão, deletamos tudo em 30 dias.</p>

  <h2>8. Cookies</h2>
  <p>Usamos cookies para melhorar sua experiência. Você pode desabilitar cookies no seu navegador.</p>

  <h2>9. Alterações na Política</h2>
  <p>Podemos alterar esta política. Notificaremos você por email.</p>

  <h2>10. Contato</h2>
  <p>Para dúvidas sobre privacidade, entre em contato: <a href="mailto:contato@origoerp.com.br">contato@origoerp.com.br</a></p>

  <p><strong>Última atualização:</strong> 9 de maio de 2026</p>

  <p><a href="/">Voltar para home</a></p>
</body>
</html>
```

1. Crie arquivo `vercel.json`:

```json
{
  "buildCommand": "echo 'Static site'",
  "outputDirectory": "."
}
```

1. Faça push para GitHub:

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/seu-usuario/origoerp-website.git
git push -u origin main
```

### Passo 2.3: Conectar Domínio ao Vercel

1. No dashboard Vercel, vá para **Settings** → **Domains**

1. Clique em **"Add Domain"**

1. Digite: **origoerp.com.br**

1. Clique em **"Add"**

1. Vercel fornecerá nameservers (ex: ns1.vercel-dns.com, ns2.vercel-dns.com )

### Passo 2.4: Atualizar Nameservers no Registro.br

1. Vá para [**https://registro.br**](https://registro.br)

1. Clique em **"Meus Domínios"**

1. Localize **origoerp.com.br**

1. Clique em **"Gerenciar"**

1. Procure por **"Nameservers"** ou **"Servidores de Nomes"**

1. Clique em **"Editar"**

1. Substitua pelos nameservers do Vercel:
  - **NS1:** ns1.vercel-dns.com
  - **NS2:** ns2.vercel-dns.com

1. Clique em **"Salvar"**

### Passo 2.5: Aguardar Propagação

1. DNS leva 24-48 horas para propagar

1. Você pode verificar em: [https://dnschecker.org](https://dnschecker.org)

1. Digite: origoerp.com.br

1. Quando aparecer o IP do Vercel, está pronto!

**Resultado:** Seu website está em [https://origoerp.com.br](https://origoerp.com.br) com Termos e Privacidade

---

## 📋 PASSO 3: CONFIGURAR WEBHOOK STRIPE

Agora que você tem domínio, configure o webhook:

### Passo 3.1: Acessar Dashboard Stripe

1. Vá para [**https://dashboard.stripe.com**](https://dashboard.stripe.com)

1. Clique em **Developers** → **Webhooks**

1. Clique em **"Add an endpoint"**

### Passo 3.2: Configurar Endpoint

1. **Endpoint URL:** `https://origoerp.com.br/api/webhooks/stripe`

1. **Events to send:**
  - checkout.session.completed
  - customer.subscription.created
  - customer.subscription.updated
  - customer.subscription.deleted
  - invoice.payment_succeeded
  - invoice.payment_failed

1. Clique em **"Add endpoint"**

1. Copie o **Signing Secret** (começa com whsec_ )

### Passo 3.3: Adicionar Secret ao App

Me envie o Signing Secret que vou adicionar ao app via `webdev_request_secrets`.

**Resultado:** Webhook configurado e testado

---

## ✅ CHECKLIST

- [ ] Registrou domínio origoerp.com.br

- [ ] Criou conta Vercel

- [ ] Fez deploy do website

- [ ] Atualizou nameservers no Registro.br

- [ ] Aguardou propagação DNS (24-48h)

- [ ] Testou [https://origoerp.com.br](https://origoerp.com.br)

- [ ] Testou [https://origoerp.com.br/termos.html](https://origoerp.com.br/termos.html)

- [ ] Testou [https://origoerp.com.br/privacidade.html](https://origoerp.com.br/privacidade.html)

- [ ] Configurou webhook Stripe

- [ ] Compartilhou Signing Secret comigo

---

**Quando terminar, me avisa que vamos para os próximos passos! 🚀**

