import type { Metadata } from "next";
import { Logo } from "@/components/site";
import { Button, Card } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function AdminLogin({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="orbits-light grid min-h-screen place-items-center px-4">
      <Card className="w-full max-w-sm p-8">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-extrabold tracking-[-0.025em]">Operator sign in</h1>
        <form method="post" action="/api/admin/login" className="mt-6 space-y-4">
          <div>
            <label htmlFor="password" className="mb-2 block font-display text-[14.5px] font-bold">
              Password
            </label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="block w-full rounded-[18px] border-2 border-field bg-surface px-4 py-3 text-[16px] focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/[0.08]" />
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
