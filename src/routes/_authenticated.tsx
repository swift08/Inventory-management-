import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedRouteComponent,
});

const AuthLayout = lazy(() =>
  import("./_authenticated.layout").then((mod) => ({ default: mod.AuthLayout })),
);

function AuthenticatedRouteComponent() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070c14]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300 border-t-transparent" />
        </div>
      }
    >
      <AuthLayout />
    </Suspense>
  );
}
