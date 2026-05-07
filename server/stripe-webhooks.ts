import { Request, Response } from 'express';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Servico de Webhooks do Stripe
 * 
 * Responsavel por:
 * - Processar eventos do Stripe
 * - Confirmar pagamentos
 * - Ativar assinaturas
 * - Cancelar assinaturas
 * - Atualizar status de pagamento
 * 
 * NOTA: Este arquivo sera implementado quando Stripe for instalado no backend
 */

const stripe = null; // Sera inicializado quando Stripe estiver disponivel

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

/**
 * Processar webhook do Stripe
 */
export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;

  let event: any;

  try {
    if (!stripe) {
      return res.status(500).json({ error: 'Stripe nao configurado' });
    }
    event = (stripe as any).webhooks.constructEvent(
      req.body,
      sig,
      webhookSecret
    );
  } catch (err) {
    console.error(`Webhook signature verification failed:`, err);
    return res.sendStatus(400);
  }

  console.log(`Webhook recebido: ${event.type}`);

  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutSessionCompleted(event.data.object as any);
      break;

    case 'customer.subscription.created':
      await handleSubscriptionCreated(event.data.object as any);
      break;

    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object as any);
      break;

    case 'customer.subscription.deleted':
      await handleSubscriptionDeleted(event.data.object as any);
      break;

    case 'invoice.payment_succeeded':
      await handleInvoicePaymentSucceeded(event.data.object as any);
      break;

    case 'invoice.payment_failed':
      await handleInvoicePaymentFailed(event.data.object as any);
      break;

    default:
      console.log(`Evento nao tratado: ${event.type}`);
  }

  res.sendStatus(200);
}

/**
 * Sessao de checkout completada
 */
async function handleCheckoutSessionCompleted(session: any) {
  try {
    const userId = session.metadata?.userId;
    const planId = session.metadata?.plan;

    if (!userId || !planId) {
      console.error('userId ou planId nao encontrado no metadata');
      return;
    }

    console.log(`Checkout completado para usuario ${userId}, plano ${planId}`);

    // Aqui você pode atualizar o banco de dados com a assinatura ativada
    // await updateUserSubscription(userId, planId, 'active');

    // Enviar email de confirmacao (opcional)
    // await sendConfirmationEmail(userId);
  } catch (error) {
    console.error('Erro ao processar checkout:', error);
  }
}

/**
 * Assinatura criada
 */
async function handleSubscriptionCreated(subscription: any) {
  try {
    const userId = subscription.metadata?.userId;
    const planId = subscription.metadata?.plan;

    console.log(`Assinatura criada para usuario ${userId}`);

    // Atualizar banco de dados
    // await createSubscriptionRecord(userId, planId, subscription.id, 'active');
  } catch (error) {
    console.error('Erro ao processar criacao de assinatura:', error);
  }
}

/**
 * Assinatura atualizada
 */
async function handleSubscriptionUpdated(subscription: any) {
  try {
    const userId = subscription.metadata?.userId;
    const status = subscription.status;

    console.log(`Assinatura atualizada para usuario ${userId}, status: ${status}`);

    // Atualizar banco de dados
    // await updateSubscriptionStatus(userId, status);
  } catch (error) {
    console.error('Erro ao processar atualizacao de assinatura:', error);
  }
}

/**
 * Assinatura deletada/cancelada
 */
async function handleSubscriptionDeleted(subscription: any) {
  try {
    const userId = subscription.metadata?.userId;

    console.log(`Assinatura cancelada para usuario ${userId}`);

    // Atualizar banco de dados
    // await cancelUserSubscription(userId);

    // Enviar email de confirmacao de cancelamento (opcional)
    // await sendCancellationEmail(userId);
  } catch (error) {
    console.error('Erro ao processar cancelamento de assinatura:', error);
  }
}

/**
 * Pagamento de fatura bem-sucedido
 */
async function handleInvoicePaymentSucceeded(invoice: any) {
  try {
    const subscriptionId = invoice.subscription || '';

    console.log(`Pagamento de fatura bem-sucedido para assinatura ${subscriptionId}`);

    // Atualizar banco de dados
    // await recordPayment(subscriptionId, invoice.amount_paid);

    // Enviar recibo por email (opcional)
    // await sendReceiptEmail(subscriptionId, invoice);
  } catch (error) {
    console.error('Erro ao processar pagamento de fatura:', error);
  }
}

/**
 * Pagamento de fatura falhou
 */
async function handleInvoicePaymentFailed(invoice: any) {
  try {
    const subscriptionId = invoice.subscription || '';

    console.log(`Pagamento de fatura falhou para assinatura ${subscriptionId}`);

    // Atualizar banco de dados
    // await recordFailedPayment(subscriptionId, invoice);

    // Enviar email de alerta (opcional)
    // await sendPaymentFailureEmail(subscriptionId);
  } catch (error) {
    console.error('Erro ao processar falha de pagamento:', error);
  }
}

/**
 * Configurar webhook no Stripe
 * 
 * Execute uma vez para configurar o webhook:
 * 
 * const endpoint = await stripe.webhookEndpoints.create({
 *   url: 'https://seu-dominio.com/api/webhooks/stripe',
 *   enabled_events: [
 *     'checkout.session.completed',
 *     'customer.subscription.created',
 *     'customer.subscription.updated',
 *     'customer.subscription.deleted',
 *     'invoice.payment_succeeded',
 *     'invoice.payment_failed',
 *   ],
 * });
 */
