// Nigerian states — mirrored from moveng-mobile/constants/index.ts
export const NIGERIAN_STATES = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

// Popular routes — mirrored from moveng-mobile/constants/index.ts
export const POPULAR_ROUTES = [
  { origin: "FCT", destination: "Lagos", icon: "🏛️" },
  { origin: "Lagos", destination: "Benin", icon: "🌴" },
  { origin: "Abuja", destination: "Kaduna", icon: "🏰" },
  { origin: "Abuja", destination: "Kano", icon: "🕌" },
  { origin: "Lagos", destination: "Ibadan", icon: "🏔️" },
  { origin: "Abuja", destination: "Jos", icon: "⛰️" },
  { origin: "Lagos", destination: "Enugu", icon: "🌿" },
];

// Features — mirrored from moveng-mobile onboarding slides
export const FEATURES = [
  {
    tag: "SEARCH & COMPARE",
    title: "Find the Best Trips Instantly",
    subtitle:
      "Compare prices, routes and schedules across dozens of transport agencies — all in one tap.",
    gradient: "from-[#00A86B] via-[#00C985] to-[#34D399]",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    icon: "Search",
  },
  {
    tag: "INTERSTATE CARPOOL",
    title: "Share Rides, Save More",
    subtitle:
      "Join verified carpool hosts for affordable interstate trips — or become a host and earn per seat.",
    gradient: "from-[#0D9488] via-[#14B8A6] to-[#5EEAD4]",
    iconBg: "bg-teal-500/10",
    iconColor: "text-teal-500",
    icon: "Car",
  },
  {
    tag: "SEAMLESS BOARDING",
    title: "QR Tickets, Zero Queues",
    subtitle:
      "Get instant digital tickets with QR codes. Board faster at terminals with real-time updates.",
    gradient: "from-[#1D4ED8] via-[#2563EB] to-[#60A5FA]",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-500",
    icon: "QrCode",
  },
  {
    tag: "PARCEL DELIVERY",
    title: "Ship Anything, Anywhere",
    subtitle:
      "Send parcels interstate with live tracking. Recipients get SMS notifications on arrival.",
    gradient: "from-[#C2410C] via-[#F97316] to-[#FDBA74]",
    iconBg: "bg-orange-500/10",
    iconColor: "text-orange-500",
    icon: "Package",
  },
  {
    tag: "BUSPADI MILES",
    title: "Travel More, Earn More",
    subtitle:
      "Every trip earns BusPadi Miles. Unlock free rebookings, upgrades, and exclusive perks.",
    gradient: "from-[#B45309] via-[#EAB308] to-[#FDE68A]",
    iconBg: "bg-yellow-500/10",
    iconColor: "text-yellow-500",
    icon: "Star",
  },
] as const;

// How it works steps
export const HOW_IT_WORKS = [
  {
    step: 1,
    title: "Search Your Route",
    description:
      "Pick your origin, destination, date, and number of passengers. We'll show you trips from multiple agencies.",
    icon: "MapPin",
  },
  {
    step: 2,
    title: "Book & Pay Instantly",
    description:
      "Choose your preferred seats, apply loyalty points or affiliate discounts, and pay securely via card or wallet.",
    icon: "CreditCard",
  },
  {
    step: 3,
    title: "Show QR & Board",
    description:
      "Get your digital QR ticket instantly. Just show it at the terminal — no paper, no queues.",
    icon: "ScanLine",
  },
] as const;

// Tier config — mirrored from moveng-mobile/constants/index.ts
export const TIER_CONFIG = {
  bronze: { label: "Bronze", color: "#CD7F32", threshold: 0 },
  silver: { label: "Silver", color: "#C0C0C0", threshold: 2000 },
  gold: { label: "Gold", color: "#EAB308", threshold: 5000 },
  platinum: { label: "Platinum", color: "#6366F1", threshold: 10000 },
};

// API base URL
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://192.168.1.203:5002/api";

// Social links (dummy for now)
export const SOCIAL_LINKS = {
  twitter: "https://twitter.com/moveng_ng",
  instagram: "https://instagram.com/moveng_ng",
  linkedin: "https://linkedin.com/company/moveng",
};
