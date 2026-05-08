# 🔐 Guia de Teste de Autenticação Origo

## Status Atual

✅ **Implementação Completa:**
- Tela de Login com validação
- Tela de Registro com confirmação de senha
- Hook `useSupabaseAuth` para gerenciar estado
- Adapter `supabaseAuthAdapter` para integração com Supabase
- 398 testes passando
- Credenciais Supabase configuradas em `.env.local`

---

## 🧪 Como Testar

### 1. **Testar Registro de Novo Usuário**

1. Abra a pré-visualização do app
2. Clique em "Criar conta"
3. Preencha os campos:
   - **Email**: seu-email@example.com
   - **Senha**: senha123456
   - **Confirmar Senha**: senha123456
4. Clique em "Criar Conta"
5. **Resultado Esperado**: Redirecionado para tela de login após 2 segundos

### 2. **Testar Login com Credenciais Válidas**

1. Na tela de login, preencha:
   - **Email**: seu-email@example.com (do registro anterior)
   - **Senha**: senha123456
2. Clique em "Entrar"
3. **Resultado Esperado**: Redirecionado para dashboard (tela inicial do app)

### 3. **Testar Validações de Erro**

#### Email Inválido
- Tente com: `email-invalido` (sem @)
- **Resultado Esperado**: Mensagem "Email inválido"

#### Senha Muito Curta
- Tente com: `12345` (menos de 6 caracteres)
- **Resultado Esperado**: Mensagem "Senha deve ter no mínimo 6 caracteres"

#### Campos Vazios
- Tente enviar sem preencher
- **Resultado Esperado**: Mensagem "Email e senha são obrigatórios"

#### Senhas Não Correspondem (Registro)
- Email: test@example.com
- Senha: senha123456
- Confirmar: senha654321
- **Resultado Esperado**: Mensagem "As senhas não correspondem"

### 4. **Testar Credenciais Incorretas**

1. Tente login com:
   - Email: usuario-inexistente@example.com
   - Senha: qualquer-senha
2. **Resultado Esperado**: Mensagem de erro do Supabase

---

## 🔄 Fluxo de Autenticação

```
┌─────────────────┐
│  App Iniciado   │
└────────┬────────┘
         │
    ┌────▼─────────────────┐
    │ useSupabaseAuth()    │
    │ Restaura Sessão      │
    └────┬────────────────┘
         │
    ┌────▼──────────────┐
    │ Autenticado?      │
    └────┬───────┬──────┘
         │ Sim   │ Não
         │       │
    ┌────▼──┐  ┌─▼──────────┐
    │ Tabs  │  │ Auth Stack │
    │ (App) │  │ (Login)    │
    └───────┘  └────────────┘
```

---

## 📱 Componentes Implementados

### `/app/auth/login.tsx`
- Tela de login com email/senha
- Validação de campos
- Integração com `useSupabaseAuth`
- Link para criar conta

### `/app/auth/register.tsx`
- Tela de registro com confirmação de senha
- Validação de campos
- Integração com `useSupabaseAuth`
- Redirecionamento automático para login

### `/hooks/use-supabase-auth.ts`
- Hook que gerencia autenticação com Supabase
- Métodos: `signUp`, `signIn`, `signOut`
- Estado: `session`, `loading`, `error`, `isAuthenticated`

### `/lib/supabase-auth-adapter.ts`
- Adapter que integra Supabase com AuthContext
- Métodos: `login`, `register`, `logout`, `restoreSession`, `refreshAccessToken`

---

## 🔗 Integração com Supabase

As credenciais estão configuradas em `.env.local`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xdjtklhqiubyosyihpcn.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Fluxo:**
1. Usuário preenche email/senha
2. `useSupabaseAuth` chama `signUp` ou `signIn`
3. Supabase valida credenciais
4. Se válido: Sessão criada, usuário redirecionado
5. Se inválido: Erro exibido

---

## ✅ Checklist de Testes

- [ ] Registro com novo email funciona
- [ ] Login com credenciais válidas funciona
- [ ] Validação de email inválido funciona
- [ ] Validação de senha curta funciona
- [ ] Validação de campos vazios funciona
- [ ] Validação de senhas não correspondentes funciona
- [ ] Erro de credenciais incorretas funciona
- [ ] Redirecionamento para dashboard após login funciona
- [ ] Redirecionamento para login após registro funciona
- [ ] Sessão persiste após recarregar página

---

## 🐛 Troubleshooting

### "Supabase não está configurado"
- Verifique se `.env.local` tem `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_KEY`
- Reinicie o servidor: `pnpm dev`

### "Email já existe"
- Supabase retorna erro se email já foi registrado
- Use um email diferente ou delete o usuário no Supabase

### "Sessão não foi criada"
- Verifique se o Supabase está respondendo
- Confirme que as credenciais estão corretas

### Erro "window is not defined"
- Isso é esperado durante build, não afeta o app em produção
- Servidor está funcionando normalmente

---

## 📊 Testes Automatizados

Execute os testes com:

```bash
npm test
```

Resultado esperado:
- ✅ 398+ testes passando
- ✅ Teste de integração Supabase Auth passando

---

## 🚀 Próximos Passos

1. **Adicionar Autenticação Social** (Google, Apple)
2. **Implementar Recuperação de Senha**
3. **Adicionar 2FA (Two-Factor Authentication)**
4. **Sincronizar Perfil do Usuário** com Supabase
5. **Adicionar Logout** na tela de settings

---

## 📞 Suporte

Se encontrar problemas:
1. Verifique os logs do console
2. Confirme as credenciais do Supabase
3. Reinicie o servidor: `pnpm dev`
4. Limpe cache: `rm -rf .expo`
