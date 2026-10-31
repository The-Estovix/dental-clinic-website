import { notFound } from "next/navigation";
import { z } from "zod";
import { PERSON_LABELS, type PersonType } from "@/lib/cms/people-schema";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "../page-header";
import { ManagedList } from "./managed-list";
import { PersonForm, emptyPerson } from "./person-form";

// Shared bodies for the doctors and staff pages. Each page calls requireAdmin() before rendering these.

async function branchOptions() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("branches")
    .select("id, name")
    .order("sort_order");
  return (data ?? []).map((b) => ({ id: b.id, label: b.name }));
}

export async function PersonListPage({ type }: { type: PersonType }) {
  const labels = PERSON_LABELS[type];
  const supabase = await createClient();
  const { data } = await supabase
    .from("doctors")
    .select("id, name, specialization, photo_url, is_published")
    .eq("type", type)
    .order("sort_order")
    .order("created_at");

  return (
    <ManagedList
      title={labels.plural}
      description={
        type === "doctor"
          ? "Profiles, photos and the branches each doctor works at."
          : "Team members who are not doctors. They are not shown on the homepage."
      }
      table="doctors"
      basePath={labels.path}
      addLabel={`Add ${labels.singular}`}
      emptyTitle={`No ${labels.plural.toLowerCase()} yet`}
      emptyDescription={`Add the first ${labels.singular} to get started.`}
      items={(data ?? []).map((d) => ({
        id: d.id,
        title: d.name,
        subtitle: d.specialization,
        thumbnailUrl: d.photo_url,
        visible: d.is_published,
      }))}
    />
  );
}

export async function PersonNewPage({ type }: { type: PersonType }) {
  const labels = PERSON_LABELS[type];
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Add ${labels.singular}`} />
      <PersonForm
        type={type}
        saved={emptyPerson}
        branches={await branchOptions()}
      />
    </div>
  );
}

export async function PersonEditPage({
  type,
  id,
}: {
  type: PersonType;
  id: string;
}) {
  if (!z.uuid().safeParse(id).success) notFound();
  const supabase = await createClient();
  const [{ data: person }, { data: links }, branches] = await Promise.all([
    supabase
      .from("doctors")
      .select("*")
      .eq("id", id)
      .eq("type", type)
      .maybeSingle(),
    supabase.from("doctor_branches").select("branch_id").eq("doctor_id", id),
    branchOptions(),
  ]);
  if (!person) notFound();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={`Edit ${person.name}`} />
      <PersonForm
        type={type}
        saved={{
          id: person.id,
          name: person.name,
          qualifications: person.qualifications,
          specialization: person.specialization,
          bio: person.bio,
          photoUrl: person.photo_url,
          isPublished: person.is_published,
          branchIds: (links ?? []).map((l) => l.branch_id),
        }}
        branches={branches}
      />
    </div>
  );
}
