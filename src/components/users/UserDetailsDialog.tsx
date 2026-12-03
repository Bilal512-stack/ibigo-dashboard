"use client";

import { DetailsDialog, type DetailGroup } from "@/components/ui/DetailsDialog";
import { StatusPill } from "@/components/ui/StatusPill";
import { VERIFICATION_META } from "@/lib/constants";
import { cargoAnnouncements, missions, truckAnnouncements } from "@/lib/mock-data/operations";
import { reviews } from "@/lib/mock-data/reviews";
import type { Announcement, Carrier, Mission, Review, Shipper } from "@/types";

type Actor =
  | { type: "shipper"; user: Shipper }
  | { type: "carrier"; user: Carrier };

function MissionList({ items }: { items: Mission[] }) {
  if (items.length === 0) {
    return <p className="text-xs text-muted">Aucune mission enregistrée pour cet acteur.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((mission) => (
        <li key={mission.id} className="rounded-lg border border-line bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-ink">{mission.id}</span>
            <StatusPill label={mission.status} tone={mission.statusTone} size="sm" />
          </div>
          <p className="mt-2 font-semibold text-ink">{mission.cargo}</p>
          <p className="mt-1 text-xs text-muted">
            {mission.origin} <span className="text-accent">→</span> {mission.destination}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
            <span>Accord : {mission.agreedDate}</span>
            <span>{mission.status === "En cours" ? "Mission en cours" : `Clôture : ${mission.closedDate}`}</span>
            <span>{mission.tokensUsed} jetons</span>
            {mission.rating !== undefined && <span>Note : {mission.rating} / 5</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

function AnnouncementList({ items, emptyLabel }: { items: Announcement[]; emptyLabel: string }) {
  if (items.length === 0) {
    return <p className="text-xs text-muted">{emptyLabel}</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((announcement) => (
        <li key={announcement.id} className="rounded-lg border border-line bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-ink">{announcement.id} · {announcement.type}</span>
            <StatusPill label={announcement.status} tone={announcement.statusTone} size="sm" />
          </div>
          <p className="mt-2 font-semibold text-ink">{announcement.tonnage}</p>
          <p className="mt-1 text-xs text-ink">
            {announcement.origin} <span className="text-accent">→</span> {announcement.destination}
            <span className="text-muted"> · {announcement.distance}</span>
          </p>
          <p className="mt-1 break-words text-xs text-muted">{announcement.details}</p>
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
            <span>{announcement.via}</span>
            <span>Publié : {announcement.createdDate}</span>
            <span>{announcement.expiry}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

function ReviewList({ items, actorType }: { items: Review[]; actorType: Actor["type"] }) {
  if (items.length === 0) {
    return <p className="text-xs text-muted">Aucun avis mocké pour cet acteur.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((review) => (
        <li key={review.id} className="rounded-lg border border-line bg-surface p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-bold text-ink">{actorType === "carrier" ? review.shipper : review.carrier}</p>
              <p className="mt-0.5 text-[11px] text-muted">{review.missionId} · {review.timestamp}</p>
            </div>
            <span className="shrink-0 font-bold text-warning" aria-label={`Note de ${review.score} sur 5`}>
              {"★".repeat(review.score)} <span className="text-xs text-ink">{review.score} / 5</span>
            </span>
          </div>
          <p className="mt-2 text-xs text-ink">
            {review.origin} <span className="text-accent">→</span> {review.destination}
          </p>
          <p className="mt-2 break-words text-xs text-muted">{review.comment}</p>
        </li>
      ))}
    </ul>
  );
}

function carrierGroups(
  user: Carrier,
  actorMissions: Mission[],
  actorAnnouncements: Announcement[],
  actorReviews: Review[],
): DetailGroup[] {
  const verification = VERIFICATION_META[user.verification];
  const averageRating = actorReviews.length
    ? actorReviews.reduce((total, review) => total + review.score, 0) / actorReviews.length
    : null;

  return [
    {
      title: "Profil",
      rows: [
        { label: "Identifiant", value: user.id },
        { label: "Nom", value: user.name },
        { label: "Entreprise", value: user.company },
        { label: "Type", value: user.kind },
        { label: "Contact", value: <a href={`tel:${user.phone}`} className="text-accent hover:underline">{user.phone}</a> },
        { label: "Pays et zone", value: `${user.countryFlag} ${user.countryLabel} · ${user.country}` },
      ],
    },
    {
      title: "Compte et vérification",
      rows: [
        { label: "Vérification", value: <StatusPill label={verification.label} tone={verification.tone} size="sm" /> },
        { label: "Dossier soumis", value: user.submissionDate },
        { label: "Camions dans la flotte", value: String(user.trucks) },
        { label: "Jetons", value: `${user.tokensAvailable} disponibles · ${user.tokensReserved} réservés` },
        {
          label: "Documents",
          fullWidth: true,
          value: (
            <ul className="space-y-1.5">
              {user.documents.map((document) => (
                <li key={document.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3 py-2">
                  <span className="break-words text-xs text-ink">{document.name}</span>
                  <StatusPill
                    label={document.alert ? "À corriger" : document.verified ? "Vérifié" : "À vérifier"}
                    tone={document.alert ? "danger" : document.verified ? "success" : "warning"}
                    size="sm"
                  />
                </li>
              ))}
            </ul>
          ),
        },
      ],
    },
    {
      title: "Annonces de camions",
      rows: [
        { label: "Annonces détaillées dans les mocks", value: String(actorAnnouncements.length) },
        {
          label: "Détail des annonces",
          fullWidth: true,
          value: <AnnouncementList items={actorAnnouncements} emptyLabel="Aucune annonce détaillée dans les mocks." />,
        },
      ],
    },
    {
      title: "Missions",
      rows: [
        { label: "Total", value: String(actorMissions.length) },
        { label: "En cours", value: String(actorMissions.filter((mission) => mission.status === "En cours").length) },
        { label: "Livrées", value: String(actorMissions.filter((mission) => mission.status === "Livrée").length) },
        { label: "Avis en attente", value: String(actorMissions.filter((mission) => mission.status === "Avis en attente").length) },
        { label: "Rompues", value: String(actorMissions.filter((mission) => mission.status === "Rompue").length) },
        {
          label: "Historique",
          fullWidth: true,
          value: <MissionList items={actorMissions} />,
        },
      ],
    },
    {
      title: "Avis reçus",
      rows: [
        { label: "Total", value: String(actorReviews.length) },
        {
          label: "Note moyenne",
          value: averageRating === null ? "Aucune note" : `${averageRating.toFixed(1).replace(".", ",")} / 5`,
        },
        { label: "Avis", fullWidth: true, value: <ReviewList items={actorReviews} actorType="carrier" /> },
      ],
    },
  ];
}

function shipperGroups(
  user: Shipper,
  actorMissions: Mission[],
  actorAnnouncements: Announcement[],
  actorReviews: Review[],
): DetailGroup[] {
  const averageRating = actorReviews.length
    ? actorReviews.reduce((total, review) => total + review.score, 0) / actorReviews.length
    : null;

  return [
    {
      title: "Profil",
      rows: [
        { label: "Identifiant", value: user.id },
        { label: "Nom", value: user.name },
        { label: "Entreprise", value: user.company },
        { label: "Segment", value: user.segment },
        { label: "Contact", value: <a href={`tel:${user.phone}`} className="text-accent hover:underline">{user.phone}</a> },
        { label: "Pays et zone", value: `${user.countryFlag} ${user.countryLabel} · ${user.country}` },
        { label: "Inscription", value: user.joinedDate },
        { label: "Dernière activité", value: user.lastActivity },
      ],
    },
    {
      title: "Compte et cargaisons",
      rows: [
        { label: "Jetons", value: `${user.tokensAvailable} disponibles · ${user.tokensReserved} réservés` },
        { label: "Cargaisons publiées", value: String(user.cargosPublished) },
        { label: "Cargaisons actives", value: String(user.cargosActive) },
        {
          label: "Détail des annonces présentes dans les mocks",
          fullWidth: true,
          value: (
            <AnnouncementList
              items={actorAnnouncements}
              emptyLabel="Aucune annonce détaillée reliée à ce chargeur dans les mocks."
            />
          ),
        },
      ],
    },
    {
      title: "Missions",
      rows: [
        { label: "Total", value: String(actorMissions.length) },
        { label: "En cours", value: String(actorMissions.filter((mission) => mission.status === "En cours").length) },
        { label: "Livrées", value: String(actorMissions.filter((mission) => mission.status === "Livrée").length) },
        { label: "Avis en attente", value: String(actorMissions.filter((mission) => mission.status === "Avis en attente").length) },
        { label: "Rompues", value: String(actorMissions.filter((mission) => mission.status === "Rompue").length) },
        {
          label: "Historique",
          fullWidth: true,
          value: <MissionList items={actorMissions} />,
        },
      ],
    },
    {
      title: "Avis laissés",
      rows: [
        { label: "Total", value: String(actorReviews.length) },
        {
          label: "Note moyenne donnée",
          value: averageRating === null ? "Aucune note" : `${averageRating.toFixed(1).replace(".", ",")} / 5`,
        },
        { label: "Avis", fullWidth: true, value: <ReviewList items={actorReviews} actorType="shipper" /> },
      ],
    },
  ];
}

export function UserDetailsDialog({ actor, onClose }: { actor: Actor; onClose: () => void }) {
  const actorMissions = missions.filter((mission) =>
    actor.type === "carrier" ? mission.carrier === actor.user.name : mission.shipper === actor.user.company,
  );
  const actorAnnouncements = actor.type === "carrier"
    ? truckAnnouncements.filter((announcement) => announcement.owner === actor.user.name)
    : cargoAnnouncements.filter((announcement) =>
        announcement.owner === actor.user.name || announcement.owner === actor.user.company,
      );
  const actorReviews = reviews.filter((review) =>
    actor.type === "carrier" ? review.carrier === actor.user.name : review.shipper === actor.user.company,
  );
  const activeMissions = actorMissions.filter((mission) => mission.status === "En cours");
  const groups = actor.type === "carrier"
    ? carrierGroups(actor.user, actorMissions, actorAnnouncements, actorReviews)
    : shipperGroups(actor.user, actorMissions, actorAnnouncements, actorReviews);

  return (
    <DetailsDialog
      title={actor.user.name}
      subtitle={actor.user.company}
      status={activeMissions.length ? { label: "En mission", tone: "info" } : { label: "Pas en mission", tone: "neutral" }}
      groups={groups}
      onClose={onClose}
    />
  );
}
