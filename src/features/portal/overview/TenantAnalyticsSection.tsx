import {
  Fingerprint,
  Info,
  KeySquare,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TenantOverviewData } from "@/api/tenant-service";
import { computeSecurityPercentages } from "@/features/portal/overview/overview-helpers";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const CHART_TOKEN_VARS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

export function TenantAnalyticsSection({
  overview,
}: {
  overview: TenantOverviewData;
}) {
  const trendData = overview.sessions.activityTrend ?? [];
  const hasTrendActivity = trendData.some(
    (point) => point.signIns > 0 || point.tokensIssued > 0,
  );
  const authDistribution = overview.users.authMethodDistribution ?? [];
  const securityPercents = computeSecurityPercentages(overview);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left: 14-day Activity Trend */}
      <Card className="lg:col-span-7">
        <CardHeader className="mb-0 flex flex-row items-center justify-between gap-2 pb-2">
          <div>
            <CardTitle className="text-base font-semibold">
              Tren Autentikasi & Penerbitan Token
            </CardTitle>
            <CardDescription>
              Perbandingan sign-in pengguna dan penerbitan token OAuth selama 14
              hari terakhir.
            </CardDescription>
          </div>
          <Badge variant="soft" color="tertiary" className="shrink-0">
            14 Hari Terakhir
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {!hasTrendActivity && (
            <Alert color="info" variant="soft">
              <Info className="h-4 w-4" aria-hidden />
              <AlertDescription className="text-xs">
                Belum ada aktivitas sign-in maupun penerbitan token dalam 14 hari
                terakhir. Grafik akan terisi otomatis saat aplikasi mulai
                mengautentikasi pengguna.
              </AlertDescription>
            </Alert>
          )}
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid
                  stroke="var(--border)"
                  strokeOpacity={0.7}
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "10px",
                    color: "var(--popover-foreground)",
                    fontSize: "12px",
                  }}
                />
                <Legend
                  verticalAlign="top"
                  height={32}
                  iconType="circle"
                  wrapperStyle={{ fontSize: "12px" }}
                />
                <Line
                  type="monotone"
                  dataKey="signIns"
                  name="Sign-Ins"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  dot={{
                    r: 3,
                    fill: "var(--card)",
                    stroke: "var(--chart-1)",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="tokensIssued"
                  name="Token Issued"
                  stroke="var(--chart-2)"
                  strokeWidth={2.5}
                  dot={{
                    r: 3,
                    fill: "var(--card)",
                    stroke: "var(--chart-2)",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Right: Auth Method Distribution + Security Posture */}
      <Card className="lg:col-span-5">
        <CardHeader className="mb-0 flex flex-row items-center justify-between gap-2 pb-2">
          <div>
            <CardTitle className="text-base font-semibold">
              Metode Login & Postur Keamanan
            </CardTitle>
            <CardDescription>
              Distribusi metode autentikasi pengguna dan adopsi kontrol
              keamanan.
            </CardDescription>
          </div>
          <Badge variant="soft" color="secondary" className="shrink-0 tabular-nums">
            {overview.users.total.toLocaleString("id-ID")} user
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          {authDistribution.length === 0 ? (
            <div className="flex h-44 items-center justify-center rounded-lg border border-dashed border-border bg-surface-subtle/50 px-4 text-center text-xs text-muted-foreground">
              Belum ada data metode login untuk aplikasi ini.
            </div>
          ) : (
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={authDistribution}>
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeOpacity={0.7}
                    vertical={false}
                  />
                  <XAxis
                    dataKey="method"
                    tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      borderRadius: "10px",
                      color: "var(--popover-foreground)",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="count"
                    name="Jumlah Pengguna"
                    radius={[6, 6, 0, 0]}
                  >
                    {authDistribution.map((entry, idx) => (
                      <Cell
                        key={entry.method}
                        fill={CHART_TOKEN_VARS[idx % CHART_TOKEN_VARS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-border/70 bg-surface-subtle/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Email Verified
                </span>
                <MailCheck className="h-3.5 w-3.5 text-success" />
              </div>
              <p className="mt-1 text-lg font-bold tracking-tight tabular-nums text-foreground">
                {securityPercents.emailVerifiedPercent}%
              </p>
              <p className="text-[11px] tabular-nums text-muted-foreground">
                {overview.users.verified}/{overview.users.total} akun
              </p>
            </div>

            <div className="rounded-lg border border-border/70 bg-surface-subtle/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  2FA Adoption
                </span>
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              </div>
              <p className="mt-1 text-lg font-bold tracking-tight tabular-nums text-foreground">
                {securityPercents.twoFactorPercent}%
              </p>
              <p className="text-[11px] tabular-nums text-muted-foreground">
                {overview.users.twoFactorEnabled}/{overview.users.total} akun
              </p>
            </div>

            <div className="rounded-lg border border-border/70 bg-surface-subtle/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Passkeys
                </span>
                <Fingerprint className="h-3.5 w-3.5 text-tertiary" />
              </div>
              <p className="mt-1 text-lg font-bold tracking-tight tabular-nums text-foreground">
                {overview.security.passkeyCount.toLocaleString("id-ID")}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Kredensial WebAuthn terdaftar
              </p>
            </div>

            <div className="rounded-lg border border-border/70 bg-surface-subtle/75 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  SSO Providers
                </span>
                <KeySquare className="h-3.5 w-3.5 text-warning" />
              </div>
              <p className="mt-1 text-lg font-bold tracking-tight tabular-nums text-foreground">
                {overview.security.ssoProviderCount.toLocaleString("id-ID")}
              </p>
              <p className="text-[11px] tabular-nums text-muted-foreground">
                {overview.security.verifiedSsoDomainCount} domain terverifikasi
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
