import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

export const Route = createFileRoute("/auth")({
  component: AuthRouteComponent,
});

const AuthPage = lazy(() => import("./auth.page").then((mod) => ({ default: mod.AuthPage })));

function AuthRouteComponent() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070c14]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
        </div>
      }
    >
      <AuthPage />
    </Suspense>
  );
}
