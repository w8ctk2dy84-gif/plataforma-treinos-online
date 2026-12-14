// Integração com Stripe
// Este arquivo gerencia pagamentos e assinaturas

const STRIPE_PUBLIC_KEY = 'pk_test_51UlnIXGdahPx613soz36mkIOliMb9nrA3Qz7yTLK1WKBtcikFG7Z7UNPkoh215D97dVpQFUBixPHvcIOFzzAl8id00RKs7K6qw';

// Inicializar Stripe
const stripe = Stripe(STRIPE_PUBLIC_KEY);

// Planos disponíveis
const PLANS = {
    free: {
        name: 'Gratuito',
        price: 0,
        currency: 'BRL',
        priceId: null,
        billingPeriod: 'free'
    },
    basic: {
        name: 'Básico',
        price: 2990, // R$ 29,90 em centavos
        currency: 'BRL',
        priceId: 'price_1UlnIXGdahPx613s', // Será criado no Stripe
        billingPeriod: 'month'
    },
    pro: {
        name: 'Pro',
        price: 5990, // R$ 59,90 em centavos
        currency: 'BRL',
        priceId: 'price_1UlnIXGdahPx613t',
        billingPeriod: 'month'
    },
    premium: {
        name: 'Premium',
        price: 9990, // R$ 99,90 em centavos
        currency: 'BRL',
        priceId: 'price_1UlnIXGdahPx613u',
        billingPeriod: 'month'
    }
};

// Função para criar sessão de checkout
async function createCheckoutSession(planKey, userEmail) {
    try {
        const plan = PLANS[planKey];

        if (!plan || !plan.priceId) {
            console.error('Plano inválido:', planKey);
            return null;
        }

        // Chamar API do servidor para criar a sessão
        const response = await fetch('/api/checkout-session', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                priceId: plan.priceId,
                email: userEmail,
                planName: plan.name
            })
        });

        if (!response.ok) {
            throw new Error('Erro ao criar sessão de checkout');
        }

        const session = await response.json();

        // Redirecionar para Stripe Checkout
        const result = await stripe.redirectToCheckout({
            sessionId: session.id
        });

        if (result.error) {
            console.error('Erro ao redirecionar para checkout:', result.error);
        }

        return result;
    } catch (error) {
        console.error('Erro em createCheckoutSession:', error);
        return null;
    }
}

// Função para processar pagamento (alternativa simples sem servidor)
async function processPayment(planKey, userEmail, userToken) {
    try {
        const plan = PLANS[planKey];

        if (plan.price === 0) {
            // Plano gratuito - sem pagamento
            await supabase.insertData('payments', {
                user_id: userToken,
                amount: 0,
                plan: planKey,
                status: 'completed',
                paid_at: new Date().toISOString()
            });
            return { success: true, message: 'Plano gratuito ativado!' };
        }

        // Para planos pagos, use Stripe Checkout
        return await createCheckoutSession(planKey, userEmail);
    } catch (error) {
        console.error('Erro ao processar pagamento:', error);
        return { success: false, error: error.message };
    }
}

// Função para buscar status do pagamento
async function getPaymentStatus(userId) {
    try {
        const payments = await supabase.fetchData('payments', { user_id: userId });

        if (!payments || payments.length === 0) {
            return null;
        }

        // Retornar o pagamento mais recente
        return payments[0];
    } catch (error) {
        console.error('Erro ao buscar status de pagamento:', error);
        return null;
    }
}

// Função para cancelar assinatura
async function cancelSubscription(userId) {
    try {
        // Atualizar status de pagamento
        const payment = await getPaymentStatus(userId);

        if (payment) {
            await supabase.updateData('payments', payment.id, {
                status: 'cancelled',
                expires_at: new Date().toISOString()
            });

            // Atualizar plano do usuário
            await supabase.updateData('users', userId, {
                plan: 'free',
                is_paid: false
            });

            return { success: true, message: 'Assinatura cancelada' };
        }

        return { success: false, message: 'Pagamento não encontrado' };
    } catch (error) {
        console.error('Erro ao cancelar assinatura:', error);
        return { success: false, error: error.message };
    }
}

// Função para lidar com webhook do Stripe (servidor)
async function handleStripeWebhook(event) {
    try {
        switch (event.type) {
            case 'checkout.session.completed':
                // Pagamento bem-sucedido
                const session = event.data.object;
                await supabase.insertData('payments', {
                    stripe_payment_id: session.payment_intent,
                    amount: session.amount_total / 100, // Converter de centavos
                    currency: session.currency,
                    plan: session.metadata.plan,
                    status: 'completed',
                    paid_at: new Date().toISOString(),
                    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 dias
                });
                break;

            case 'invoice.payment_failed':
                // Pagamento falhou
                const invoice = event.data.object;
                await supabase.insertData('payments', {
                    stripe_payment_id: invoice.payment_intent,
                    amount: invoice.amount_due / 100,
                    currency: invoice.currency,
                    status: 'failed',
                    created_at: new Date().toISOString()
                });
                break;

            case 'customer.subscription.deleted':
                // Assinatura cancelada
                console.log('Assinatura cancelada:', event.data.object);
                break;

            default:
                console.log('Evento não tratado:', event.type);
        }

        return { received: true };
    } catch (error) {
        console.error('Erro ao processar webhook:', error);
        return { error: error.message };
    }
}

// Exportar funções
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        stripe,
        PLANS,
        createCheckoutSession,
        processPayment,
        getPaymentStatus,
        cancelSubscription,
        handleStripeWebhook
    };
}
