import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: { environment: "node", include: ["tests/**/*.test.ts"], fileParallelism: false, env: { TOKEN_SECRET: "t".repeat(40), NOWPAYMENTS_IPN_SECRET: "ipn-secret", PAYMENT_PROVIDER: "test" } },
});
