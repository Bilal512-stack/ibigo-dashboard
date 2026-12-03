"use client";

import { useMemo, useState } from "react";
import { AnnouncementsBoard } from "@/components/operations/AnnouncementsBoard";
import { startOfDay } from "@/components/ui/DateRangePicker";
import { EmptyRow, FilterTabs, SearchInput, matchesSearch } from "@/components/ui/FilterControls";
import { DetailsDialog } from "@/components/ui/DetailsDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { StatusPill } from "@/components/ui/StatusPill";
import { TOKEN_PRICE_FCFA } from "@/lib/constants";
import { formatFcfa, formatNumber } from "@/lib/format";
import { missions, truckAnnouncements } from "@/lib/mock-data/operations";
import { PAYMENTS_NOW } from "@/lib/mock-data/payments";
import type { Mission } from "@/types";

type Period = "1" | "7" | "30" | "all";
type MissionFilter = "all" | Mission["status"];

const PERIODS: { value: Period; label: string }[] = [
  { value: "1", label: "Aujourd'hui" },
  { value: "7", label: "7J" },
  { value: "30", label: "30J" },
  { value: "all", label: "Tout" },
];

const DAY_MS = 86_400_000;
const statuses: Mission["status"][] = ["En cours", "Livrée", "Avis en attente", "Rompue"];

export function CamionsMissionsPage() {
  const [period, setPeriod] = useState<Period>("all");
  const [filter, setFilter] = useState<MissionFilter>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Mission | null>(null);

  const periodStart = useMemo(() => {
    if (period === "all") return 0;
    return period === "1"
      ? startOfDay(new Date(PAYMENTS_NOW)).getTime()
      : PAYMENTS_NOW - Number(period) * DAY_MS;
  }, [period]);

  const filteredTrucks = useMemo(
    () =>
      period === "all"
        ? truckAnnouncements
        : truckAnnouncements.filter((t) => t.timestamp >= periodStart && t.timestamp <= PAYMENTS_NOW),
    [period, periodStart],
  );

  const filteredMissions = useMemo(
    () =>
      period === "all"
        ? missions
        : missions.filter((m) => m.timestamp >= periodStart && m.timestamp <= PAYMENTS_NOW),
    [period, periodStart],
  );

  const availableTrucks = filteredTrucks.filter((truck) => truck.status === "Disponible").length;
  const delivered = filteredMissions.filter((mission) => mission.status === "Livrée").length;
  const rated = filteredMissions.filter((mission) => mission.rating !== undefined);
  const averageRating = rated.length
    ? rated.reduce((sum, mission) => sum + (mission.rating ?? 0), 0) / rated.length
    : null;
  const tokensUsed = filteredMissions.reduce((sum, mission) => sum + mission.tokensUsed, 0);

  const tabs = [
    { value: "all" as MissionFilter, label: "Toutes", count: filteredMissions.length },
    ...statuses.map((status) => ({
      value: status as MissionFilter,
      label: status,
      count: filteredMissions.filter((mission) => mission.status === status).length,
    })),
  ];

  const rows = filteredMissions.filter(
    (mission) =>
      (filter === "all" || mission.status === filter) &&
      matchesSearch(search, [mission.id, mission.carrier, mission.shipper, mission.origin, mission.destination]),
  );

  return (
    <>
      <PageHeader
        breadcrumb={["Opérations", "Camions & Missions"]}
        title="Camions disponibles & Missions effectuées"
        description="Offre de camions sur la bourse et historique des accords conclus"
      >
        <FilterTabs tabs={PERIODS} active={period} onChange={setPeriod} />
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Camions disponibles"
          value={formatNumber(availableTrucks)}
          icon="truck"
          subtext={`Sur ${filteredTrucks.length} annonce${filteredTrucks.length > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Missions livrées"
          value={formatNumber(delivered)}
          icon="shield"
          subtext={`Sur ${filteredMissions.length} accord${filteredMissions.length > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Note moyenne"
          value={averageRating !== null ? `${averageRating.toFixed(1).replace(".", ",")} / 5` : "—"}
          icon="users"
          subtext={`${rated.length} avis chargeur${rated.length > 1 ? "s" : ""}`}
        />
        <StatCard
          label="Jetons consommés"
          value={formatNumber(tokensUsed)}
          icon="gift"
          subtext={formatFcfa(tokensUsed * TOKEN_PRICE_FCFA)}
        />
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-ink">Camions disponibles</h2>
        <AnnouncementsBoard
          items={filteredTrucks}
          initialFilter="Disponible"
          searchPlaceholder="ID, ville, transporteur..."
          ownerLabel="Transporteur"
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-ink">Missions effectuées</h2>
        <div className="bg-surface border border-line rounded-card overflow-hidden shadow-card">
          <div className="p-3 sm:p-4 sm:px-6 border-b border-line flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <FilterTabs tabs={tabs} active={filter} onChange={setFilter} />
            <SearchInput value={search} onChange={setSearch} placeholder="ID, ville, transporteur, chargeur..." />
          </div>

          <ul className="divide-y divide-line-subtle md:hidden">
            {rows.length === 0 && <li className="p-8 text-center text-xs text-muted">Aucune mission pour ces filtres.</li>}
            {rows.map((mission) => (
              <li key={mission.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-ink">{mission.id}</div>
                    <div className="truncate text-[11px] text-muted">{mission.cargo}</div>
                  </div>
                  <StatusPill label={mission.status} tone={mission.statusTone} size="sm" />
                </div>
                <div className="rounded-xl border border-line-subtle bg-sand/50 p-3 text-sm font-bold text-ink">
                  {mission.origin} <span className="text-accent">→</span> {mission.destination}
                </div>
                <dl className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">Transporteur</dt>
                    <dd className="mt-0.5 font-bold text-ink">{mission.carrier}</dd>
                    <dd className="text-muted">{mission.shipper}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">Mise en relation</dt>
                    <dd className="mt-0.5 font-bold text-ink tabular-nums">{formatFcfa(mission.tokensUsed * TOKEN_PRICE_FCFA)}</dd>
                    <dd className="text-muted">{mission.tokensUsed} jetons</dd>
                  </div>
                </dl>
                <div className="flex items-center justify-between border-t border-line-subtle pt-3 text-[11px] text-muted">
                  <span>{mission.agreedDate} → {mission.closedDate}</span>
                  <span className="font-bold text-ink">{mission.rating ? `★ ${mission.rating} / 5` : "Sans note"}</span>
                  <button
                    type="button"
                    title="Voir les détails"
                    aria-label="Voir les détails"
                    onClick={() => setSelected(mission)}
                    className="rounded-lg p-1.5 text-muted transition-colors hover:bg-line-subtle hover:text-ink"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs min-w-[960px]">
              <thead>
                <tr className="bg-dark-card text-[11px] font-semibold uppercase tracking-wider text-white/90">
                  <th scope="col" className="py-3.5 px-5">Mission</th>
                  <th scope="col" className="py-3.5 px-5">Trajet</th>
                  <th scope="col" className="py-3.5 px-5">Transporteur / Chargeur</th>
                  <th scope="col" className="py-3.5 px-5">Accord → Clôture</th>
                  <th scope="col" className="py-3.5 px-5 text-right">Mise en relation</th>
                  <th scope="col" className="py-3.5 px-5 text-right">Note</th>
                  <th scope="col" className="py-3.5 px-5">Statut</th>
                  <th scope="col" className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {rows.length === 0 && <EmptyRow colSpan={8} label="Aucune mission pour ces filtres." />}
                {rows.map((mission) => (
                  <tr key={mission.id} className="hover:bg-accent-soft/40 transition-colors">
                    <td className="py-4 px-5 whitespace-nowrap">
                      <div className="font-bold text-ink">{mission.id}</div>
                      <div className="text-[11px] text-muted">{mission.cargo}</div>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap font-bold text-ink">
                      {mission.origin} <span className="text-accent">→</span> {mission.destination}
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-ink">{mission.carrier}</div>
                      <div className="text-[11px] text-muted">{mission.shipper}</div>
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap text-ink">
                      {mission.agreedDate} → {mission.closedDate}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="font-bold text-ink tabular-nums">{formatFcfa(mission.tokensUsed * TOKEN_PRICE_FCFA)}</div>
                      <div className="text-[11px] text-muted">{mission.tokensUsed} jetons</div>
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap font-bold text-ink tabular-nums">
                      {mission.rating ? `${mission.rating} / 5` : "—"}
                    </td>
                    <td className="py-4 px-5 whitespace-nowrap">
                      <StatusPill label={mission.status} tone={mission.statusTone} size="sm" />
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        title="Voir les détails"
                        aria-label="Voir les détails"
                        onClick={() => setSelected(mission)}
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-line-subtle hover:text-ink"
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {selected && (
        <DetailsDialog
          title={`Mission ${selected.id}`}
          subtitle={`${selected.origin} → ${selected.destination}`}
          status={{ label: selected.status, tone: selected.statusTone }}
          onClose={() => setSelected(null)}
          groups={[
            {
              title: "Mission",
              rows: [
                { label: "Marchandise", value: selected.cargo },
                { label: "Départ", value: selected.origin },
                { label: "Destination", value: selected.destination },
              ],
            },
            {
              title: "Parties",
              rows: [
                { label: "Transporteur", value: selected.carrier },
                { label: "Chargeur", value: selected.shipper },
              ],
            },
            {
              title: "Calendrier",
              rows: [
                { label: "Accord conclu", value: selected.agreedDate },
                { label: "Clôture", value: selected.closedDate },
              ],
            },
            {
              title: "Mise en relation",
              rows: [
                { label: "Jetons consommés", value: `${selected.tokensUsed} jetons` },
                { label: "Valeur", value: formatFcfa(selected.tokensUsed * TOKEN_PRICE_FCFA) },
                { label: "Note du chargeur", value: selected.rating ? `★ ${selected.rating} / 5` : "Sans note" },
              ],
            },
          ]}
        />
      )}
    </>
  );
}
