import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const errorSearchSchema = z.object({
  error: z.string().optional(),
  error_description: z.string().optional(),
});

function OAuthErrorPage() {
  const search = Route.useSearch();
  const code = search.error ?? "unknown_error";
  const description =
    search.error_description?.replace(/\+/g, " ") ??
    "Terjadi kesalahan pada alur OAuth.";

  const redirectHttpsHint =
    code === "invalid_request" &&
    description.toLowerCase().includes("redirect uri must use https");

  return (
    <div className="flex min-h-screen items-center justify-center bg-page-bg p-6">
      <Card className="w-full max-w-lg">
        <CardHeader className="items-center text-center">
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-warning/15 text-warning">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">OAuth — Kesalahan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border bg-muted/40 p-3 text-left font-mono text-xs">
            <div className="text-muted-foreground">error</div>
            <div className="font-semibold text-foreground">{code}</div>
            <div className="mt-2 text-muted-foreground">error_description</div>
            <div className="text-foreground">{description}</div>
          </div>
          {redirectHttpsHint ? (
            <p className="text-sm text-muted-foreground">
              Client <strong>oidc-confidential</strong> (tipe web) tidak menerima{" "}
              <code>http://</code> kecuali host loopback dan server dev mengizinkannya.
              Untuk demo POS lokal lebih mudah pakai client <strong>oidc-public</strong> + PKCE,
              atau daftarkan redirect <code>http://127.0.0.1:3100/callback</code> pada client
              native.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button color="primary" asChild>
              <Link to="/dashboard">Kembali ke Dashboard</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/tenants">Portal Aplikasi</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export const Route = createFileRoute("/auth/error")({
  component: OAuthErrorPage,
  validateSearch: errorSearchSchema,
});