import { Link, useLocation } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";

function AuthShell({ children }) {
  return (
    <main className="min-h-screen flex items-center justify-center py-24 px-4 noise" data-testid="auth-page">
      <div className="absolute inset-0 halftone opacity-40 pointer-events-none" />
      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-8">
        <Link to="/" data-testid="auth-home-link" className="flex flex-col items-center gap-2">
          <img src="/logo.svg" alt="VALKYRIE.ID" className="h-12 w-12" />
          <span className="font-display font-extrabold tracking-tight text-xl text-zinc-50">VALKYRIE.ID</span>
          <span className="font-jp text-[9px] tracking-[0.35em] text-[var(--brand)]">管理者ログイン</span>
        </Link>
        {children}
      </div>
    </main>
  );
}

export function SignInPage() {
  const { search } = useLocation();
  const redirect = new URLSearchParams(search).get("redirect") || "/";
  return (
    <AuthShell>
      <SignIn routing="hash" fallbackRedirectUrl={redirect} signUpUrl="/sign-up" />
    </AuthShell>
  );
}

export function SignUpPage() {
  const { search } = useLocation();
  const redirect = new URLSearchParams(search).get("redirect") || "/";
  return (
    <AuthShell>
      <SignUp routing="hash" fallbackRedirectUrl={redirect} signInUrl="/sign-in" />
    </AuthShell>
  );
}
