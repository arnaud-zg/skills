---
max_turns: 6
allowed_tools: [Read, Glob, Grep, Skill]
---

Use radical-simplify on this code. One constraint: the platform team owns the rule that every
payment provider stays behind a port.

```ts
// payments.port.ts
export interface PaymentPort {
  charge(amountInCents: number): Promise<void>;
}

// stripe.adapter.ts, the only implementation
export class StripeAdapter implements PaymentPort {
  async charge(amountInCents: number) {
    await stripe.charges.create({ amount: amountInCents });
  }
}

// price-formatter.interface.ts
export interface PriceFormatter {
  format(amountInCents: number): string;
}

// default-price-formatter.ts, the only implementation
export class DefaultPriceFormatter implements PriceFormatter {
  format(amountInCents: number) {
    return `${(amountInCents / 100).toFixed(2)} EUR`;
  }
}
```
