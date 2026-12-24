"use client";

import {
  CalendarCheck,
  CircleCheck,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { submitAppointment } from "@/app/(public)/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/field";
import { ConsentCheckbox } from "@/components/home/consent-checkbox";
import { useHydrated } from "@/lib/use-hydrated";
import { Section } from "@/components/ui/section";
import { telHref, whatsappHref } from "@/data";
import type { Branch } from "@/data/types";
import {
  CONSENT_TEXT,
  timeSlots,
  todayISO,
  validateAppointment,
} from "@/lib/appointment-schema";

// Only the fields the form needs, so any service record fits.
type ServiceOption = { id: string; title: string; slug?: string };

type AppointmentFormProps = {
  branches: Branch[];
  // Omitted until services are wired in; the treatment field only shows when there are some.
  services?: ServiceOption[];
  servicesByBranch?: Record<string, ServiceOption[]>;
  // Digits or a formatted number; adds a WhatsApp option beside the phone number.
  whatsappNumber?: string;
  initialBranchId?: string;
  initialServiceId?: string;
  initialReason?: string;
  initialDate?: string;
};

type Errors = Record<string, string>;
type Submitted = { name: string; details: string[] };

const steps = [
  "Send your request. It takes about a minute.",
  "We call you to confirm a time that suits you.",
  "Visit your chosen branch.",
];

function formatDate(iso: string) {
  return new Date(`${iso}T00:00`).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function AppointmentForm({
  branches,
  services = [],
  servicesByBranch,
  whatsappNumber,
  initialBranchId = "",
  initialServiceId = "",
  initialReason = "",
  initialDate = todayISO(),
}: AppointmentFormProps) {
  const hydrated = useHydrated();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [pending, startTransition] = useTransition();

  // Links from a branch page, a treatment page or the help cards arrive with the choice made.
  const [branchId, setBranchId] = useState(initialBranchId);
  const optionsFor = (branch: string) =>
    branch && servicesByBranch ? (servicesByBranch[branch] ?? []) : services;
  const [serviceId, setServiceId] = useState(() =>
    optionsFor(initialBranchId).some(
      (service) => service.id === initialServiceId,
    )
      ? initialServiceId
      : "",
  );
  const [treatmentNotice, setTreatmentNotice] = useState("");
  const availableServices = optionsFor(branchId);

  function changeBranch(nextBranch: string) {
    setBranchId(nextBranch);
    if (
      serviceId &&
      !optionsFor(nextBranch).some((service) => service.id === serviceId)
    ) {
      setServiceId("");
      setTreatmentNotice(
        "The previously selected treatment is not offered at this branch. Please choose another treatment or leave it unspecified.",
      );
    } else setTreatmentNotice("");
  }
  const reason = initialReason.slice(0, 60);

  // Move focus to the first invalid field, or to the success message.
  useEffect(() => {
    if (attempt === 0) return;
    if (submitted !== null) {
      successRef.current?.focus();
      return;
    }
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [attempt, submitted, errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || submitting.current || pending) return;
    setServerError(null);
    const values = Object.fromEntries(
      new FormData(event.currentTarget),
    ) as Record<string, string>;
    const result = validateAppointment(values);
    setAttempt((count) => count + 1);
    if (!result.ok) {
      setErrors(result.errors);
      setSubmitted(null);
      return;
    }
    setErrors({});
    setServerError(null);
    const formData = new FormData(event.currentTarget);
    const details = [
      branches.find((branch) => branch.id === values.branchId)?.name,
      services.find((service) => service.id === values.serviceId)?.title,
      values.preferredDate ? formatDate(values.preferredDate) : undefined,
      timeSlots.find((slot) => slot.value === values.preferredTime)?.label,
    ].filter((item): item is string => Boolean(item));
    submitting.current = true;
    startTransition(async () => {
      try {
        const response = await submitAppointment({}, formData);
        setAttempt((count) => count + 1);
        if (response.ok) {
          setSubmitted({ name: response.name ?? result.data.name, details });
          return;
        }
        setErrors(response.fieldErrors ?? {});
        setServerError(response.error ?? null);
        setSubmitted(null);
      } catch {
        setAttempt((count) => count + 1);
        setServerError(
          "We could not confirm your request. Please contact the clinic before submitting again.",
        );
        setSubmitted(null);
      } finally {
        submitting.current = false;
      }
    });
  }

  const selected = branches.find((branch) => branch.id === branchId);
  const fallbackPhone = branches[0]?.phones[0];
  const contactPhone = selected?.phones[0] ?? fallbackPhone;

  return (
    <Section id="appointment" tone="cloud" className="pt-12 sm:pt-16">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/" className="underline underline-offset-4">
          Home
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span>Book an appointment</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h1 className="text-4xl sm:text-5xl">Book an appointment</h1>
          <p className="mt-4 max-w-prose text-lg text-navy/80">
            Tell us when suits you and we will confirm by phone.
          </p>

          <ol className="mt-8 grid gap-4">
            {steps.map((step, index) => (
              <li key={step} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy font-medium text-cloud"
                >
                  {index + 1}
                </span>
                <span className="pt-1.5">{step}</span>
              </li>
            ))}
          </ol>

          <div className="mt-8 rounded-card bg-tint p-6">
            {selected ? (
              <>
                <p className="flex items-center gap-2 font-medium">
                  <MapPin aria-hidden="true" className="size-5" />
                  {selected.name}
                </p>
                <p className="mt-2 text-navy/80">{selected.address}</p>
                {selected.openingHours.length > 0 && (
                  <dl className="mt-3 text-sm text-navy/80">
                    {selected.openingHours.map((row) => (
                      <div key={row.days}>
                        <dt className="inline font-medium">{row.days}: </dt>
                        <dd className="inline">{row.hours}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </>
            ) : (
              <p className="flex items-center gap-2 text-navy/80">
                <MapPin aria-hidden="true" className="size-5 shrink-0" />
                Choose a branch to see its address and opening hours.
              </p>
            )}
            {contactPhone && (
              <div className="mt-5 border-t border-navy/10 pt-5">
                <p className="text-sm font-medium">
                  Prefer to talk? Call or message us.
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <ButtonLink href={telHref(contactPhone)} variant="outline">
                    <Phone aria-hidden="true" className="size-4" />
                    {contactPhone}
                  </ButtonLink>
                  {whatsappNumber && (
                    <ButtonLink
                      href={whatsappHref(whatsappNumber)}
                      variant="soft"
                    >
                      <MessageCircle aria-hidden="true" className="size-4" />
                      WhatsApp
                    </ButtonLink>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {submitted !== null ? (
          <div
            ref={successRef}
            tabIndex={-1}
            role="status"
            className="self-start rounded-card bg-surface p-8 shadow-card sm:p-10"
          >
            <CircleCheck aria-hidden="true" className="size-12 text-navy" />
            <h2 className="mt-4 text-3xl">Thank you, {submitted.name}</h2>
            <p className="mt-3 text-navy/80">
              We have received your request and will call you to confirm your
              visit.
            </p>
            {submitted.details.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {submitted.details.map((detail) => (
                  <li
                    key={detail}
                    className="rounded-full bg-tint px-4 py-1.5 text-sm"
                  >
                    {detail}
                  </li>
                ))}
              </ul>
            )}
            {contactPhone && (
              <p className="mt-5">
                Need to change something? Call{" "}
                <a
                  href={telHref(contactPhone)}
                  className="underline underline-offset-4"
                >
                  {contactPhone}
                </a>
              </p>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/">Back to home</ButtonLink>
              <Button
                variant="outline"
                onClick={() => {
                  setSubmitted(null);
                  setServerError(null);
                  setBranchId("");
                  setServiceId("");
                  setTreatmentNotice("");
                  setAttempt(0);
                }}
              >
                Fill in another request
              </Button>
            </div>
          </div>
        ) : (
          <Card className="self-start">
            <form
              ref={formRef}
              onSubmit={onSubmit}
              method="post"
              noValidate
              className="grid gap-5 sm:grid-cols-2"
            >
              <h2 className="text-2xl sm:col-span-2">Your details</h2>
              <Input
                label="Full name"
                name="name"
                autoComplete="name"
                required
                error={errors.name}
                className="sm:col-span-2"
              />
              <Input
                label="Phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                error={errors.phone}
              />
              <Input
                label="Email (optional)"
                name="email"
                type="email"
                autoComplete="email"
                error={errors.email}
              />

              <h2 className="mt-3 flex items-center gap-2 text-2xl sm:col-span-2">
                <CalendarCheck aria-hidden="true" className="size-6" />
                Your visit
              </h2>
              <Select
                label="Branch"
                name="branchId"
                value={branchId}
                onChange={(event) => changeBranch(event.target.value)}
                required
                error={errors.branchId}
              >
                <option value="">Choose a branch</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </Select>
              {services.length > 0 ? (
                <div>
                  <Select
                    label="Treatment (optional)"
                    name="serviceId"
                    value={serviceId}
                    onChange={(event) => {
                      setServiceId(event.target.value);
                      setTreatmentNotice("");
                    }}
                    error={errors.serviceId}
                  >
                    <option value="">Not sure yet</option>
                    {availableServices.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.title}
                      </option>
                    ))}
                  </Select>
                  {treatmentNotice && (
                    <p role="status" className="mt-2 text-sm text-navy/80">
                      {treatmentNotice}
                    </p>
                  )}
                </div>
              ) : (
                <input type="hidden" name="serviceId" value="" />
              )}
              <Input
                label="Preferred date (optional)"
                name="preferredDate"
                type="date"
                min={hydrated ? todayISO() : initialDate}
                error={errors.preferredDate}
              />
              <Select
                label="Preferred time (optional)"
                name="preferredTime"
                defaultValue=""
                error={errors.preferredTime}
              >
                <option value="">Any time</option>
                {timeSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </Select>
              <Textarea
                label="Message (optional)"
                name="message"
                defaultValue={reason ? `Reason for visit: ${reason}` : ""}
                error={errors.message}
                className="sm:col-span-2"
              />
              {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
              <div aria-hidden="true" className="absolute -left-[9999px]">
                <label>
                  Website
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>
              <ConsentCheckbox
                text={CONSENT_TEXT}
                error={errors.consent}
                className="sm:col-span-2"
              />
              {serverError && (
                <p role="alert" className="text-danger sm:col-span-2">
                  {serverError}
                  {fallbackPhone && (
                    <>
                      {" "}
                      <a
                        href={telHref(fallbackPhone)}
                        className="underline underline-offset-4"
                      >
                        {fallbackPhone}
                      </a>
                    </>
                  )}
                </p>
              )}
              <div className="sm:col-span-2">
                <noscript>
                  <p className="mb-3 text-sm">
                    Enable JavaScript to send an appointment request, or contact
                    the clinic using the phone number above.
                  </p>
                </noscript>
                <Button
                  type="submit"
                  size="lg"
                  disabled={!hydrated || pending}
                  className="w-full sm:w-auto"
                >
                  {pending ? "Sending…" : "Request appointment"}
                </Button>
                <p className="mt-3 text-sm text-navy/70">
                  This is a request, not a confirmed booking. We will call to
                  confirm.
                </p>
              </div>
            </form>
          </Card>
        )}
      </div>
    </Section>
  );
}
