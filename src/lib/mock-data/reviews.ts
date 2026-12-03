import type { Review } from "@/types";

export const reviews: Review[] = [
  {
    id: "REV-001",
    missionId: "#MISSION-9120",
    timestamp: "07 Nov 2026",
    shipper: "Socatraf BTP & Logistique",
    carrier: "Mahamat Idriss Al-Hadj",
    origin: "Bangui",
    destination: "N'Djamena",
    score: 5,
    comment: "Livraison rapide et très bonne communication tout au long du trajet.",
  },
  {
    id: "REV-002",
    missionId: "#MISSION-9104",
    timestamp: "06 Nov 2026",
    shipper: "CotonTchad Agro",
    carrier: "Brahim Oumar",
    origin: "Sarh",
    destination: "Douala",
    score: 4,
    comment: "Transport sérieux, marchandise livrée en bon état.",
  },
  {
    id: "REV-003",
    missionId: "#MISSION-9061",
    timestamp: "26 Oct 2026",
    shipper: "Centrafrique Construction",
    carrier: "Jean-Paul Ndoum",
    origin: "Douala",
    destination: "Bangui",
    score: 4,
    comment: "Bonne prestation. Le suivi du trajet pourrait être amélioré.",
  },
];
