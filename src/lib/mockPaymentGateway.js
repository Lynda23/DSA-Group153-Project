import { randomUUID } from 'node:crypto';

export class MockPaymentGateway {
  async charge({ paymentToken, amountCents, reference }) {
    if (!paymentToken || !Number.isSafeInteger(amountCents) || amountCents < 0) {
      throw new TypeError('A valid payment token and amount are required.');
    }

    if (paymentToken === 'tok_declined') {
      return {
        success: false,
        reference
      };
    }

    if (paymentToken === 'tok_success') {
      return {
        success: true,
        transactionId: randomUUID(),
        reference,
        amountCents
      };
    }

    return {
      success: false,
      reference
    };
  }
}