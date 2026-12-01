"use client";

import { useMemo, useState } from "react";
import { startOfDay } from "@/components/ui/DateRangePicker";
import { DetailsDialog } from "@/components/ui/DetailsDialog";
import { EmptyRow, FilterTabs, SearchInput, matchesSearch } from "@/components/ui/FilterControls";
import { OsmoseExpandButton } from "@/components/ui/OsmoseExpandButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { TOKEN_PRICE_FCFA } from "@/lib/constants";
import { formatFcfa, formatNumber } from "@/lib/format";
import { matchings } from "@/lib/mock-data/matchings";
import { PAYMENTS_NOW } from "@/lib/mock-data/payments";
import type { MatchingRecord, MatchingStatus } from "@/types";

type Period = "1" | "7" | "30" | "all";
type StatusFilter = "all" | MatchingStatus;

const PERIODS: { value: Period; label: string }[] = [
  { value: "1", label: "Aujourd'hui" },
  { value: "7", label: "7J" },
  { value: "30", label: "30J" },
  { value: "all", label: "Tout" },
];

const STATUSES: MatchingStatus[] = ["Acceptée", "En transit", "Livrée", "Annulée"];
const DAY_MS = 86_400_000;

export function MisesEnRelationPage() {
  const [period, setPeriod] = useState<Period>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<MatchingRecord | null>(null);

  const byPeriod = useMemo(() => {
    if (period === "all") return matchings;
    const from =
      period === "1"
        ? startOfDay(new Date(PAYMENTS_NOW)).getTime()
        : PAYMENTS_NOW - Number(period) * DAY_MS;
    return matchings.filter((item) => item.timestamp >= from && item.timestamp <= PAYMENTS_NOW);
  }, [period]);

  const inProgressCount = byPeriod.filter((m) => m.status === "Acceptée" || m.status === "En transit").length;
  const deliveredCount = byPeriod.filter((m) => m.status === "Livrée").length;
  const totalTokens = byPeriod.reduce((sum, m) => sum + m.tokensCharged, 0);
  const completionRate = byPeriod.length ? Math.round((deliveredCount / byPeriod.length) * 100) : 0;

  const tabs = [
    { value: "all" as StatusFilter, label: "Toutes", count: byPeriod.length },
    ...STATUSES.map((status) => ({
      value: status as StatusFilter,
      label: status,
      count: byPeriod.filter((m) => m.status === status).length,
    })),
  ];

  const rows = byPeriod.filter(
    (m) =>
      (statusFilter === "all" || m.status === statusFilter) &&
      matchesSearch(search, [
        m.id,
        m.cargoId,
        m.cargoLabel,
        m.shipperName,
        m.carrierName,
        m.truckPlate,
        m.origin,
        m.destination,
      ]),
  );

  return (
    <>
      <PageHeader
        breadcrumb={["Opérations", "Mises en relation"]}
        title="Mises en relation"
        description="Historique détaillé des missions acceptées entre chargeurs et transporteurs"
      >
        <FilterTabs tabs={PERIODS} active={period} onChange={setPeriod} />
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Mises en relation"
          value={formatNumber(byPeriod.length)}
          icon="box"
          subtext="Accords conclus sur la période"
        />
        <StatCard
          label="En cours"
          value={formatNumber(inProgressCount)}
          delta="Acceptées & transit"
          tone="warning"
          icon="truck"
          subtext="Missions actuellement actives"
        />
        <StatCard
          label="Livrées"
          value={formatNumber(deliveredCount)}
          delta={`${completionRate} %`}
          tone="success"
          icon="shield"
          subtext="Taux de finalisation sur la période"
          progressPercent={completionRate}
          sparkColor="#10B981"
        />
        <StatCard
          label="Jetons débloqués"
          value={formatNumber(totalTokens)}
          icon="gift"
          subtext={formatFcfa(totalTokens * TOKEN_PRICE_FCFA)}
        />
      </div>

      <div className="bg-surface border border-line rounded-card overflow-hidden shadow-card">
        <div className="p-3 sm:p-4 sm:px-6 border-b border-line flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <FilterTabs tabs={tabs} active={statusFilter} onChange={setStatusFilter} />
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="ID, chargeur, transporteur, plaque, ville..."
          />
        </div>

        {/* Vue mobile */}
        <ul className="divide-y divide-line-subtle md:hidden">
          {rows.length === 0 && (
            <li className="p-8 text-center text-xs text-muted">Aucune mise en relation pour ces filtres.</li>
          )}
          {rows.map((item) => (
            <li key={item.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-ink">{item.id}</div>
                  <div className="text-[11px] text-muted truncate">{item.cargoLabel}</div>
                </div>
                <StatusPill label={item.status} tone={item.statusTone} size="sm" />
              </div>

              <div className="rounded-xl border border-line-subtle bg-sand/50 p-3 text-xs font-bold text-ink">
                {item.origin} <span className="text-accent">→</span> {item.destination}
                <span className="ml-2 font-medium text-muted">({item.distance})</span>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">Chargeur</dt>
                  <dd className="mt-0.5 font-bold text-ink">{item.shipperName}</dd>
                  <dd className="text-muted truncate">{item.shipperCompany}</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">Transporteur</dt>
                  <dd className="mt-0.5 font-bold text-ink">{item.carrierName}</dd>
                  <dd className="text-muted truncate">{item.truckPlate}</dd>
                </div>
              </dl>

              <div className="flex items-center justify-between border-t border-line-subtle pt-3 text-[11px]">
                <span className="text-muted">{item.acceptedAt}</span>
                <button
                  type="button"
                  onClick={() => setSelected(item)}
                  className="font-bold text-accent hover:underline"
                >
                  Voir l&apos;historique →
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Vue desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[1000px]">
            <thead>
              <tr className="bg-dark-card text-[11px] font-semibold uppercase tracking-wider text-white/90">
                <th scope="col" className="py-3.5 px-5">Référence</th>
                <th scope="col" className="py-3.5 px-5">Cargaison &amp; Trajet</th>
                <th scope="col" className="py-3.5 px-5">Chargeur</th>
                <th scope="col" className="py-3.5 px-5">Transporteur &amp; Véhicule</th>
                <th scope="col" className="py-3.5 px-5 text-right">Fret / Jetons</th>
                <th scope="col" className="py-3.5 px-5">Statut</th>
                <th scope="col" className="py-3.5 px-5 text-right">Historique</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/70">
              {rows.length === 0 && <EmptyRow colSpan={7} label="Aucune mise en relation pour ces filtres." />}
              {rows.map((item) => (
                <tr key={item.id} className="hover:bg-accent-soft/40 transition-colors">
                  <td className="py-4 px-5 whitespace-nowrap">
                    <div className="font-bold text-ink">{item.id}</div>
                    <div className="text-[11px] text-muted">{item.acceptedAt}</div>
                  </td>
                  <td className="py-4 px-5">
                    <div className="font-bold text-ink">
                      {item.origin} <span className="text-accent">→</span> {item.destination}
                      <span className="ml-1.5 text-[11px] font-medium text-muted">({item.distance})</span>
                    </div>
                    <div className="text-[11px] text-muted mt-0.5">{item.cargoLabel} • {item.cargoId}</div>
                  </td>
                  <td className="py-4 px-5">
                    <div className="font-bold text-ink">{item.shipperName}</div>
                    <div className="text-[11px] text-muted">{item.shipperCompany}</div>
                  </td>
                  <td className="py-4 px-5">
                    <div className="font-bold text-ink">{item.carrierName}</div>
                    <div className="text-[11px] text-muted">{item.truckPlate} • {item.truckType}</div>
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <div className="font-bold text-ink tabular-nums">{formatFcfa(item.agreedPriceFcfa)}</div>
                    <div className="text-[11px] text-muted">{item.tokensCharged} jetons</div>
                  </td>
                  <td className="py-4 px-5 whitespace-nowrap">
                    <StatusPill label={item.status} tone={item.statusTone} size="sm" />
                  </td>
                  <td className="py-4 px-5 text-right whitespace-nowrap">
                    <OsmoseExpandButton
                      expanded={selected?.id === item.id}
                      onClick={() => setSelected(item)}
                      label={`Détails de ${item.id}`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="p-4 px-6 border-t border-line text-xs text-muted">
          {rows.length} sur {byPeriod.length} mise{byPeriod.length > 1 ? "s" : ""} en relation affichée{rows.length > 1 ? "s" : ""}
        </p>
      </div>

      {selected && (
        <DetailsDialog
          title={`Mise en relation ${selected.id}`}
          subtitle={`${selected.origin} → ${selected.destination} (${selected.distance})`}
          status={{ label: selected.status, tone: selected.statusTone }}
          onClose={() => setSelected(null)}
          groups={[
            {
              title: "Parties engagées",
              rows: [
                { label: "Chargeur", value: `${selected.shipperName} (${selected.shipperCompany})` },
                { label: "Tél. chargeur", value: selected.shipperPhone },
                { label: "Transporteur", value: `${selected.carrierName} (${selected.carrierCompany})` },
                { label: "Tél. transporteur", value: selected.carrierPhone },
                { label: "Véhicule", value: `${selected.truckPlate} — ${selected.truckType}` },
              ],
            },
            {
              title: "Conditions de l'accord",
              rows: [
                { label: "Cargaison", value: `${selected.cargoLabel} (${selected.cargoId})` },
                { label: "Tarif convenu", value: formatFcfa(selected.agreedPriceFcfa) },
                { label: "Jetons consommés", value: `${selected.tokensCharged} jetons (${formatFcfa(selected.tokensCharged * TOKEN_PRICE_FCFA)})` },
                { label: "Acceptée le", value: selected.acceptedAt },
              ],
            },
            {
              title: "Historique détaillé de la mission",
              rows: selected.timeline.map((step) => ({
                label: step.date,
                value: (
                  <div className="text-right">
                    <div className={step.done ? "font-bold text-ink" : "font-semibold text-warning"}>
                      {step.done ? "✓ " : "⏳ "}
                      {step.label}
                    </div>
                    <div className="text-[11px] font-normal text-muted">{step.detail}</div>
                  </div>
                ),
              })),
            },
          ]}
        />
      )}
    </>
  );
}
