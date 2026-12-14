# 💳 Setup Stripe - Plataforma Tropa do Cunha Fitness

## Credenciais Já Configuradas ✅

⚠️ **Segurança:** A chave secreta não está no repositório (GitHub a bloqueou automaticamente).

**Chave Pública:**
```
pk_test_51UlnIXGdahPx613soz36mkIOliMb9nrA3Qz7yTLK1WKBtcikFG7Z7UNPkoh215D97dVpQFUBixPHvcIOFzzAl8id00RKs7K6qw
```

**Chave Secreta:** Configurada em `config.js` (não compartilhada publicamente)

---

## 📊 Planos Configurados

| Plano | Preço | Período | Status |
|-------|-------|---------|--------|
| **Gratuito** | R$ 0 | - | ✅ Configurado |
| **Básico** | R$ 29,90 | Mensal | ⏳ Precisa criar produto |
| **Pro** | R$ 59,90 | Mensal | ⏳ Precisa criar produto |
| **Premium** | R$ 99,90 | Mensal | ⏳ Precisa criar produto |

---

## 🔧 Próximos Passos no Stripe

### 1️⃣ Criar Produtos

Vá em **Products** → **+ Add Product**

**Produto 1 - Plano Básico:**
- Nome: "Plano Básico - Tropa do Cunha Fitness"
- Preço: R$ 29,90
- Período: Mensal (recurring)
- Copie o `Price ID` e atualize em `config.js`

**Produto 2 - Plano Pro:**
- Nome: "Plano Pro - Tropa do Cunha Fitness"
- Preço: R$ 59,90
- Período: Mensal (recurring)
- Copie o `Price ID` e atualize em `config.js`

**Produto 3 - Plano Premium:**
- Nome: "Plano Premium - Tropa do Cunha Fitness"
- Preço: R$ 99,90
- Período: Mensal (recurring)
- Copie o `Price ID` e atualize em `config.js`

### 2️⃣ Configurar Webhooks

**Para receber eventos de pagamento:**

1. Vá em **Developers** → **Webhooks**
2. Clique em **+ Add endpoint**
3. URL: `https://seu-dominio.com/webhooks/stripe` (configurar depois)
4. Eventos para escutar:
   - `checkout.session.completed`
   - `invoice.payment_failed`
   - `customer.subscription.deleted`

### 3️⃣ Atualizar config.js

Depois de criar os produtos, copie os Price IDs:

```javascript
const PLANS = {
    basic: {
        name: 'Básico',
        price: 2990,
        priceId: 'price_COPIE_AQUI', // ← Atualize
        billingPeriod: 'month'
    },
    pro: {
        name: 'Pro',
        price: 5990,
        priceId: 'price_COPIE_AQUI', // ← Atualize
        billingPeriod: 'month'
    },
    premium: {
        name: 'Premium',
        price: 9990,
        priceId: 'price_COPIE_AQUI', // ← Atualize
        billingPeriod: 'month'
    }
};
```

---

## 🧪 Testar Pagamentos

Use essas credenciais de teste do Stripe:

**Cartão bem-sucedido:**
- Número: `4242 4242 4242 4242`
- Expiração: `12/25`
- CVC: `123`

**Cartão com falha:**
- Número: `4000 0000 0000 0002`
- Expiração: `12/25`
- CVC: `123`

---

## 📚 Documentação Stripe

- [Stripe Docs](https://stripe.com/docs)
- [Stripe Checkout](https://stripe.com/docs/payments/checkout)
- [Stripe Testing](https://stripe.com/docs/testing)

---

**Status:** ✅ Stripe integrado e pronto para configuração de produtos!
