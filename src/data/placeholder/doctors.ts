import type { Doctor, DoctorBranch } from "../types";

const placeholder = {
  photoUrl: null,
  type: "doctor" as const,
  isPublished: true,
  isPlaceholder: true,
};

// PLACEHOLDER: replaced by the doctors and doctor_branches tables in Phase 5.
// Names, qualifications and branch assignments are invented until the client supplies them.
export const doctors: Doctor[] = [
  {
    id: "placeholder-doctor-1",
    name: "Doctor One",
    qualifications: "Qualification to be confirmed",
    specialization: "General dentistry",
    sortOrder: 1,
    ...placeholder,
  },
  {
    id: "placeholder-doctor-2",
    name: "Doctor Two",
    qualifications: "Qualification to be confirmed",
    specialization: "Orthodontics",
    sortOrder: 2,
    ...placeholder,
  },
  {
    id: "placeholder-doctor-3",
    name: "Doctor Three",
    qualifications: "Qualification to be confirmed",
    specialization: "Dental implants",
    sortOrder: 3,
    ...placeholder,
  },
  {
    id: "placeholder-doctor-4",
    name: "Doctor Four",
    qualifications: "Qualification to be confirmed",
    specialization: "Children's dentistry",
    sortOrder: 4,
    ...placeholder,
  },
];

export const doctorBranches: DoctorBranch[] = [
  { doctorId: "placeholder-doctor-1", branchId: "placeholder-kottayam" },
  { doctorId: "placeholder-doctor-1", branchId: "placeholder-kochi" },
  { doctorId: "placeholder-doctor-2", branchId: "placeholder-kochi" },
  { doctorId: "placeholder-doctor-3", branchId: "placeholder-kottayam" },
  { doctorId: "placeholder-doctor-4", branchId: "placeholder-kottayam" },
];
