# 🏋️ Tropa do Cunha Fitness - Plataforma de Treinos Online

Plataforma automatizada de treinos personalizados com integração de pagamento e avaliação física.

## 🎯 Funcionalidades Principais

- **Autenticação**: Login/Registro de usuários
- **Avaliação**: Questionários simplificado (pré-compra) e completo (pós-compra)
- **Pagamento**: Integração com Stripe
- **Treino Personalizado**: Geração automática baseada nas respostas
- **Dashboard**: Acesso aos treinos via site (sem downloads)
- **Vídeos**: Integração com Google Drive

## 🛠️ Tecnologias

- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Backend**: Supabase (PostgreSQL + Auth)
- **Pagamento**: Stripe
- **Vídeos**: Google Drive API
- **Hosting**: Lovable + GitHub

## 📁 Estrutura

```
├── index.html              # Página principal
├── styles/
│   └── style.css          # Estilos
├── js/
│   ├── app.js             # Lógica principal
│   ├── auth.js            # Autenticação
│   ├── stripe.js          # Integração Stripe
│   ├── supabase.js        # Cliente Supabase
│   └── ai-trainer.js      # Gerador de treino
├── config/
│   └── config.example.js  # Variáveis de ambiente
└── README.md              # Este arquivo
```

## 🚀 Setup Rápido

1. Clone o repositório
2. Configure as variáveis de ambiente
3. Configure Supabase, Stripe e Google Drive
4. Faça push para GitHub
5. Sincronizar com Lovable

## 📝 Próximos Passos

1. Configurar banco de dados Supabase
2. Integrar Stripe
3. Criar algoritmo de treino personalizado
4. Integrar Google Drive para vídeos
5. Testar fluxo completo

---

**Desenvolvido por**: Claude + Tropa do Cunha Fitness
