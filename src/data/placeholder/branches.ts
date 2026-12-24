import type { Branch } from "../types";

const hours = [
  { days: "Monday to Saturday", hours: "10:00 am to 7:30 pm" },
  { days: "Sunday", hours: "By appointment" },
];

// PLACEHOLDER: replaced by the branches table in Phase 5.
// Addresses come from the current site; phone numbers and map links are fake until confirmed.
export const branches: Branch[] = [
  {
    id: "placeholder-kottayam",
    name: "Kottayam",
    slug: "kottayam",
    address: "Kaipuzha, near Town Hall, Kottayam 686001",
    phones: ["+91 00000 00001"],
    email: "kottayam@example.com",
    mapUrl: "https://maps.google.com/",
    openingHours: hours,
    photoUrls: [],
    isPublished: true,
    sortOrder: 1,
    isPlaceholder: true,
  },
  {
    id: "placeholder-kochi",
    name: "Kochi",
    slug: "kochi",
    address: "Gold Souk Grande, Kakkanad, Kochi 682030",
    phones: ["+91 00000 00002"],
    email: "kochi@example.com",
    mapUrl: "https://maps.google.com/",
    openingHours: hours,
    photoUrls: [],
    isPublished: true,
    sortOrder: 2,
    isPlaceholder: true,
  },
];
