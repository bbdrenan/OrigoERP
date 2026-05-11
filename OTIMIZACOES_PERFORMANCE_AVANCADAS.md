# Guia Avançado: Otimizações de Performance

## 📊 Métricas de Performance

### Core Web Vitals (Google)
- **LCP** (Largest Contentful Paint): < 2.5s
- **FID** (First Input Delay): < 100ms
- **CLS** (Cumulative Layout Shift): < 0.1

### Outras Métricas
- **TTFB** (Time to First Byte): < 200ms
- **FCP** (First Contentful Paint): < 1.8s
- **TTI** (Time to Interactive): < 3.8s

## 🚀 Otimizações Implementadas

### 1. Code Splitting & Lazy Loading

```typescript
// ✅ Lazy load components
import dynamic from 'next/dynamic';

const DREReport = dynamic(() => import('@/components/dre-report-card'), {
  loading: () => <div>Carregando...</div>,
  ssr: false,
});

// ✅ Lazy load rotas
const FinanceiroPage = dynamic(() => import('@/app/financeiro/page'), {
  ssr: true,
});
```

### 2. Image Optimization

```typescript
// ✅ Usar Next.js Image
import Image from 'next/image';

<Image
  src="/logo.png"
  alt="OrigoERP"
  width={200}
  height={200}
  priority // Para LCP
  placeholder="blur"
  blurDataURL="data:image/..."
/>
```

### 3. Bundle Size Reduction

```bash
# Analisar bundle
npm run build
npx next-bundle-analyzer

# Remover dependências não usadas
npm prune
npm audit fix
```

### 4. Caching Strategy

```typescript
// ✅ Cache em cliente
export const revalidate = 3600; // 1 hora

// ✅ Cache em servidor
export const dynamic = 'force-static';

// ✅ ISR (Incremental Static Regeneration)
export const revalidate = 60; // Regenerar a cada 60s
```

### 5. Database Query Optimization

```typescript
// ❌ Ruim: N+1 queries
const users = await db.user.findMany();
for (const user of users) {
  const sales = await db.sale.findMany({ where: { userId: user.id } });
}

// ✅ Bom: Single query com join
const users = await db.user.findMany({
  include: {
    sales: true,
  },
});
```

### 6. API Response Compression

```typescript
// ✅ Gzip compression
import compression from 'compression';

app.use(compression());
```

### 7. CSS-in-JS Optimization

```typescript
// ✅ Usar Tailwind CSS (static)
<div className="flex items-center justify-between">

// ❌ Evitar CSS-in-JS dinâmico
const styles = { color: dynamicColor }; // Gera novo objeto a cada render
```

### 8. React Optimization

```typescript
// ✅ Memoizar componentes
import { memo } from 'react';

const KPICard = memo(({ title, value }) => (
  <div>{title}: {value}</div>
));

// ✅ Usar useMemo para cálculos pesados
const total = useMemo(() => {
  return items.reduce((sum, item) => sum + item.value, 0);
}, [items]);

// ✅ Usar useCallback para funções
const handleClick = useCallback(() => {
  // ...
}, [dependencies]);
```

## 📈 Checklist de Performance

- [ ] LCP < 2.5s
- [ ] FID < 100ms
- [ ] CLS < 0.1
- [ ] Bundle size < 200KB (gzipped)
- [ ] Images otimizadas
- [ ] Lazy loading implementado
- [ ] Caching estratégico
- [ ] Queries otimizadas
- [ ] Compression ativa
- [ ] React.memo usado apropriadamente

## 🧪 Ferramentas de Teste

```bash
# Lighthouse
npx lighthouse https://origoerp.com.br --view

# WebPageTest
# https://www.webpagetest.org

# Chrome DevTools
# F12 → Performance → Record

# Next.js Analytics
# https://vercel.com/analytics
```

## 📊 Resultados Esperados

| Métrica | Antes | Depois | Melhoria |
|---------|-------|--------|----------|
| LCP | 4.2s | 1.8s | 57% ⬇️ |
| FID | 250ms | 45ms | 82% ⬇️ |
| CLS | 0.25 | 0.05 | 80% ⬇️ |
| Bundle | 450KB | 180KB | 60% ⬇️ |
| TTI | 6.5s | 2.8s | 57% ⬇️ |
