import assert from 'node:assert/strict';

// Inert, non-provider values scoped to the loopback integration tests.
export const fixtureKey = 'rzp_test_local_fixture';
export const fixtureSecret = 'pizzacraft-local-fixture-not-a-provider-key';
export const paymentIdFor = (id) => 'pay_fixture_' + id.split('_').at(-1);

export default class RazorpayFixture {
  constructor({key_id, key_secret}) {
    assert.equal(key_id, fixtureKey);
    assert.equal(key_secret, fixtureSecret);
    const payments = new Map();
    this.orders = {
      async create({amount, currency}) {
        const id = 'order_fixture_' + (payments.size + 1);
        payments.set(paymentIdFor(id), {order_id: id, amount, currency, status: 'captured'});
        return {id, amount, currency};
      },
    };
    this.payments = {
      async fetch(id) {
        assert.ok(payments.has(id), 'Payment must belong to a fixture order');
        return payments.get(id);
      },
    };
  }
}
