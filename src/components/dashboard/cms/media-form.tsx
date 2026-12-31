"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveMedia } from "@/app/dashboard/(shell)/gallery/actions";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/field";
import type { CmsState } from "@/lib/cms/types";
import { CheckboxField } from "./checkbox-field";
import { FormMessages } from "./form-messages";
import { MediaField } from "./media-field";
import { SubmitButton } from "./submit-button";
import { valueOf } from "./values";

export type MediaValues = {
  id: string;
  type: "image" | "video";
  url: string | null;
  category: string;
  caption: string;
  branchId: string;
  isPublished: boolean;
};

export const emptyMedia: MediaValues = {
  id: "",
  type: "image",
  url: null,
  category: "",
  caption: "",
  branchId: "",
  isPublished: true,
};

export function MediaForm({
  saved,
  branches,
  categories,
}: {
  saved: MediaValues;
  branches: { id: string; label: string }[];
  categories: string[];
}) {
  const [state, action] = useActionState<CmsState, FormData>(saveMedia, {});
  const e = state.fieldErrors ?? {};
  const [type, setType] = useState<"image" | "video">(saved.type);
  const editing = Boolean(saved.id);

  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <input type="hidden" name="id" value={saved.id} />
      <Card className="flex flex-col gap-5">
        {editing ? (
          <>
            <input type="hidden" name="type" value={saved.type} />
            <p className="text-sm">
              Type:{" "}
              <strong>{saved.type === "image" ? "Image" : "Video"}</strong>
            </p>
          </>
        ) : (
          <Select
            label="Type"
            name="type"
            value={type}
            onChange={(event) =>
              setType(event.target.value === "video" ? "video" : "image")
            }
            error={e.type}
          >
            <option value="image">Image</option>
            <option value="video">Video</option>
          </Select>
        )}
        <MediaField
          key={type}
          result={state}
          name="file"
          label={type === "video" ? "Video" : "Image"}
          kind={type}
          currentUrl={saved.url}
          allowLink
          multiple={!editing}
          error={e.file}
        />
        {!editing && (
          <p className="text-sm text-navy/70">
            Choose the type first, then add the files. You can pick several at
            once (up to 20); each is added as its own item with the details
            below.
          </p>
        )}
        <Input
          label="Category"
          name="category"
          list="gallery-categories"
          defaultValue={valueOf(state, "category", saved.category)}
          error={e.category}
          hint="Visitors can filter the gallery by category."
        />
        <datalist id="gallery-categories">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <Input
          label="Caption"
          name="caption"
          defaultValue={valueOf(state, "caption", saved.caption)}
          error={e.caption}
        />
        <Select
          label="Branch (optional)"
          name="branchId"
          defaultValue={valueOf(state, "branchId", saved.branchId)}
          error={e.branchId}
        >
          <option value="">Not tied to a branch</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </Select>
      </Card>

      <Card>
        <CheckboxField
          name="isPublished"
          label="Show on the website"
          hint="Leave unticked to keep it as a draft."
          defaultChecked={
            state.values ? state.values.isPublished === "on" : saved.isPublished
          }
        />
      </Card>

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-cloud/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <SubmitButton>
          {editing ? "Save changes" : "Add to gallery"}
        </SubmitButton>
        <Link
          href="/dashboard/gallery"
          className={buttonStyles({ variant: "outline" })}
        >
          Back to gallery
        </Link>
        <FormMessages state={state} />
      </div>
    </form>
  );
}
