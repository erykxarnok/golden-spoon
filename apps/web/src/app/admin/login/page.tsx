import type { Metadata } from "next";
import { Logo } from "@/components/site";
import { Button, Card } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <Card className="w-full max-w-sm p-8">
        <Logo />
        <h1 className="mt-6 text-lg font-semibold">Operator sign in</h1>
        <form method="post" action="/api/admin/login" className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="mb-2 block text-sm">
              Password
            </label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="block w-full rounded-[10px] border border-line-strong bg-surface-2 px-3.5 py-3 text-[15px] focus:border-brand/60 focus:outline-none focus:ring-2 focus:ring-brand/40" />
          </div>
          {error && (
            <p className="text-sm text-danger" role="alert">
              Incorrect password.
            </p>
          )}
          <Button type="submit" className="w-full">
            Sign in
          </Button>
        </form>
      </Card>
    </main>
  );
}
