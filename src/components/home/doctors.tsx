"use client";

import Image from "next/image";
import { useState } from "react";
import { Section } from "@/components/ui/section";
import { cn } from "@/lib/cn";
import type { Branch, DoctorWithBranches } from "@/data/types";

type DoctorsProps = { doctors: DoctorWithBranches[]; branches: Branch[] };

const ALL = "all";

// Hidden when there are no published doctors.
export function Doctors({ doctors, branches }: DoctorsProps) {
  const [selected, setSelected] = useState(ALL);

  if (doctors.length === 0) return null;

  const visible =
    selected === ALL
      ? doctors
      : doctors.filter((doctor) => doctor.branchIds.includes(selected));
  const branchName = (id: string) =>
    branches.find((branch) => branch.id === id)?.name;

  return (
    <Section id="doctors" tone="cloud" className="scroll-mt-16">
      <h2 className="text-3xl sm:text-4xl">Meet Our Team</h2>

      <div
        role="group"
        aria-label="Filter doctors by branch"
        className="mt-8 flex flex-wrap gap-2"
      >
        {[{ id: ALL, name: "All branches" }, ...branches].map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected === option.id}
            onClick={() => setSelected(option.id)}
            className={cn(
              "min-h-11 max-w-full rounded-full border border-navy px-5 py-2 wrap-anywhere text-sm font-medium transition-colors",
              selected === option.id ? "bg-navy text-cloud" : "hover:bg-tint",
            )}
          >
            {option.name}
          </button>
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        Showing {visible.length} {visible.length === 1 ? "doctor" : "doctors"}
      </p>

      {visible.length === 0 ? (
        <p className="mt-10 text-lg text-navy/80">
          No doctors are listed for this branch yet.
        </p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((doctor) => (
            <li key={doctor.id}>
              <div className="h-full min-w-0 overflow-hidden rounded-card bg-surface shadow-card">
                {doctor.photoUrl ? (
                  <div className="relative aspect-[4/5] bg-gradient-to-b from-tint to-tint-strong">
                    <Image
                      src={doctor.photoUrl}
                      alt={doctor.name}
                      fill
                      sizes="(min-width: 1024px) 18rem, (min-width: 640px) 45vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex aspect-[4/5] items-center justify-center bg-gradient-to-b from-tint to-tint-strong p-4 text-5xl font-semibold text-accent/75"
                  >
                    {doctor.name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 p-5 wrap-anywhere sm:p-6">
                  <h3 className="text-2xl">{doctor.name}</h3>
                  <p className="mt-1 text-sm text-navy/80">
                    {doctor.qualifications}
                  </p>
                  <p className="mt-2">{doctor.specialization}</p>
                  <p className="mt-3 text-sm text-navy/80">
                    {doctor.branchIds
                      .map(branchName)
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
