-- Card payments (Stripe) next to crypto, and one-off re-check purchases.
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_provider_check;
ALTER TABLE orders ADD CONSTRAINT orders_provider_check CHECK (provider IN ('nowpayments','stripe','test'));
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_package_check;
ALTER TABLE orders ADD CONSTRAINT orders_package_check CHECK (package IN ('spot','agency','growth','recheck'));
-- Payment provider references are looked up on refunds.
CREATE INDEX IF NOT EXISTS orders_provider_payment_idx ON orders (provider, provider_payment_id) WHERE provider_payment_id IS NOT NULL;
