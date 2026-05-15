"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Papa from "papaparse";
import {
  Activity,
  Aircraft,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  FileCheck2,
  FileText,
  Gauge,
  Inbox,
  Landmark,
  LockKeyhole,
  MessageSquare,
  PackageCheck,
  Plane,
  Plus,
  Search,
  ShieldCheck,
  Truck,
  Upload,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, Card, EmptyState, Field, inputClass, textareaClass } from "@/components/ui/primitives";
import { aircraftMakes } from "@/lib/mock-data";
import type { Company, DocumentRecord, Listing, Rfq, RfqResponse, Role } from "@/lib/types";
import { useAeroTraceStore } from "@/lib/use-aerotrace-store";
import { cn, currency, dateShort, id } from "@/lib/utils";

const sellerRoutes = [
  ["/seller", "Overview"],
  ["/seller/rfqs", "RFQ inbox"],
  ["/seller/aog", "AOG queue"],
  ["/seller/listings", "Listings"],
  ["/seller/bulk-upload", "Bulk upload"],
  ["/seller/orders", "Orders"],
  ["/seller/documents", "Documents"],
  ["/seller/analytics", "Analytics"],
  ["/seller/verification", "Verification"],
  ["/seller/settings", "Settings"],
];

const buyerRoutes = [
  ["/buyer", "Overview"],
  ["/buyer/rfqs", "RFQs"],
  ["/buyer/aog", "AOG"],
  ["/buyer/quotes", "Quotes"],
  ["/buyer/orders", "Orders"],
  ["/buyer/documents", "Documents"],
  ["/buyer/messages", "Messages"],
  ["/buyer/saved-searches", "Saved searches"],
  ["/buyer/settings", "Settings"],
];

const adminRoutes = [
  ["/admin", "Command"],
  ["/admin/sourcing", "Sourcing"],
  ["/admin/rfqs", "RFQs"],
  ["/admin/aog", "AOG"],
  ["/admin/sellers", "Sellers"],
  ["/admin/documents", "Documents"],
  ["/admin/listings", "Listings"],
  ["/admin/users", "Users"],
  ["/admin/orders", "Orders"],
  ["/admin/unfulfilled-demand", "Demand"],
  ["/admin/categories", "Categories"],
  ["/admin/aircraft", "Aircraft"],
  ["/admin/notifications", "Notifications"],
  ["/admin/settings", "Settings"],
];

const publicRoutes = [
  ["/parts", "Parts"],
  ["/rfq", "Submit RFQ"],
  ["/aog", "AOG"],
  ["/for-buyers", "Buyers"],
  ["/for-sellers", "Sellers"],
  ["/trust-documentation", "Trust"],
  ["/pricing", "Pricing"],
];

export function AeroTraceApp({ path }: { path: string }) {
  const store = useAeroTraceStore();
  const route = path === "/" ? "/" : `/${path.split("/").filter(Boolean).join("/")}`;

  if (!store.ready) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <div className="grid gap-3 text-center">
          <div className="mx-auto h-12 w-12 animate-pulse rounded-2xl border border-blue-300/40 bg-blue-400/20" />
          <p className="text-sm text-slate-300">Loading AeroTrace sourcing workspace...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <TopNav role={store.role} setRole={store.setRole} resetDemo={store.resetDemo} />
      {renderRoute(route, store)}
      <ComplianceFooter />
    </main>
  );
}

type Store = ReturnType<typeof useAeroTraceStore>;

function renderRoute(route: string, store: Store) {
  if (route === "/" || route === "") return <Home store={store} />;
  if (route === "/login" || route === "/signup") return <AuthPage route={route} store={store} />;
  if (route.startsWith("/onboarding/buyer")) return <Onboarding role="buyer" store={store} />;
  if (route.startsWith("/onboarding/seller")) return <Onboarding role="seller" store={store} />;
  if (route === "/rfq") return <PageFrame eyebrow="RFQ desk" title="Submit a sourcing request" body="Capture the details procurement teams need before seller routing."><RfqForm store={store} aog={false} /></PageFrame>;
  if (route === "/aog") return <PageFrame urgent eyebrow="AOG command" title="Submit an urgent AOG request" body="Create an AOG sourcing case with location, lead-time, documentation, and contact constraints."><RfqForm store={store} aog /></PageFrame>;
  if (route.startsWith("/parts/") && route.split("/").length > 2) return <ListingPage slug={route.split("/")[2]} store={store} />;
  if (route === "/parts") return <Marketplace store={store} />;
  if (route.startsWith("/sellers/")) return <SellerProfile slug={route.split("/")[2]} store={store} />;
  if (route.startsWith("/aircraft/")) return <TaxonomyPage type="aircraft" route={route} store={store} />;
  if (route.startsWith("/categories/")) return <TaxonomyPage type="category" route={route} store={store} />;
  if (route.startsWith("/buyer")) return <BuyerWorkspace route={route} store={store} />;
  if (route.startsWith("/seller")) return <SellerWorkspace route={route} store={store} />;
  if (route.startsWith("/admin")) return <AdminWorkspace route={route} store={store} />;
  return <StaticPage route={route} />;
}

function TopNav({ role, setRole, resetDemo }: { role: Role; setRole: (role: Role) => void; resetDemo: () => void }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-sm">
            <Plane className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-black tracking-tight text-slate-950">AeroTrace</div>
            <div className="hidden text-xs font-medium uppercase tracking-[0.2em] text-slate-500 sm:block">RFQ sourcing layer</div>
          </div>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex">
          {publicRoutes.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <select value={role} onChange={(event) => setRole(event.target.value as Role)} className={cn(inputClass, "hidden w-32 sm:block")}>
            <option value="guest">Guest</option>
            <option value="buyer">Buyer</option>
            <option value="seller">Seller</option>
            <option value="admin">Admin</option>
          </select>
          <Button variant="ghost" size="sm" onClick={resetDemo} className="hidden sm:inline-flex">Reset demo</Button>
          <Link href={role === "admin" ? "/admin" : role === "seller" ? "/seller" : role === "buyer" ? "/buyer" : "/login"}>
            <Button size="sm">{role === "guest" ? "Sign in" : "Dashboard"}</Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Home({ store }: { store: Store }) {
  const featured = store.state.listings.filter((listing) => listing.featured).slice(0, 5);
  const activeRfqs = store.state.rfqs.slice(0, 3);
  return (
    <>
      <section className="data-grid border-b border-slate-200">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div className="flex flex-col justify-center">
            <div className="mb-5 flex flex-wrap gap-2">
              <Badge tone="blue"><ShieldCheck className="mr-1 h-3.5 w-3.5" /> Verified sellers</Badge>
              <Badge tone="green"><FileCheck2 className="mr-1 h-3.5 w-3.5" /> Documentation-first</Badge>
              <Badge tone="amber"><AlertTriangle className="mr-1 h-3.5 w-3.5" /> AOG escalation</Badge>
            </div>
            <h1 className="max-w-4xl text-5xl font-black tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
              Source verified aircraft parts faster.
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-650">
              Submit RFQs, compare verified seller responses, review documentation, and source hard-to-find business aviation parts for AOG, legacy aircraft, teardown inventory, and high-value components.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <Metric label="Active RFQs" value={store.state.rfqs.length.toString()} icon={Inbox} />
              <Metric label="Live inventory" value={store.state.listings.length.toString()} icon={PackageCheck} />
              <Metric label="Seller response" value="94%" icon={Activity} />
            </div>
          </div>
          <HeroModule store={store} />
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-blue-700">Live procurement board</p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">Inventory and RFQs worth acting on</h2>
          </div>
          <Link href="/parts" className="text-sm font-bold text-blue-700">Open marketplace</Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
          <Card className="overflow-hidden">
            <DenseListingTable listings={featured} companies={store.state.companies} />
          </Card>
          <Card className="p-4">
            <h3 className="text-sm font-black uppercase tracking-[0.18em] text-slate-500">Active RFQs</h3>
            <div className="mt-4 grid gap-3">
              {activeRfqs.map((rfq) => (
                <RfqCompact key={rfq.id} rfq={rfq} />
              ))}
            </div>
          </Card>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-12 sm:px-6 lg:grid-cols-3">
        <Feature icon={ClipboardCheck} title="RFQ workflow first" body="Route demand to vetted sellers, capture offline quotes, compare responses, and convert accepted quotes into orders." />
        <Feature icon={AlertTriangle} title="Built for AOG sourcing" body="Urgency, needed-by time, airport location, max lead time, and contact details stay visible from submission through seller response." />
        <Feature icon={FileCheck2} title="Documentation-first trust" body="Track seller-provided documents, admin review status, expiration, traceability summaries, and compliance disclaimers." />
        <Feature icon={Users} title="Verified seller network" body="Seller profiles expose verification status, response rate, ratings, location, and specialization before buyers commit." />
        <Feature icon={BarChart3} title="Demand intelligence" body="Zero-result searches and unfilled RFQs become admin-visible demand signals for sourcing and category expansion." />
        <Feature icon={Truck} title="Order and shipment tracking" body="Mock payment, escrow, shipping, inspection, and document states keep the procurement workflow in one place." />
      </section>
    </>
  );
}

function HeroModule({ store }: { store: Store }) {
  const [tab, setTab] = useState<"search" | "rfq" | "aog">("search");
  return (
    <Card className="glass-panel overflow-hidden p-4">
      <div className="grid grid-cols-3 rounded-2xl bg-slate-100 p-1">
        {[
          ["search", "Search Parts"],
          ["rfq", "Submit RFQ"],
          ["aog", "AOG Request"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key as "search" | "rfq" | "aog")}
            className={cn("rounded-xl px-3 py-2 text-sm font-black transition", tab === key ? "bg-white text-slate-950 shadow-sm" : "text-slate-500")}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4">
        {tab === "search" ? <SearchBox store={store} compact /> : <RfqForm store={store} aog={tab === "aog"} compact />}
      </div>
    </Card>
  );
}

function SearchBox({ store, compact = false }: { store: Store; compact?: boolean }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchListings(store.state.listings, query), [store.state.listings, query]);
  const runSearch = () => store.logSearch(query || "all inventory", query ? results.length : store.state.listings.length, {});
  return (
    <div className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <Field label="Part number, alternate number, or keyword" required>
          <input className={inputClass} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="25-8WH-003-17, APU starter generator, brake assembly" />
        </Field>
        <Button className="self-end" onClick={runSearch}><Search className="h-4 w-4" /> Search</Button>
      </div>
      {query && results.length === 0 ? (
        <EmptyState
          title="No exact inventory match found"
          body="AeroTrace logged this as unfulfilled demand. Submit an RFQ and the sourcing desk can route it to relevant sellers."
          action={<Link href={`/rfq?part=${encodeURIComponent(query)}`}><Button variant="amber">Submit RFQ for {query}</Button></Link>}
        />
      ) : (
        <div className={cn("grid gap-3", compact ? "" : "lg:grid-cols-2")}>
          {(query ? results : store.state.listings.slice(0, compact ? 3 : 8)).map((listing) => (
            <ListingResult key={listing.id} listing={listing} company={store.state.companies.find((company) => company.id === listing.sellerCompanyId)} />
          ))}
        </div>
      )}
    </div>
  );
}

function RfqForm({ store, aog, compact = false }: { store: Store; aog: boolean; compact?: boolean }) {
  const [submitted, setSubmitted] = useState<Rfq | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const buyer = store.state.profiles.find((profile) => profile.role === "buyer");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const partNumber = String(form.get("partNumber") || "").trim();
    if (!partNumber) {
      setError("Part number is required for sourcing.");
      return;
    }
    setLoading(true);
    const rfq = store.submitRfq({
      buyerUserId: store.role === "buyer" ? buyer?.id : undefined,
      buyerCompanyId: store.role === "buyer" ? buyer?.companyId : undefined,
      partNumber,
      title: String(form.get("title") || `${partNumber} sourcing request`),
      description: String(form.get("description") || ""),
      aircraftMake: String(form.get("aircraftMake") || "Gulfstream"),
      aircraftModel: String(form.get("aircraftModel") || ""),
      aircraftVariant: String(form.get("aircraftVariant") || ""),
      aircraftSerialNumber: String(form.get("aircraftSerialNumber") || ""),
      tailNumber: String(form.get("tailNumber") || ""),
      quantity: Number(form.get("quantity") || 1),
      conditionAccepted: String(form.get("conditionAccepted") || "Any acceptable certified condition"),
      documentationRequired: String(form.get("documentationRequired") || "Traceability docs and release paperwork"),
      neededByDate: String(form.get("neededByDate") || new Date().toISOString().slice(0, 10)),
      neededByTime: String(form.get("neededByTime") || "17:00"),
      aog,
      locationNeeded: String(form.get("locationNeeded") || ""),
      targetPrice: Number(form.get("targetPrice") || 0) || undefined,
      buyerCompany: String(form.get("buyerCompany") || "Guest procurement team"),
      buyerContact: String(form.get("buyerContact") || "Guest buyer"),
      buyerEmail: String(form.get("buyerEmail") || "guest@example.com"),
      internalNotes: String(form.get("notes") || ""),
    });
    setTimeout(() => {
      setLoading(false);
      setError("");
      setSubmitted(rfq);
      event.currentTarget.reset();
    }, 250);
  }

  if (submitted) {
    return (
      <Card className={cn("p-5", aog ? "border-amber-300 bg-amber-50" : "bg-white")}>
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-1 h-5 w-5 text-emerald-600" />
          <div>
            <h3 className="font-black text-slate-950">{aog ? "AOG request created" : "RFQ submitted"}</h3>
            <p className="mt-1 text-sm text-slate-600">
              {submitted.partNumber} is now visible in the buyer dashboard and admin sourcing queue. A mock notification was logged.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/admin/aog"><Button variant="secondary" size="sm">View admin queue</Button></Link>
              <Link href="/buyer/rfqs"><Button size="sm">Open buyer RFQs</Button></Link>
              <Button variant="ghost" size="sm" onClick={() => setSubmitted(null)}>Submit another</Button>
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</div> : null}
      <div className={cn("grid gap-3", compact ? "" : "md:grid-cols-2")}>
        <Field label="Part number" required><input name="partNumber" className={inputClass} placeholder="23085-001" /></Field>
        <Field label="Part name / title" required><input name="title" className={inputClass} placeholder="APU starter generator" /></Field>
        <Field label="Aircraft make"><select name="aircraftMake" className={inputClass}>{aircraftMakes.map((make) => <option key={make.id}>{make.name}</option>)}</select></Field>
        <Field label="Aircraft model"><input name="aircraftModel" className={inputClass} placeholder="Challenger 604" /></Field>
        {!compact ? (
          <>
            <Field label="Variant"><input name="aircraftVariant" className={inputClass} placeholder="Pro Line 21, serial range, mod status" /></Field>
            <Field label="Aircraft serial number"><input name="aircraftSerialNumber" className={inputClass} placeholder="Optional" /></Field>
            <Field label="Tail number"><input name="tailNumber" className={inputClass} placeholder="Optional" /></Field>
          </>
        ) : null}
        <Field label="Quantity" required><input name="quantity" type="number" defaultValue={1} min={1} className={inputClass} /></Field>
        <Field label="Accepted condition"><input name="conditionAccepted" className={inputClass} placeholder="New, overhauled, serviceable, repairable" /></Field>
        <Field label="Documentation required"><input name="documentationRequired" className={inputClass} placeholder="FAA 8130-3, EASA Form 1, C of C, trace" /></Field>
        <Field label="Needed by date"><input name="neededByDate" type="date" className={inputClass} /></Field>
        <Field label="Needed by time"><input name="neededByTime" type="time" className={inputClass} /></Field>
        <Field label={aog ? "Airport / AOG location" : "Location needed"} required><input name="locationNeeded" className={inputClass} placeholder="KTEB Teterboro, NJ" /></Field>
        <Field label="Target price"><input name="targetPrice" type="number" className={inputClass} placeholder="Optional" /></Field>
        <Field label="Buyer company" required><input name="buyerCompany" className={inputClass} defaultValue={store.role === "buyer" ? "Summit Flight Operations" : ""} placeholder="Company name" /></Field>
        <Field label="Buyer contact" required><input name="buyerContact" className={inputClass} defaultValue={store.currentUser?.fullName ?? ""} placeholder="Name and phone" /></Field>
        <Field label="Contact email" required><input name="buyerEmail" type="email" className={inputClass} defaultValue={store.currentUser?.email ?? ""} placeholder="procurement@example.com" /></Field>
      </div>
      <Field label="Description and notes"><textarea name="description" className={textareaClass} placeholder="Serial range, eligibility notes, max acceptable lead time, preferred documents, shipping constraints." /></Field>
      <Field label="Reference image/document"><input name="referenceDocument" type="file" className={cn(inputClass, "pt-2")} /></Field>
      <Button disabled={loading} variant={aog ? "amber" : "default"}>{loading ? "Submitting..." : aog ? "Create urgent AOG request" : "Submit RFQ"}</Button>
    </form>
  );
}

function Marketplace({ store }: { store: Store }) {
  return (
    <PageFrame eyebrow="Marketplace discovery" title="Search hard-to-source aircraft parts" body="Discovery is secondary to RFQ sourcing, but public listings help buyers find inventory, documents, and relevant sellers quickly.">
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-4">
          <h3 className="font-black text-slate-950">Filters</h3>
          <div className="mt-4 grid gap-3">
            <Field label="Aircraft make"><select className={inputClass}><option>Any make</option>{store.state.aircraftMakes.map((make) => <option key={make.id}>{make.name}</option>)}</select></Field>
            <Field label="Condition"><select className={inputClass}><option>Any</option><option>New</option><option>Overhauled</option><option>Serviceable</option><option>Repairable</option></select></Field>
            <Field label="Documentation"><select className={inputClass}><option>Any</option><option>FAA 8130-3</option><option>EASA Form 1</option><option>Traceability docs</option></select></Field>
            <Field label="Lead time"><select className={inputClass}><option>Any</option><option>AOG available</option><option>1-2 days</option><option>Under 7 days</option></select></Field>
          </div>
        </Card>
        <SearchBox store={store} />
      </div>
    </PageFrame>
  );
}

function BuyerWorkspace({ route, store }: { route: string; store: Store }) {
  const rfqId = route.startsWith("/buyer/rfqs/") ? route.split("/")[3] : undefined;
  const orderId = route.startsWith("/buyer/orders/") ? route.split("/")[3] : undefined;
  return (
    <DashboardShell title="Buyer procurement workspace" role="Buyer" route={route} nav={buyerRoutes}>
      {rfqId ? <RfqDetail rfqId={rfqId} store={store} actor="buyer" /> : orderId ? <OrderDetail orderId={orderId} store={store} /> : <BuyerContent route={route} store={store} />}
    </DashboardShell>
  );
}

function BuyerContent({ route, store }: { route: string; store: Store }) {
  const buyerRfqs = store.state.rfqs.filter((rfq) => !rfq.buyerUserId || rfq.buyerUserId === "usr_buyer");
  if (route === "/buyer/rfqs" || route === "/buyer/aog") {
    return (
      <div className="grid gap-5">
        <RfqForm store={store} aog={route === "/buyer/aog"} />
        <RfqTable rfqs={route === "/buyer/aog" ? buyerRfqs.filter((rfq) => rfq.aog) : buyerRfqs} store={store} actor="buyer" />
      </div>
    );
  }
  if (route === "/buyer/quotes") return <QuoteComparison store={store} rfq={buyerRfqs[0]} />;
  if (route.startsWith("/buyer/orders")) return <OrdersTable store={store} />;
  if (route === "/buyer/documents") return <DocumentsPanel store={store} scope="buyer" />;
  if (route === "/buyer/messages") return <MessagesPanel store={store} />;
  if (route === "/buyer/saved-searches") return <SavedSearches store={store} />;
  if (route === "/buyer/settings") return <SettingsPanel title="Buyer settings" />;
  return (
    <div className="grid gap-5">
      <SummaryGrid items={[
        ["Open RFQs", buyerRfqs.length, Inbox],
        ["Quotes received", store.state.rfqResponses.length, FileText],
        ["AOG requests", buyerRfqs.filter((rfq) => rfq.aog).length, AlertTriangle],
        ["Active orders", store.state.orders.length, Truck],
      ]} />
      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <RfqTable rfqs={buyerRfqs} store={store} actor="buyer" />
        <ActivityPanel store={store} />
      </div>
    </div>
  );
}

function AdminWorkspace({ route, store }: { route: string; store: Store }) {
  const rfqId = route.startsWith("/admin/rfqs/") ? route.split("/")[3] : undefined;
  return (
    <DashboardShell title="Admin sourcing command center" role="Admin" route={route} nav={adminRoutes}>
      {rfqId ? <RfqDetail rfqId={rfqId} store={store} actor="admin" /> : <AdminContent route={route} store={store} />}
    </DashboardShell>
  );
}

function AdminContent({ route, store }: { route: string; store: Store }) {
  if (route === "/admin/documents") return <DocumentsPanel store={store} scope="admin" />;
  if (route === "/admin/notifications") return <NotificationPanel store={store} />;
  if (route === "/admin/sellers") return <SellerDirectory store={store} admin />;
  if (route === "/admin/listings") return <DenseListingTable listings={store.state.listings} companies={store.state.companies} />;
  if (route === "/admin/orders") return <OrdersTable store={store} admin />;
  if (route === "/admin/unfulfilled-demand") return <UnfulfilledDemand store={store} />;
  if (route === "/admin/categories") return <SimpleList title="Categories" rows={store.state.categories.map((category) => [category.name, category.slug])} />;
  if (route === "/admin/aircraft") return <SimpleList title="Aircraft makes and models" rows={store.state.aircraftModels.slice(0, 60).map((model) => [model.name, store.state.aircraftMakes.find((make) => make.id === model.makeId)?.name ?? ""])} />;
  if (route === "/admin/users") return <SimpleList title="Users" rows={store.state.profiles.map((profile) => [profile.fullName, `${profile.email} - ${profile.role}`])} />;
  if (route === "/admin/settings") return <SettingsPanel title="Admin settings" />;
  return (
    <div className="grid gap-5">
      <SummaryGrid items={[
        ["Open RFQs", store.state.rfqs.filter((rfq) => !["sourced", "cancelled"].includes(rfq.status)).length, Inbox],
        ["AOG queue", store.state.rfqs.filter((rfq) => rfq.aog).length, AlertTriangle],
        ["Docs pending", store.state.documents.filter((document) => document.status === "pending_review").length, FileCheck2],
        ["Unfilled demand", store.state.unfulfilledDemand.length, BarChart3],
      ]} />
      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <AdminSourcing store={store} />
        <div className="grid gap-5">
          <UnfulfilledDemand store={store} compact />
          <NotificationPanel store={store} compact />
        </div>
      </div>
    </div>
  );
}

function SellerWorkspace({ route, store }: { route: string; store: Store }) {
  const rfqId = route.startsWith("/seller/rfqs/") ? route.split("/")[3] : undefined;
  const orderId = route.startsWith("/seller/orders/") ? route.split("/")[3] : undefined;
  return (
    <DashboardShell title="Seller revenue workspace" role="Seller" route={route} nav={sellerRoutes}>
      {rfqId ? <RfqDetail rfqId={rfqId} store={store} actor="seller" /> : orderId ? <OrderDetail orderId={orderId} store={store} /> : <SellerContent route={route} store={store} />}
    </DashboardShell>
  );
}

function SellerContent({ route, store }: { route: string; store: Store }) {
  const sellerCompanyId = "cmp_1";
  const routed = store.state.rfqs.filter((rfq) => rfq.routedSellerIds.includes(sellerCompanyId) || (route === "/seller/aog" && rfq.aog));
  if (route === "/seller/rfqs" || route === "/seller/aog") return <SellerInbox store={store} rfqs={route === "/seller/aog" ? routed.filter((rfq) => rfq.aog) : routed} />;
  if (route === "/seller/listings/new") return <ListingForm store={store} />;
  if (route.startsWith("/seller/listings")) return <SellerListings store={store} />;
  if (route === "/seller/bulk-upload") return <BulkUpload store={store} />;
  if (route === "/seller/orders") return <OrdersTable store={store} sellerCompanyId={sellerCompanyId} />;
  if (route === "/seller/documents") return <DocumentsPanel store={store} scope="seller" />;
  if (route === "/seller/messages") return <MessagesPanel store={store} />;
  if (route === "/seller/analytics") return <SellerAnalytics store={store} />;
  if (route === "/seller/verification") return <VerificationPanel store={store} />;
  if (route === "/seller/settings") return <SettingsPanel title="Seller company settings" />;
  return (
    <div className="grid gap-5">
      <SummaryGrid items={[
        ["Routed RFQs", routed.length, Inbox],
        ["AOG requests", routed.filter((rfq) => rfq.aog).length, AlertTriangle],
        ["Live listings", store.state.listings.filter((listing) => listing.sellerCompanyId === sellerCompanyId).length, PackageCheck],
        ["Response rate", "94%", Gauge],
      ]} />
      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <SellerInbox store={store} rfqs={routed.slice(0, 4)} />
        <SellerAnalytics store={store} compact />
      </div>
    </div>
  );
}

function AdminSourcing({ store }: { store: Store }) {
  const [selectedSellers, setSelectedSellers] = useState<string[]>(["cmp_1"]);
  const [notes, setNotes] = useState("Route based on part family, aircraft compatibility, and response-rate fit.");
  const openRfqs = store.state.rfqs.filter((rfq) => rfq.status !== "quote_accepted");
  const [activeRfqId, setActiveRfqId] = useState(openRfqs[0]?.id ?? "");
  const activeRfq = store.state.rfqs.find((rfq) => rfq.id === activeRfqId) ?? openRfqs[0];
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">Sourcing queue</h2>
          <p className="text-sm text-slate-600">Filter RFQs, route demand, assign sourcing owners, and log unfilled reasons.</p>
        </div>
        <Badge tone="amber">{store.state.rfqs.filter((rfq) => rfq.aog).length} AOG open</Badge>
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="grid gap-3">
          {openRfqs.map((rfq) => (
            <button key={rfq.id} onClick={() => setActiveRfqId(rfq.id)} className={cn("rounded-2xl border p-4 text-left transition", activeRfq?.id === rfq.id ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white hover:border-slate-300")}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-black text-slate-950">{rfq.partNumber}</span>
                <StatusBadge status={rfq.aog ? "AOG" : rfq.status} />
              </div>
              <p className="mt-1 text-sm text-slate-600">{rfq.title}</p>
              <p className="mt-2 text-xs font-semibold text-slate-500">{rfq.aircraftModel} - needed {rfq.neededByDate} {rfq.neededByTime}</p>
            </button>
          ))}
        </div>
        {activeRfq ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <RfqCompact rfq={activeRfq} />
            <div className="mt-4 grid gap-3">
              <Field label="Route to sellers">
                <select multiple value={selectedSellers} onChange={(event) => setSelectedSellers(Array.from(event.currentTarget.selectedOptions).map((option) => option.value))} className={cn(inputClass, "h-36 py-2")}>
                  {store.state.companies.filter((company) => company.type === "seller").map((company) => (
                    <option key={company.id} value={company.id}>{company.name} - {company.responseRate}% response</option>
                  ))}
                </select>
              </Field>
              <Field label="Internal notes"><textarea value={notes} onChange={(event) => setNotes(event.target.value)} className={textareaClass} /></Field>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => store.routeRfq(activeRfq.id, selectedSellers, notes)}>Route RFQ</Button>
                <Button variant="secondary" onClick={() => store.submitRfqResponse(manualQuote(activeRfq))}>Add manual quote</Button>
                <select onChange={(event) => event.target.value && store.markUnfilled(activeRfq.id, event.target.value)} className={cn(inputClass, "w-56")}>
                  <option value="">Mark unfilled...</option>
                  {["no inventory", "price too high", "documentation missing", "lead time too long", "seller unresponsive", "buyer cancelled", "part number unclear", "export/shipping issue"].map((reason) => <option key={reason}>{reason}</option>)}
                </select>
              </div>
            </div>
          </div>
        ) : <EmptyState title="No RFQs waiting" body="New RFQs and AOG requests will appear here as they are submitted." />}
      </div>
    </Card>
  );
}

function SellerInbox({ store, rfqs }: { store: Store; rfqs: Rfq[] }) {
  const [active, setActive] = useState(rfqs[0]?.id ?? "");
  const rfq = store.state.rfqs.find((item) => item.id === active) ?? rfqs[0];
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-950">RFQ inbox</h2>
          <p className="text-sm text-slate-600">Routed demand with AOG and document requirements visible.</p>
        </div>
        <Badge tone="blue">{rfqs.length} routed</Badge>
      </div>
      {rfqs.length === 0 ? <EmptyState title="No routed RFQs" body="Use the admin dashboard to route an RFQ to Desert Jet Parts & Salvage." /> : (
        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grid gap-3">
            {rfqs.map((item) => <button key={item.id} onClick={() => setActive(item.id)} className={cn("rounded-2xl border p-4 text-left", active === item.id ? "border-blue-300 bg-blue-50" : "border-slate-200")}>{item.aog ? <Badge tone="amber">AOG</Badge> : null}<div className="mt-2 font-black">{item.partNumber}</div><div className="text-sm text-slate-600">{item.aircraftModel}</div></button>)}
          </div>
          {rfq ? <SellerResponseForm rfq={rfq} store={store} /> : null}
        </div>
      )}
    </Card>
  );
}

function SellerResponseForm({ rfq, store }: { rfq: Rfq; store: Store }) {
  const [sent, setSent] = useState(false);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    store.submitRfqResponse({
      rfqId: rfq.id,
      sellerCompanyId: "cmp_1",
      available: form.get("available") !== "no",
      alternativePartAvailable: Boolean(form.get("alternativePartAvailable")),
      alternativePartNumber: String(form.get("alternativePartNumber") || ""),
      price: Number(form.get("price") || 0),
      currency: String(form.get("currency") || "USD"),
      quantity: Number(form.get("quantity") || 1),
      condition: String(form.get("condition") || "Serviceable"),
      leadTimeDays: Number(form.get("leadTimeDays") || 2),
      shippingEstimate: Number(form.get("shippingEstimate") || 0),
      shippingMethod: String(form.get("shippingMethod") || "Expedited freight"),
      documentationSummary: String(form.get("documentationSummary") || "Seller documents available"),
      warranty: String(form.get("warranty") || "Seller standard warranty"),
      returnPolicy: String(form.get("returnPolicy") || "30 day inspection period"),
      coreCharge: Number(form.get("coreCharge") || 0) || undefined,
      notes: String(form.get("notes") || ""),
    });
    const file = (form.get("document") as File | null)?.name;
    if (file) {
      store.uploadDocument({ companyId: "cmp_1", rfqId: rfq.id, type: "Traceability docs", fileName: file });
    }
    setSent(true);
    event.currentTarget.reset();
  }
  return (
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div>
        <h3 className="font-black text-slate-950">Respond to {rfq.partNumber}</h3>
        <p className="text-sm text-slate-600">{rfq.documentationRequired} - needed at {rfq.locationNeeded}</p>
      </div>
      {sent ? <Badge tone="green">Response submitted and notification logged</Badge> : null}
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Available"><select name="available" className={inputClass}><option value="yes">Yes</option><option value="no">No</option></select></Field>
        <Field label="Alternate part?"><select name="alternativePartAvailable" className={inputClass}><option value="">No</option><option value="yes">Yes</option></select></Field>
        <Field label="Alternate part number"><input name="alternativePartNumber" className={inputClass} /></Field>
        <Field label="Condition"><input name="condition" className={inputClass} defaultValue="Serviceable" /></Field>
        <Field label="Quantity"><input name="quantity" type="number" className={inputClass} defaultValue={1} /></Field>
        <Field label="Price"><input name="price" type="number" className={inputClass} defaultValue={28500} /></Field>
        <Field label="Currency"><input name="currency" className={inputClass} defaultValue="USD" /></Field>
        <Field label="Lead time days"><input name="leadTimeDays" type="number" className={inputClass} defaultValue={2} /></Field>
        <Field label="Shipping estimate"><input name="shippingEstimate" type="number" className={inputClass} defaultValue={650} /></Field>
        <Field label="Shipping method"><input name="shippingMethod" className={inputClass} defaultValue="Counter-to-counter air freight" /></Field>
        <Field label="Warranty"><input name="warranty" className={inputClass} defaultValue="30 day inspection" /></Field>
        <Field label="Core charge"><input name="coreCharge" type="number" className={inputClass} /></Field>
      </div>
      <Field label="Documentation summary"><input name="documentationSummary" className={inputClass} defaultValue="8130 available, trace package uploaded" /></Field>
      <Field label="Return policy"><input name="returnPolicy" className={inputClass} defaultValue="Return requires seller approval before install attempt" /></Field>
      <Field label="Notes"><textarea name="notes" className={textareaClass} placeholder="Eligibility notes, supersedures, export limits, core requirements." /></Field>
      <Field label="Upload documents"><input name="document" type="file" className={cn(inputClass, "pt-2")} /></Field>
      <Button>Submit seller response</Button>
    </form>
  );
}

function QuoteComparison({ store, rfq }: { store: Store; rfq?: Rfq }) {
  if (!rfq) return <EmptyState title="No RFQ selected" body="Create or open an RFQ to compare seller quotes." />;
  const responses = store.state.rfqResponses.filter((response) => response.rfqId === rfq.id);
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-200 p-5">
        <h2 className="text-xl font-black text-slate-950">Quote comparison - {rfq.partNumber}</h2>
        <p className="text-sm text-slate-600">Compare price, lead time, condition, seller trust, documentation, warranty, and return policy side-by-side.</p>
      </div>
      {responses.length === 0 ? <div className="p-5"><EmptyState title="No quotes yet" body="Route this RFQ to sellers or add a manual quote from the admin dashboard." /></div> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>{["Seller", "Price", "Qty", "Condition", "Lead", "Shipping", "Docs", "Rating", "Warranty", "Actions"].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {responses.map((response) => {
                const seller = store.state.companies.find((company) => company.id === response.sellerCompanyId);
                const docs = store.state.documents.filter((document) => document.rfqResponseId === response.id || document.rfqId === response.rfqId || document.listingId === response.listingId);
                return (
                  <tr key={response.id} className="align-top">
                    <td className="px-4 py-4"><div className="font-black text-slate-950">{seller?.name}</div><Badge tone={seller?.verificationStatus === "verified" ? "green" : "amber"}>{seller?.verificationStatus}</Badge></td>
                    <td className="px-4 py-4 font-black">{currency(response.price, response.currency)}</td>
                    <td className="px-4 py-4">{response.quantity}</td>
                    <td className="px-4 py-4">{response.condition}</td>
                    <td className="px-4 py-4"><Badge tone={response.leadTimeDays <= 2 ? "green" : "amber"}>{response.leadTimeDays} days</Badge></td>
                    <td className="px-4 py-4">{currency(response.shippingEstimate)}<br /><span className="text-xs text-slate-500">{response.shippingMethod}</span></td>
                    <td className="px-4 py-4"><div>{response.documentationSummary}</div>{docs[0] ? <StatusBadge status={docs[0].status} /> : <Badge tone="amber">request docs</Badge>}</td>
                    <td className="px-4 py-4">{seller?.ratingAverage.toFixed(1)} / {seller?.ratingCount}</td>
                    <td className="px-4 py-4">{response.warranty}<br /><span className="text-xs text-slate-500">{response.returnPolicy}</span></td>
                    <td className="px-4 py-4"><div className="flex flex-col gap-2"><Button size="sm" onClick={() => store.acceptQuote(response.id)}>Accept quote</Button><Button size="sm" variant="secondary" onClick={() => store.uploadDocument({ companyId: response.sellerCompanyId, rfqId: rfq.id, rfqResponseId: response.id, type: "Other", fileName: "buyer-requested-document.pdf" })}>Request docs</Button><Button size="sm" variant="ghost">Message seller</Button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function RfqDetail({ rfqId, store, actor }: { rfqId: string; store: Store; actor: "buyer" | "seller" | "admin" }) {
  const rfq = store.state.rfqs.find((item) => item.id === rfqId);
  if (!rfq) return <EmptyState title="RFQ not found" body="The selected RFQ does not exist in the demo workspace." />;
  return (
    <div className="grid gap-5">
      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">{rfq.aog ? "AOG RFQ" : "RFQ dossier"}</p>
            <h1 className="mt-2 text-3xl font-black text-slate-950">{rfq.partNumber}</h1>
            <p className="mt-2 text-slate-600">{rfq.description}</p>
          </div>
          <StatusBadge status={rfq.status} />
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <Fact label="Aircraft" value={`${rfq.aircraftMake} ${rfq.aircraftModel}`} />
          <Fact label="Needed" value={`${rfq.neededByDate} ${rfq.neededByTime}`} />
          <Fact label="Location" value={rfq.locationNeeded} />
          <Fact label="Documents" value={rfq.documentationRequired} />
        </div>
      </Card>
      {actor === "seller" ? <SellerResponseForm rfq={rfq} store={store} /> : <QuoteComparison store={store} rfq={rfq} />}
    </div>
  );
}

function ListingPage({ slug, store }: { slug: string; store: Store }) {
  const listing = store.state.listings.find((item) => item.slug === slug || item.id === slug);
  if (!listing) return <PageFrame eyebrow="Listing" title="Part not found" body="This listing may be archived or not yet approved."><SearchBox store={store} /></PageFrame>;
  const seller = store.state.companies.find((company) => company.id === listing.sellerCompanyId);
  const documents = store.state.documents.filter((document) => document.listingId === listing.id);
  return (
    <PageFrame eyebrow="Procurement dossier" title={listing.title} body={`${listing.partNumber} - ${listing.aircraftMake} ${listing.aircraftModel}`}>
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-5">
          <Card className="dark-panel p-6">
            <div className="grid gap-4 md:grid-cols-4">
              <Fact dark label="Part number" value={listing.partNumber} />
              <Fact dark label="Condition" value={listing.condition} />
              <Fact dark label="Lead time" value={`${listing.leadTimeDays} days`} />
              <Fact dark label="Price" value={currency(listing.price, listing.currency)} />
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-black text-slate-950">Technical and sourcing notes</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{listing.description}</p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <Fact label="Manufacturer" value={listing.manufacturer} />
              <Fact label="ATA chapter" value={listing.ataChapter} />
              <Fact label="Traceability" value={listing.traceabilityStatus} />
              <Fact label="Tag status" value={listing.tagStatus} />
              <Fact label="Serial" value={listing.serialNumber ?? "Not disclosed"} />
              <Fact label="Origin" value={listing.originLocation} />
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-black text-slate-950">Compatibility</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <Fact label="Aircraft make" value={listing.aircraftMake} />
              <Fact label="Aircraft model" value={listing.aircraftModel} />
            </div>
          </Card>
        </div>
        <aside className="grid h-fit gap-5">
          <Card className="p-5">
            <h2 className="font-black text-slate-950">Seller trust</h2>
            <p className="mt-1 text-sm text-slate-600">{seller?.name}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone={seller?.verificationStatus === "verified" ? "green" : "amber"}><BadgeCheck className="mr-1 h-3.5 w-3.5" /> {seller?.verificationStatus}</Badge>
              <Badge tone="blue">{seller?.responseRate}% response</Badge>
              <Badge tone="neutral">{seller?.ratingAverage.toFixed(1)} rating</Badge>
            </div>
            <div className="mt-5 grid gap-2">
              <Link href="/rfq"><Button className="w-full">Submit RFQ for this part</Button></Link>
              <Button variant="secondary" className="w-full">Save listing</Button>
            </div>
          </Card>
          <Card className="p-5">
            <h2 className="font-black text-slate-950">Documentation panel</h2>
            <p className="mt-1 text-sm text-slate-600">{listing.documentationSummary}</p>
            <div className="mt-3 grid gap-2">
              {documents.length ? documents.map((document) => <DocumentRow key={document.id} document={document} store={store} admin={false} />) : <Badge tone="amber">Documents available on request</Badge>}
            </div>
          </Card>
        </aside>
      </div>
    </PageFrame>
  );
}

function ListingForm({ store }: { store: Store }) {
  const [created, setCreated] = useState<Listing | null>(null);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const listing = store.createListing({
      sellerCompanyId: "cmp_1",
      title: String(form.get("title") || "Untitled aircraft part"),
      partNumber: String(form.get("partNumber") || ""),
      alternatePartNumbers: String(form.get("alternatePartNumbers") || "").split(",").map((item) => item.trim()).filter(Boolean),
      manufacturer: String(form.get("manufacturer") || ""),
      categoryId: String(form.get("categoryId") || "cat_1"),
      subcategory: String(form.get("subcategory") || ""),
      description: String(form.get("description") || ""),
      condition: String(form.get("condition") || "Serviceable"),
      availability: String(form.get("availability") || "In stock"),
      price: Number(form.get("price") || 0) || undefined,
      currency: "USD",
      rfqOnly: Boolean(form.get("rfqOnly")),
      acceptsOffers: Boolean(form.get("acceptsOffers")),
      quantity: Number(form.get("quantity") || 1),
      unit: "each",
      coreCharge: Number(form.get("coreCharge") || 0) || undefined,
      exchangeAccepted: Boolean(form.get("exchangeAccepted")),
      warranty: String(form.get("warranty") || "Seller standard terms"),
      returnPolicy: String(form.get("returnPolicy") || "Seller approval required"),
      ataChapter: String(form.get("ataChapter") || ""),
      nsn: String(form.get("nsn") || ""),
      serialNumber: String(form.get("serialNumber") || ""),
      tagStatus: String(form.get("tagStatus") || "Pending review"),
      traceabilityStatus: String(form.get("traceabilityStatus") || "Seller-provided trace"),
      documentationSummary: String(form.get("documentationSummary") || ""),
      originLocation: String(form.get("originLocation") || "Phoenix, AZ"),
      hazmat: Boolean(form.get("hazmat")),
      exportControlled: Boolean(form.get("exportControlled")),
      shelfLifeExpiration: String(form.get("shelfLifeExpiration") || ""),
      weight: String(form.get("weight") || ""),
      dimensions: String(form.get("dimensions") || ""),
      leadTimeDays: Number(form.get("leadTimeDays") || 5),
      aogAvailable: Boolean(form.get("aogAvailable")),
      aircraftMake: String(form.get("aircraftMake") || ""),
      aircraftModel: String(form.get("aircraftModel") || ""),
      documentationAvailable: Boolean(form.get("documentationAvailable")),
    });
    setCreated(listing);
    event.currentTarget.reset();
  }
  return (
    <Card className="p-5">
      <h2 className="text-xl font-black text-slate-950">Create listing</h2>
      {created ? <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">Draft listing created: {created.partNumber}</div> : null}
      <form onSubmit={submit} className="mt-5 grid gap-3">
        <div className="grid gap-3 md:grid-cols-3">
          <Field label="Title" required><input name="title" className={inputClass} placeholder="Hawker 800XP flap actuator" /></Field>
          <Field label="Part number" required><input name="partNumber" className={inputClass} /></Field>
          <Field label="Alternate part numbers"><input name="alternatePartNumbers" className={inputClass} placeholder="comma separated" /></Field>
          <Field label="Manufacturer"><input name="manufacturer" className={inputClass} /></Field>
          <Field label="Category"><select name="categoryId" className={inputClass}>{store.state.categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field>
          <Field label="Subcategory"><input name="subcategory" className={inputClass} /></Field>
          <Field label="Condition"><input name="condition" className={inputClass} defaultValue="Serviceable" /></Field>
          <Field label="Availability"><input name="availability" className={inputClass} defaultValue="In stock" /></Field>
          <Field label="Quantity"><input name="quantity" type="number" className={inputClass} defaultValue={1} /></Field>
          <Field label="Price"><input name="price" type="number" className={inputClass} /></Field>
          <Field label="Core charge"><input name="coreCharge" type="number" className={inputClass} /></Field>
          <Field label="ATA chapter"><input name="ataChapter" className={inputClass} placeholder="ATA 32" /></Field>
          <Field label="NSN"><input name="nsn" className={inputClass} /></Field>
          <Field label="Serial number"><input name="serialNumber" className={inputClass} /></Field>
          <Field label="Tag status"><input name="tagStatus" className={inputClass} defaultValue="8130 available" /></Field>
          <Field label="Traceability status"><input name="traceabilityStatus" className={inputClass} defaultValue="Trace to aircraft/operator" /></Field>
          <Field label="Origin location"><input name="originLocation" className={inputClass} defaultValue="Phoenix, AZ" /></Field>
          <Field label="Shelf life expiration"><input name="shelfLifeExpiration" type="date" className={inputClass} /></Field>
          <Field label="Weight"><input name="weight" className={inputClass} placeholder="12 lb" /></Field>
          <Field label="Dimensions"><input name="dimensions" className={inputClass} placeholder="14 x 8 x 6 in" /></Field>
          <Field label="Lead time days"><input name="leadTimeDays" type="number" className={inputClass} defaultValue={3} /></Field>
          <Field label="Aircraft make"><input name="aircraftMake" className={inputClass} placeholder="Hawker/Beechcraft" /></Field>
          <Field label="Aircraft model"><input name="aircraftModel" className={inputClass} placeholder="Hawker 800XP" /></Field>
        </div>
        <Field label="Description"><textarea name="description" className={textareaClass} /></Field>
        <Field label="Documentation summary"><input name="documentationSummary" className={inputClass} placeholder="FAA 8130-3, C of C, trace package" /></Field>
        <div className="grid gap-2 md:grid-cols-4">
          {["rfqOnly", "acceptsOffers", "exchangeAccepted", "aogAvailable", "hazmat", "exportControlled", "documentationAvailable"].map((name) => (
            <label key={name} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
              <input name={name} type="checkbox" /> {name}
            </label>
          ))}
        </div>
        <Button><Plus className="h-4 w-4" /> Create draft listing</Button>
      </form>
    </Card>
  );
}

function BulkUpload({ store }: { store: Store }) {
  const [rows, setRows] = useState<Array<Record<string, string>>>([]);
  const [result, setResult] = useState("");
  const sample = "title,part_number,manufacturer,category,condition,availability,quantity,price,currency,aircraft_make,aircraft_model,ata_chapter,documentation_available,location,lead_time_days,aog_available,description\nCJ4 brake control unit,BCU-400-12,Crane,Wheels & Brakes,Serviceable,In stock,1,8900,USD,Cessna/Textron,Citation CJ4,ATA 32,true,Scottsdale AZ,2,true,Imported demo row";
  return (
    <Card className="p-5">
      <h2 className="text-xl font-black text-slate-950">CSV bulk upload</h2>
      <p className="mt-1 text-sm text-slate-600">Upload, preview, validate, and import valid rows as draft listings. Invalid rows are skipped.</p>
      <div className="mt-4 grid gap-4">
        <textarea className={textareaClass} rows={5} defaultValue={sample} onChange={(event) => {
          const parsed = Papa.parse<Record<string, string>>(event.target.value, { header: true, skipEmptyLines: true });
          setRows(parsed.data);
        }} />
        <Button variant="secondary" onClick={() => {
          const parsed = Papa.parse<Record<string, string>>(sample, { header: true, skipEmptyLines: true });
          setRows(parsed.data);
        }}><Upload className="h-4 w-4" /> Preview sample CSV</Button>
        {rows.length ? (
          <>
            <div className="overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{Object.keys(rows[0]).slice(0, 8).map((keyValue) => <th key={keyValue} className="px-3 py-2">{keyValue}</th>)}<th className="px-3 py-2">Validation</th></tr></thead>
                <tbody>{rows.map((row, index) => <tr key={`${row.part_number}-${index}`} className="border-t border-slate-100">{Object.keys(rows[0]).slice(0, 8).map((keyValue) => <td key={keyValue} className="px-3 py-2">{row[keyValue]}</td>)}<td className="px-3 py-2">{row.title && row.part_number && row.category ? <Badge tone="green">valid</Badge> : <Badge tone="red">missing required</Badge>}</td></tr>)}</tbody>
              </table>
            </div>
            <Button onClick={() => {
              const imported = store.importCsvRows(rows);
              setResult(`Imported ${imported.validRows} valid row(s); skipped ${imported.invalidRows}.`);
            }}>Import valid rows as drafts</Button>
          </>
        ) : null}
        {result ? <Badge tone="green">{result}</Badge> : null}
        <SimpleList title="Import history" rows={store.state.csvImports.map((item) => [item.fileName, `${item.validRows}/${item.totalRows} valid - ${dateShort(item.createdAt)}`])} />
      </div>
    </Card>
  );
}

function DocumentsPanel({ store, scope }: { store: Store; scope: "buyer" | "seller" | "admin" }) {
  const documents = scope === "seller" ? store.state.documents.filter((document) => document.companyId === "cmp_1") : store.state.documents;
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-950">Document review</h2>
          <p className="text-sm text-slate-600">Seller-uploaded document metadata, review status, notes, and linked workflow objects.</p>
        </div>
        {scope === "seller" ? <Button variant="secondary" onClick={() => store.uploadDocument({ companyId: "cmp_1", type: "FAA 8130-3", fileName: "uploaded-seller-8130.pdf" })}>Upload mock document</Button> : null}
      </div>
      <div className="mt-5 grid gap-3">
        {documents.map((document) => <DocumentRow key={document.id} document={document} store={store} admin={scope === "admin"} />)}
      </div>
    </Card>
  );
}

function DocumentRow({ document, store, admin }: { document: DocumentRecord; store: Store; admin: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div>
        <div className="font-black text-slate-950">{document.fileName}</div>
        <div className="text-sm text-slate-600">{document.type} - uploaded {dateShort(document.uploadedAt)}</div>
        {document.adminNotes ? <div className="mt-1 text-xs text-slate-500">{document.adminNotes}</div> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={document.status} />
        {admin ? (
          <>
            <Button size="sm" variant="secondary" onClick={() => store.reviewDocument(document.id, "verified_by_admin", "Admin reviewed document metadata for marketplace workflow display.")}>Verify</Button>
            <Button size="sm" variant="danger" onClick={() => store.reviewDocument(document.id, "rejected", "Replacement requested due to missing serial or signature metadata.")}>Reject</Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

function OrdersTable({ store, admin = false, sellerCompanyId }: { store: Store; admin?: boolean; sellerCompanyId?: string }) {
  const orders = sellerCompanyId ? store.state.orders.filter((order) => order.sellerCompanyId === sellerCompanyId) : store.state.orders;
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-200 p-5"><h2 className="text-xl font-black text-slate-950">Orders</h2><p className="text-sm text-slate-600">Mock payments, escrow, shipment, inspection, and status tracking.</p></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Order", "Seller", "RFQ", "Total", "Payment", "Escrow", "Status", "Tracking"].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">{orders.map((order) => {
            const seller = store.state.companies.find((company) => company.id === order.sellerCompanyId);
            const shipment = store.state.shipments.find((item) => item.orderId === order.id);
            return <tr key={order.id}><td className="px-4 py-4 font-black"><Link href={admin ? `/admin/orders` : `/buyer/orders/${order.id}`}>{order.id}</Link></td><td className="px-4 py-4">{seller?.name}</td><td className="px-4 py-4">{order.rfqId ?? "Listing order"}</td><td className="px-4 py-4 font-black">{currency(order.total, order.currency)}</td><td className="px-4 py-4"><StatusBadge status={order.paymentStatus} /></td><td className="px-4 py-4"><StatusBadge status={order.escrowStatus} /></td><td className="px-4 py-4"><StatusBadge status={order.orderStatus} /></td><td className="px-4 py-4">{shipment?.trackingNumber ?? "Pending"}</td></tr>;
          })}</tbody>
        </table>
      </div>
    </Card>
  );
}

function OrderDetail({ orderId, store }: { orderId: string; store: Store }) {
  const order = store.state.orders.find((item) => item.id === orderId);
  if (!order) return <EmptyState title="Order not found" body="Accept a quote to create a mock order." />;
  const seller = store.state.companies.find((company) => company.id === order.sellerCompanyId);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <Card className="p-5">
        <h1 className="text-2xl font-black text-slate-950">Order {order.id}</h1>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <Fact label="Seller" value={seller?.name ?? ""} />
          <Fact label="Total" value={currency(order.total, order.currency)} />
          <Fact label="Payment" value={order.paymentStatus} />
          <Fact label="Status" value={order.orderStatus} />
        </div>
      </Card>
      <Card className="p-5">
        <h2 className="font-black text-slate-950">Mock payment</h2>
        <p className="mt-2 text-sm text-slate-600">Stripe and escrow are mocked. This order tracks status only.</p>
        <div className="mt-4 grid gap-2">
          <Fact label="Item subtotal" value={currency(order.itemSubtotal)} />
          <Fact label="Platform fee" value={currency(order.platformFee)} />
          <Fact label="Shipping" value={currency(order.shippingCost)} />
        </div>
      </Card>
    </div>
  );
}

function SellerListings({ store }: { store: Store }) {
  return (
    <div className="grid gap-5">
      <div className="flex justify-end"><Link href="/seller/listings/new"><Button><Plus className="h-4 w-4" /> New listing</Button></Link></div>
      <DenseListingTable listings={store.state.listings.filter((listing) => listing.sellerCompanyId === "cmp_1")} companies={store.state.companies} />
    </div>
  );
}

function ListingResult({ listing, company }: { listing: Listing; company?: Company }) {
  return (
    <Link href={`/parts/${listing.slug}`} className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{listing.partNumber}</div>
          <h3 className="mt-1 font-black text-slate-950">{listing.title}</h3>
          <p className="mt-1 text-sm text-slate-600">{company?.name} - {listing.originLocation}</p>
        </div>
        <div className="text-right"><div className="font-black text-slate-950">{currency(listing.price, listing.currency)}</div><div className="text-xs text-slate-500">{listing.quantity} {listing.unit}</div></div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Badge tone="blue">{listing.condition}</Badge>
        <Badge tone={listing.aogAvailable ? "amber" : "neutral"}>{listing.aogAvailable ? "AOG available" : `${listing.leadTimeDays} day lead`}</Badge>
        <Badge tone="green">{listing.documentationSummary.split(",")[0]}</Badge>
        <Badge tone={company?.verificationStatus === "verified" ? "green" : "amber"}>{company?.verificationStatus}</Badge>
      </div>
    </Link>
  );
}

function DenseListingTable({ listings, companies }: { listings: Listing[]; companies: Company[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["Part", "Aircraft", "Seller", "Condition", "Docs", "Lead", "Price", "Status"].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">{listings.map((listing) => {
          const seller = companies.find((company) => company.id === listing.sellerCompanyId);
          return <tr key={listing.id} className="hover:bg-slate-50/70"><td className="px-4 py-4"><Link href={`/parts/${listing.slug}`} className="font-black text-slate-950 hover:text-blue-700">{listing.partNumber}</Link><div className="text-xs text-slate-500">{listing.title}</div></td><td className="px-4 py-4">{listing.aircraftModel}</td><td className="px-4 py-4">{seller?.name}<div><Badge tone={seller?.verificationStatus === "verified" ? "green" : "amber"}>{seller?.verificationStatus}</Badge></div></td><td className="px-4 py-4">{listing.condition}</td><td className="px-4 py-4">{listing.documentationSummary}</td><td className="px-4 py-4"><Badge tone={listing.aogAvailable ? "amber" : "neutral"}>{listing.leadTimeDays} days</Badge></td><td className="px-4 py-4 font-black">{currency(listing.price, listing.currency)}</td><td className="px-4 py-4"><StatusBadge status={listing.status} /></td></tr>;
        })}</tbody>
      </table>
    </div>
  );
}

function RfqTable({ rfqs, store, actor }: { rfqs: Rfq[]; store: Store; actor: "buyer" | "admin" }) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-200 p-5"><h2 className="text-xl font-black text-slate-950">RFQ pipeline</h2></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["RFQ", "Aircraft", "Need", "Location", "Responses", "Status", "Action"].map((head) => <th key={head} className="px-4 py-3">{head}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">{rfqs.map((rfq) => <tr key={rfq.id}><td className="px-4 py-4"><div className="font-black">{rfq.partNumber}</div><div className="text-xs text-slate-500">{rfq.title}</div></td><td className="px-4 py-4">{rfq.aircraftModel}</td><td className="px-4 py-4">{rfq.neededByDate} {rfq.neededByTime}</td><td className="px-4 py-4">{rfq.locationNeeded}</td><td className="px-4 py-4">{store.state.rfqResponses.filter((response) => response.rfqId === rfq.id).length}</td><td className="px-4 py-4"><StatusBadge status={rfq.aog ? "AOG" : rfq.status} /></td><td className="px-4 py-4"><Link href={`/${actor}/rfqs/${rfq.id}`}><Button size="sm" variant="secondary">Open</Button></Link></td></tr>)}</tbody>
        </table>
      </div>
    </Card>
  );
}

function DashboardShell({ title, role, route, nav, children }: { title: string; role: string; route: string; nav: string[][]; children: React.ReactNode }) {
  return (
    <section className="mx-auto grid max-w-7xl gap-5 px-4 py-6 sm:px-6 lg:grid-cols-[250px_1fr]">
      <aside className="h-fit rounded-3xl border border-slate-200 bg-slate-950 p-3 text-white shadow-xl lg:sticky lg:top-24">
        <div className="p-3">
          <div className="text-xs font-bold uppercase tracking-[0.24em] text-blue-300">{role}</div>
          <h1 className="mt-2 text-xl font-black">{title}</h1>
        </div>
        <nav className="grid gap-1">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} className={cn("rounded-2xl px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white", route === href ? "bg-white text-slate-950 hover:bg-white hover:text-slate-950" : "")}>{label}</Link>
          ))}
        </nav>
      </aside>
      <div>{children}</div>
    </section>
  );
}

function PageFrame({ eyebrow, title, body, urgent, children }: { eyebrow: string; title: string; body: string; urgent?: boolean; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className={cn("mb-6 rounded-3xl border p-6", urgent ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white")}>
        <p className={cn("text-xs font-bold uppercase tracking-[0.24em]", urgent ? "text-amber-700" : "text-blue-700")}>{eyebrow}</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">{title}</h1>
        <p className="mt-3 max-w-3xl text-slate-600">{body}</p>
      </div>
      {children}
    </section>
  );
}

function StaticPage({ route }: { route: string }) {
  const content: Record<string, [string, string, string[]]> = {
    "/how-it-works": ["How AeroTrace works", "A sourcing workflow for aviation procurement teams.", ["Submit RFQ or AOG request", "Admin routes demand to relevant sellers", "Compare quotes and documentation", "Accept a quote and track order status"]],
    "/for-buyers": ["For buyers", "Move urgent and hard-to-source parts out of inboxes and spreadsheets.", ["RFQ intake", "Quote comparison", "Document review", "Mock shipment and order tracking"]],
    "/for-sellers": ["For sellers", "Convert inventory and teardown programs into qualified procurement demand.", ["Routed RFQ inbox", "CSV inventory upload", "Verification profile", "Order and document workflow"]],
    "/trust-documentation": ["Trust and documentation", "AeroTrace organizes seller-provided documentation and review states.", ["FAA 8130-3", "EASA Form 1", "C of C", "Traceability docs", "Admin review workflow"]],
    "/pricing": ["Pricing", "MVP pricing is mocked for validation.", ["Buyer RFQ workspace", "Seller response tools", "Admin sourcing desk", "Platform fee tracked on orders"]],
    "/about": ["About AeroTrace", "Aviation procurement infrastructure for high-trust aircraft parts sourcing.", ["RFQ-first workflow", "Marketplace discovery", "AOG escalation"]],
    "/contact": ["Contact", "Reach the mock AeroTrace sourcing desk.", ["sourcing@aerotrace.com", "aog@aerotrace.com", "documents@aerotrace.com"]],
    "/compliance": ["Compliance", "Marketplace compliance boundaries and buyer responsibilities.", ["AeroTrace does not determine final airworthiness", "Platform verification is not regulatory approval", "Export controls, customs, hazmat, and import/export restrictions may apply"]],
  };
  const page = content[route] ?? ["AeroTrace", "This route is part of the MVP route surface.", ["Use the navigation to access workflows."]];
  return (
    <PageFrame eyebrow="AeroTrace" title={page[0]} body={page[1]}>
      <div className="grid gap-4 md:grid-cols-3">{page[2].map((item) => <Feature key={item} icon={CheckCircle2} title={item} body="Implemented in the MVP as a navigable workflow or operational panel." />)}</div>
    </PageFrame>
  );
}

function AuthPage({ route, store }: { route: string; store: Store }) {
  return (
    <PageFrame eyebrow="Supabase Auth ready" title={route === "/login" ? "Sign in to AeroTrace" : "Create an AeroTrace account"} body="The MVP includes documented Supabase Auth setup and a local role switcher for fast workflow testing.">
      <Card className="mx-auto max-w-xl p-6">
        <div className="grid gap-3">
          <Field label="Email"><input className={inputClass} defaultValue="buyer@aerotrace.com" /></Field>
          <Field label="Password"><input className={inputClass} type="password" defaultValue="aerotrace-demo" /></Field>
          <div className="grid gap-2 sm:grid-cols-3">
            <Button onClick={() => store.setRole("buyer")}>Continue as buyer</Button>
            <Button variant="secondary" onClick={() => store.setRole("seller")}>Seller</Button>
            <Button variant="secondary" onClick={() => store.setRole("admin")}>Admin</Button>
          </div>
          <p className="text-xs text-slate-500">Test accounts: admin@aerotrace.com, buyer@aerotrace.com, seller@aerotrace.com. Password for local Supabase seed: aerotrace-demo.</p>
        </div>
      </Card>
    </PageFrame>
  );
}

function Onboarding({ role, store }: { role: "buyer" | "seller"; store: Store }) {
  return (
    <PageFrame eyebrow="Onboarding" title={`Complete ${role} profile`} body="Capture company, verification, and procurement preferences before entering the dashboard.">
      <Card className="p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Company name"><input className={inputClass} defaultValue={role === "buyer" ? "Summit Flight Operations" : "Desert Jet Parts & Salvage"} /></Field>
          <Field label="Website"><input className={inputClass} placeholder="https://example.com" /></Field>
          <Field label="Phone"><input className={inputClass} placeholder="+1 555 0100" /></Field>
          <Field label="Primary aircraft platforms"><input className={inputClass} placeholder="Hawker 800XP, Challenger 604" /></Field>
        </div>
        <Button className="mt-4" onClick={() => store.setRole(role)}>Finish onboarding</Button>
      </Card>
    </PageFrame>
  );
}

function SellerProfile({ slug, store }: { slug: string; store: Store }) {
  const seller = store.state.companies.find((company) => company.slug === slug);
  if (!seller) return <StaticPage route="/for-sellers" />;
  return (
    <PageFrame eyebrow="Verified seller profile" title={seller.name} body={seller.description}>
      <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
        <Card className="p-5"><Badge tone={seller.verificationStatus === "verified" ? "green" : "amber"}>{seller.verificationStatus}</Badge><div className="mt-4 grid gap-3"><Fact label="Location" value={`${seller.city}, ${seller.state}`} /><Fact label="Rating" value={`${seller.ratingAverage} / ${seller.ratingCount}`} /><Fact label="Response rate" value={`${seller.responseRate}%`} /><Fact label="Seller type" value={seller.sellerType} /></div></Card>
        <DenseListingTable listings={store.state.listings.filter((listing) => listing.sellerCompanyId === seller.id)} companies={store.state.companies} />
      </div>
    </PageFrame>
  );
}

function TaxonomyPage({ type, route, store }: { type: "aircraft" | "category"; route: string; store: Store }) {
  const slug = route.split("/").at(-1) ?? "";
  const listings = store.state.listings.filter((listing) => listing.aircraftMake.toLowerCase().includes(slug.replace(/-/g, " ")) || listing.aircraftModel.toLowerCase().includes(slug.replace(/-/g, " ")) || store.state.categories.find((category) => category.id === listing.categoryId)?.slug === slug);
  return (
    <PageFrame eyebrow={type === "aircraft" ? "Aircraft sourcing" : "Category sourcing"} title={`Parts for ${slug.replace(/-/g, " ")}`} body="Browse compatible listings and convert gaps into RFQs.">
      {listings.length ? <DenseListingTable listings={listings} companies={store.state.companies} /> : <SearchBox store={store} />}
    </PageFrame>
  );
}

function SellerDirectory({ store, admin = false }: { store: Store; admin?: boolean }) {
  return <div className="grid gap-4 md:grid-cols-2">{store.state.companies.filter((company) => company.type === "seller").map((seller) => <Card key={seller.id} className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-black text-slate-950">{seller.name}</h3><p className="mt-1 text-sm text-slate-600">{seller.description}</p></div><StatusBadge status={seller.verificationStatus} /></div><div className="mt-4 grid gap-2 md:grid-cols-3"><Fact label="Location" value={`${seller.city}, ${seller.state}`} /><Fact label="Rating" value={seller.ratingAverage.toString()} /><Fact label="Response" value={`${seller.responseRate}%`} /></div>{admin ? <Button className="mt-4" variant="secondary">Approve / review seller</Button> : null}</Card>)}</div>;
}

function MessagesPanel({ store }: { store: Store }) {
  const [body, setBody] = useState("");
  const thread = store.state.messageThreads[0];
  return (
    <Card className="p-5">
      <h2 className="text-xl font-black text-slate-950">Messages</h2>
      <div className="mt-4 grid gap-3">{store.state.messages.filter((message) => message.threadId === thread?.id).map((message) => <div key={message.id} className="rounded-2xl border border-slate-200 bg-white p-3"><div className="text-xs font-semibold text-slate-500">{message.senderUserId} - {dateShort(message.createdAt)}</div><p className="mt-1 text-sm text-slate-700">{message.body}</p></div>)}</div>
      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]"><input className={inputClass} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a mock message..." /><Button onClick={() => { if (thread && body) { store.sendMessage(thread.id, body); setBody(""); } }}><MessageSquare className="h-4 w-4" /> Send</Button></div>
    </Card>
  );
}

function SavedSearches({ store }: { store: Store }) {
  return <SimpleList title="Saved searches" rows={store.state.savedSearches.map((search) => [search.query, JSON.stringify(search.filtersJson)])} />;
}

function UnfulfilledDemand({ store, compact = false }: { store: Store; compact?: boolean }) {
  return <SimpleList title="Unfulfilled demand" rows={store.state.unfulfilledDemand.slice(0, compact ? 5 : 50).map((item) => [item.query, `${item.requestedCount} request(s) - ${dateShort(item.createdAt)}`])} />;
}

function NotificationPanel({ store, compact = false }: { store: Store; compact?: boolean }) {
  return <SimpleList title="Mock notification log" rows={store.state.notificationLogs.slice(0, compact ? 5 : 80).map((item) => [item.subject, `${item.type} - ${item.status}`])} />;
}

function ActivityPanel({ store }: { store: Store }) {
  return <SimpleList title="Recent activity" rows={[...store.state.notificationLogs.slice(0, 4).map((item) => [item.subject, item.status]), ...store.state.adminActionLogs.slice(0, 3).map((item) => [item.action, item.notes])]} />;
}

function SellerAnalytics({ store, compact = false }: { store: Store; compact?: boolean }) {
  return (
    <Card className="p-5">
      <h2 className="text-xl font-black text-slate-950">Seller analytics</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Metric label="Inventory views" value={store.state.listings.filter((listing) => listing.sellerCompanyId === "cmp_1").reduce((sum, listing) => sum + listing.viewCount, 0).toString()} icon={BarChart3} />
        <Metric label="Quotes open" value={store.state.rfqResponses.filter((response) => response.sellerCompanyId === "cmp_1").length.toString()} icon={FileText} />
        <Metric label="Orders" value={store.state.orders.filter((order) => order.sellerCompanyId === "cmp_1").length.toString()} icon={Truck} />
      </div>
      {!compact ? <ActivityPanel store={store} /> : null}
    </Card>
  );
}

function VerificationPanel({ store }: { store: Store }) {
  return (
    <Card className="p-5">
      <h2 className="text-xl font-black text-slate-950">Seller verification</h2>
      <p className="mt-1 text-sm text-slate-600">Upload company documents and request marketplace verification. Verification is not regulatory approval.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <Fact label="Status" value="verified" />
        <Fact label="Documents" value={store.state.documents.filter((document) => document.companyId === "cmp_1").length.toString()} />
        <Fact label="Years in business" value="14" />
      </div>
      <Button className="mt-4" variant="secondary" onClick={() => store.uploadDocument({ companyId: "cmp_1", type: "Repair station certificate", fileName: "repair-station-certificate.pdf" })}>Upload verification document</Button>
    </Card>
  );
}

function SettingsPanel({ title }: { title: string }) {
  return <Card className="p-5"><h2 className="text-xl font-black text-slate-950">{title}</h2><p className="mt-1 text-sm text-slate-600">Settings are mocked in this MVP. Supabase-backed profile and company settings are ready to wire from the schema.</p></Card>;
}

function SimpleList({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <Card className="p-5">
      <h2 className="text-xl font-black text-slate-950">{title}</h2>
      <div className="mt-4 grid gap-2">{rows.length ? rows.map(([left, right], index) => <div key={`${left}-${index}`} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-3 text-sm"><span className="font-bold text-slate-800">{left}</span><span className="text-right text-slate-500">{right}</span></div>) : <EmptyState title="Nothing here yet" body="Activity will appear here as workflows run." />}</div>
    </Card>
  );
}

function SummaryGrid({ items }: { items: Array<[string, string | number, React.ComponentType<{ className?: string }>]> }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{items.map(([label, value, Icon]) => <Metric key={label} label={label} value={String(value)} icon={Icon} />)}</div>;
}

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: React.ComponentType<{ className?: string }> }) {
  return <Card className="p-4"><div className="flex items-center justify-between"><div><div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{label}</div><div className="mt-1 text-2xl font-black text-slate-950">{value}</div></div><div className="rounded-2xl bg-slate-950 p-3 text-white"><Icon className="h-5 w-5" /></div></div></Card>;
}

function Feature({ icon: Icon, title, body }: { icon: React.ComponentType<{ className?: string }>; title: string; body: string }) {
  return <Card className="p-5"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white"><Icon className="h-5 w-5" /></div><h3 className="font-black text-slate-950">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{body}</p></Card>;
}

function Fact({ label, value, dark = false }: { label: string; value: string; dark?: boolean }) {
  return <div className={cn("rounded-2xl border p-3", dark ? "border-white/10 bg-white/5" : "border-slate-200 bg-slate-50")}><div className={cn("text-xs font-bold uppercase tracking-wide", dark ? "text-slate-400" : "text-slate-500")}>{label}</div><div className={cn("mt-1 text-sm font-black", dark ? "text-white" : "text-slate-950")}>{value || "TBD"}</div></div>;
}

function RfqCompact({ rfq }: { rfq: Rfq }) {
  return <div className="rounded-2xl border border-slate-200 bg-white p-4"><div className="flex items-center justify-between gap-2"><div className="font-black text-slate-950">{rfq.partNumber}</div><StatusBadge status={rfq.aog ? "AOG" : rfq.status} /></div><div className="mt-1 text-sm text-slate-600">{rfq.title}</div><div className="mt-3 grid gap-2 text-xs font-semibold text-slate-500 sm:grid-cols-2"><span>{rfq.aircraftModel}</span><span>{rfq.locationNeeded}</span><span>Need {rfq.neededByDate} {rfq.neededByTime}</span><span>{rfq.documentationRequired}</span></div></div>;
}

function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const tone = normalized.includes("aog") || normalized.includes("pending") || normalized.includes("review") ? "amber" : normalized.includes("verified") || normalized.includes("live") || normalized.includes("accepted") || normalized.includes("authorized") ? "green" : normalized.includes("rejected") || normalized.includes("unfilled") || normalized.includes("cancel") ? "red" : normalized.includes("routed") || normalized.includes("response") || normalized.includes("held") ? "blue" : "neutral";
  return <Badge tone={tone}>{status.replace(/_/g, " ")}</Badge>;
}

function ComplianceFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 px-4 py-8 text-slate-300 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1fr_1.5fr]">
        <div><div className="flex items-center gap-2 text-white"><LockKeyhole className="h-5 w-5" /><span className="font-black">AeroTrace compliance boundary</span></div><p className="mt-2 text-sm text-slate-400">AeroTrace is a marketplace and sourcing tool, not a regulatory approval authority.</p></div>
        <div className="grid gap-2 text-xs leading-5 text-slate-400 md:grid-cols-2">
          <p>AeroTrace does not determine final airworthiness. Buyers, installers, mechanics, and operators are responsible for confirming eligibility, documentation, conformity, and regulatory compliance before installation.</p>
          <p>Uploaded documents are provided by sellers unless explicitly reviewed by platform admin. Platform verification is not regulatory approval. Export controls, customs, hazmat, and import/export restrictions may apply.</p>
        </div>
      </div>
    </footer>
  );
}

function searchListings(listings: Listing[], query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return listings;
  return listings.filter((listing) => [listing.title, listing.partNumber, listing.manufacturer, listing.aircraftMake, listing.aircraftModel, listing.description, ...listing.alternatePartNumbers].join(" ").toLowerCase().includes(term));
}

function manualQuote(rfq: Rfq): Omit<RfqResponse, "id" | "createdAt" | "status" | "expiresAt"> {
  return {
    rfqId: rfq.id,
    sellerCompanyId: "cmp_2",
    available: true,
    alternativePartAvailable: false,
    price: rfq.targetPrice ? Math.round(rfq.targetPrice * 1.04) : 12500,
    currency: "USD",
    quantity: rfq.quantity,
    condition: "Serviceable",
    leadTimeDays: rfq.aog ? 1 : 4,
    shippingEstimate: rfq.aog ? 950 : 450,
    shippingMethod: rfq.aog ? "Next flight out" : "Expedited freight",
    documentationSummary: "Manual offline quote. Seller to upload release paperwork before shipment.",
    warranty: "Seller standard 30 day inspection",
    returnPolicy: "Return requires prior authorization.",
    notes: "Added by admin from phone/email sourcing activity.",
  };
}
