# Load Tests - OrigoERP

Testes de carga para validar performance da aplicação sob múltiplos usuários simultâneos.

## 🚀 Instalação

```bash
# Instalar k6
# macOS
brew install k6

# Linux
sudo apt-get install k6

# Windows
choco install k6
```

## 📊 Executar Testes

### Teste Básico (Local)

```bash
# Executar teste local
k6 run load-test.js

# Com mais verbosidade
k6 run -v load-test.js

# Com resultado em JSON
k6 run --out json=results.json load-test.js
```

### Teste em Produção

```bash
# Executar contra servidor de produção
k6 run --vus 100 --duration 5m load-test.js
```

### Teste com Relatório HTML

```bash
# Instalar plugin HTML
npm install -g k6-html-reporter

# Executar teste
k6 run --out json=results.json load-test.js

# Gerar relatório
k6-html-reporter -i results.json -o report.html
```

## 📈 Métricas Monitoradas

| Métrica | Descrição | Limite |
|---------|-----------|--------|
| `http_req_duration` | Tempo de resposta HTTP | p(95) < 500ms, p(99) < 1000ms |
| `http_req_failed` | Taxa de requisições falhadas | < 10% |
| `http_req_receiving` | Tempo para receber resposta | < 100ms |
| `http_req_sending` | Tempo para enviar requisição | < 50ms |
| `http_req_waiting` | Tempo de espera (TTFB) | < 400ms |
| `http_reqs` | Total de requisições | - |
| `iteration_duration` | Tempo total por iteração | < 10s |

## 🎯 Cenários de Teste

### 1. Ramp-up (Aumento Gradual)

```
10 usuários → 50 usuários → 100 usuários → 50 usuários → 10 usuários → 0
```

**Duração:** 23 minutos  
**Total de requisições:** ~10.000+  
**Objetivo:** Validar comportamento sob carga crescente

### 2. Spike Test (Pico de Carga)

```bash
k6 run -e SPIKE=true load-test.js
```

**Duração:** 5 minutos  
**Pico:** 500 usuários simultâneos  
**Objetivo:** Validar recuperação após pico de tráfego

### 3. Stress Test (Teste de Estresse)

```bash
k6 run -e STRESS=true load-test.js
```

**Duração:** 10 minutos  
**Usuários:** Aumenta até quebra  
**Objetivo:** Encontrar limite de capacidade

## 📋 Checklist de Performance

- [ ] Tempo médio de resposta < 200ms
- [ ] p(95) de resposta < 500ms
- [ ] p(99) de resposta < 1000ms
- [ ] Taxa de erro < 0.1%
- [ ] CPU < 80% durante teste
- [ ] Memória < 80% durante teste
- [ ] Sem timeout de conexão
- [ ] Sem memory leaks

## 🔍 Análise de Resultados

### Bom Performance

```
✓ http_req_duration: 95% < 500ms
✓ http_req_failed: 0%
✓ Iteration duration: < 10s
```

### Performance Aceitável

```
⚠ http_req_duration: 95% < 800ms
⚠ http_req_failed: < 1%
⚠ Iteration duration: < 15s
```

### Performance Ruim

```
✗ http_req_duration: 95% > 1000ms
✗ http_req_failed: > 5%
✗ Iteration duration: > 20s
```

## 🛠️ Troubleshooting

### Erro: "Connection refused"

```bash
# Verificar se servidor está rodando
curl http://localhost:3000/api/health

# Iniciar servidor
npm run dev:server
```

### Erro: "Too many open files"

```bash
# Aumentar limite de file descriptors
ulimit -n 10000

# Ou editar /etc/security/limits.conf
* soft nofile 10000
* hard nofile 10000
```

### Teste muito lento

```bash
# Reduzir número de usuários
k6 run --vus 10 --duration 1m load-test.js

# Ou aumentar timeout
k6 run --http-debug load-test.js
```

## 📊 Exportar Resultados

```bash
# JSON
k6 run --out json=results.json load-test.js

# CSV
k6 run --out csv=results.csv load-test.js

# InfluxDB
k6 run --out influxdb=http://localhost:8086/k6 load-test.js

# Datadog
k6 run --out datadog load-test.js
```

## 🎓 Recursos

- [k6 Documentation](https://k6.io/docs/)
- [k6 Best Practices](https://k6.io/docs/testing-guides/load-testing-best-practices/)
- [Performance Testing Guide](https://k6.io/docs/testing-guides/)
