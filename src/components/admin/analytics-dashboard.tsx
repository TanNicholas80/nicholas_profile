"use client";

import Link from "next/link";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  Download,
  Eye,
  FolderKanban,
  Inbox,
  Users,
} from "lucide-react";
import type { AnalyticsOverviewData } from "@/server/queries/analytics";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AnalyticsDashboard({ data }: { data: AnalyticsOverviewData }) {
  const kpiCards = [
    {
      label: "Total Page Views",
      value: data.kpis.pageViews.toLocaleString("en-US"),
      sub: `${data.kpis.projectViews} case study views`,
      icon: Eye,
    },
    {
      label: "Unique Visitors",
      value: data.kpis.uniqueVisitors.toLocaleString("en-US"),
      sub: "Daily salted session hashes",
      icon: Users,
    },
    {
      label: "Resume Downloads",
      value: data.kpis.resumeDownloads.toLocaleString("en-US"),
      sub: `${data.kpis.socialClicks} social link clicks`,
      icon: Download,
    },
    {
      label: "Contact Inquiries",
      value: data.kpis.contactSubmissions.toLocaleString("en-US"),
      sub: `${data.kpis.unreadMessages} unread in inbox`,
      icon: Inbox,
    },
  ];

  const hasTraffic = data.dailySeries.some(
    (point) => point.pageViews > 0 || point.uniqueVisitors > 0,
  );

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-stone-muted">
                  {card.label}
                </CardTitle>
                <Icon className="h-4 w-4 text-champagne" />
              </CardHeader>
              <CardContent>
                <p className="font-display text-3xl font-medium text-alabaster">
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-stone-muted">{card.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Traffic Trend</CardTitle>
            <CardDescription>
              Page views vs. unique daily visitors across the selected window.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            {hasTraffic ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.dailySeries}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A96E" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#C9A96E" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="visitorsFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F2F2F0" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#F2F2F0" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke="#6B6B73"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="#6B6B73"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#111114",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#F2F2F0",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="pageViews"
                    name="Page Views"
                    stroke="#C9A96E"
                    strokeWidth={2}
                    fill="url(#viewsFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="uniqueVisitors"
                    name="Unique Visitors"
                    stroke="#F2F2F0"
                    strokeWidth={1.5}
                    fill="url(#visitorsFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-md border border-dashed border-white/10 text-center">
                <p className="text-sm font-medium text-alabaster">
                  No visitor events recorded yet
                </p>
                <p className="mt-1 max-w-xs text-xs text-stone-muted">
                  Traffic curves populate automatically as visitors browse the
                  public portfolio, view projects, or download your resume.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engagement Breakdown</CardTitle>
            <CardDescription>High-intent portfolio interactions.</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.eventBreakdown}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#6B6B73"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#A1A1AA"
                  fontSize={11}
                  width={92}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  contentStyle={{
                    backgroundColor: "#111114",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#F2F2F0",
                  }}
                />
                <Bar dataKey="count" name="Events" fill="#C9A96E" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Performing Projects</CardTitle>
              <CardDescription>Most viewed case studies in range.</CardDescription>
            </div>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-xs text-champagne hover:underline"
            >
              Manage
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {data.topProjects.length === 0 ? (
              <div className="flex items-center gap-2 py-6 text-sm text-stone-muted">
                <FolderKanban className="h-4 w-4 text-champagne" />
                No project views recorded in this range yet.
              </div>
            ) : (
              <div className="divide-y divide-white/8">
                {data.topProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between py-3"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="truncate text-sm font-medium text-alabaster hover:text-champagne"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-stone-muted">{project.category}</p>
                    </div>
                    <Badge variant="accent">{project.views} views</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Contact Inquiries</CardTitle>
              <CardDescription>Latest submissions from your Contact Form.</CardDescription>
            </div>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-xs text-champagne hover:underline"
            >
              Open Inbox
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {data.recentMessages.length === 0 ? (
              <p className="py-6 text-sm text-stone-muted">
                No inquiries received yet.
              </p>
            ) : (
              <div className="divide-y divide-white/8">
                {data.recentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-alabaster">
                        {msg.subject}
                      </p>
                      <p className="truncate text-xs text-stone-muted">
                        {msg.name} · {msg.email}
                      </p>
                    </div>
                    <Badge
                      variant={msg.status === "UNREAD" ? "accent" : "outline"}
                    >
                      {msg.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

