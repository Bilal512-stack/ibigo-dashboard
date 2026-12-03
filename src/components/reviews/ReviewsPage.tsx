"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SearchInput, matchesSearch } from "@/components/ui/FilterControls";
import { StatCard } from "@/components/ui/StatCard";
import { formatNumber } from "@/lib/format";
import { reviews } from "@/lib/mock-data/reviews";

export function ReviewsPage() {
  const [search, setSearch] = useState("");
  const averageRating = reviews.length
    ? reviews.reduce((total, review) => total + review.score, 0) / reviews.length
    : 0;
  const visibleReviews = reviews.filter((review) =>
    matchesSearch(search, [
      review.missionId,
      review.shipper,
      review.carrier,
      review.origin,
      review.destination,
      review.comment,
    ]),
  );

  return (
    <>
      <PageHeader
        breadcrumb={["Utilisateurs", "Avis"]}
        title="Avis"
        description="Évaluations des transporteurs laissées par les chargeurs après leurs missions"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Avis reçus" value={formatNumber(reviews.length)} icon="users" subtext="Évaluations des chargeurs" />
        <StatCard
          label="Note moyenne"
          value={`${averageRating.toFixed(1).replace(".", ",")} / 5`}
          icon="shield"
          subtext="Sur l'ensemble des avis"
        />
        <StatCard
          label="Avis 5 étoiles"
          value={formatNumber(reviews.filter((review) => review.score === 5).length)}
          icon="gift"
          subtext="Missions très bien évaluées"
        />
      </div>

      <div className="rounded-card border border-line bg-surface p-3 shadow-card sm:p-4">
        <SearchInput value={search} onChange={setSearch} placeholder="Chargeur, transporteur, trajet..." />
      </div>

      <section className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
          <h2 className="text-sm font-bold text-ink">Avis laissés</h2>
          <span className="text-xs text-muted">{formatNumber(visibleReviews.length)} avis</span>
        </div>

        {visibleReviews.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">Aucun avis pour cette recherche.</p>
        ) : (
          <ul className="divide-y divide-line-subtle">
            {visibleReviews.map((review) => (
              <li key={review.id} className="space-y-3 p-4 sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Chargeur</p>
                    <p className="text-sm font-bold text-ink">{review.shipper}</p>
                    <p className="mt-1 text-xs text-ink">
                      <span className="font-semibold">Transporteur :</span> {review.carrier}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-bold text-warning" aria-label={`Note de ${review.score} sur 5`}>
                      {"★".repeat(review.score)}
                      <span className="ml-1 text-xs text-ink">{review.score} / 5</span>
                    </p>
                    <p className="mt-1 text-[11px] text-muted">{review.timestamp}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span className="font-bold text-ink">{review.missionId}</span>
                  <span className="text-muted">
                    {review.origin} <span className="text-accent">→</span> {review.destination}
                  </span>
                </div>
                <p className="rounded-xl border border-line-subtle bg-sand/40 px-3 py-2 text-sm text-muted">
                  {review.comment}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
