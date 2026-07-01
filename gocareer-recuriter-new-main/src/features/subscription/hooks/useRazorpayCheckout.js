import { useCallback, useState } from 'react';
import { createPaymentOrder, verifyPayment } from '../api/payment.api.js';

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Could not load payment gateway. Check your connection.'));
    document.body.appendChild(script);
  });
}

export function useRazorpayCheckout({ onSuccess, onError } = {}) {
  const [payingPlanId, setPayingPlanId] = useState(null);

  const startCheckout = useCallback(
    async (orderPayload) => {
      const planId = orderPayload?.moduleData?.planId;
      setPayingPlanId(planId || null);
      try {
        await loadRazorpayScript();
        const res = await createPaymentOrder({
          amount: orderPayload.amount,
          module: orderPayload.module,
          moduleData: orderPayload.moduleData,
        });
        const order = res.data?.data;
        if (!order?.orderId || !order?.key) {
          throw new Error(res.data?.message || 'Failed to create payment order.');
        }

        await new Promise((resolve, reject) => {
          const options = {
            key: order.key,
            amount: order.amount,
            currency: order.currency || 'INR',
            name: 'GoCareer',
            description: orderPayload.planName || order.planName || 'Subscription',
            order_id: order.orderId,
            prefill: {
              name: order.name || '',
              contact: order.phone || '',
            },
            theme: { color: '#7c3aed' },
            handler: async (response) => {
              try {
                await verifyPayment({
                  paymentId: response.razorpay_payment_id,
                  orderId: response.razorpay_order_id,
                  signature: response.razorpay_signature,
                });
                onSuccess?.(response);
                resolve(response);
              } catch (err) {
                const msg =
                  err.response?.data?.message || err.message || 'Payment verification failed.';
                onError?.(msg);
                reject(new Error(msg));
              }
            },
            modal: {
              ondismiss: () => reject(new Error('Payment cancelled.')),
            },
          };

          const rzp = new window.Razorpay(options);
          rzp.on('payment.failed', () => {
            reject(new Error('Payment failed. Please try again.'));
          });
          rzp.open();
        });
      } catch (err) {
        const msg = err.response?.data?.message || err.message || 'Could not start checkout.';
        onError?.(msg);
        throw err;
      } finally {
        setPayingPlanId(null);
      }
    },
    [onSuccess, onError],
  );

  return { startCheckout, payingPlanId };
}
