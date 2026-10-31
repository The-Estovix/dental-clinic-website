"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { submitAppointment } from "@/app/(public)/actions";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { ConsentCheckbox } from "@/components/home/consent-checkbox";
import { Section } from "@/components/ui/section";
import { telHref } from "@/data";
import type { Branch } from "@/data/types";
import {
  CONSENT_TEXT,
  timeSlots,
  todayISO,
  validateAppointment,
} from "@/lib/appointment-schema";

// Only the fields the form needs, so any service record fits.
type ServiceOption = { id: string; title: string };

type AppointmentFormProps = {
  branches: Branch[];
  // Omitted until services are wired in; the treatment field only shows when there are some.
  services?: ServiceOption[];
};

type Errors = Record<string, string>;

export function AppointmentForm({
  branches,
  services = [],
}: AppointmentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [pending, startTransition] = useTransition();

  // Move focus to the first invalid field, or to the success message.
  useEffect(() => {
    if (attempt === 0) return;
    if (submittedName !== null) {
      successRef.current?.focus();
      return;
    }
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [attempt, submittedName, errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(
      new FormData(event.currentTarget),
    ) as Record<string, string>;
    const result = validateAppointment(values);
    setAttempt((count) => count + 1);
    if (!result.ok) {
      setErrors(result.errors);
      setSubmittedName(null);
      return;
    }
    setErrors({});
    setServerError(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      const response = await submitAppointment({}, formData);
      setAttempt((count) => count + 1);
      if (response.ok) {
        setSubmittedName(response.name ?? result.data.name);
        return;
      }
      setErrors(response.fieldErrors ?? {});
      setServerError(response.error ?? null);
      setSubmittedName(null);
    });
  }

  const fallbackPhone = branches[0]?.phones[0];

  return (
    <Section id="appointment" tone="white" className="scroll-mt-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="text-4xl sm:text-5xl">Book an appointment</h2>
          <p className="mt-4 max-w-prose text-lg text-navy/80">
            Tell us when suits you and we will confirm by phone.
          </p>
        </div>

        {submittedName !== null ? (
          <div
            ref={successRef}
            tabIndex={-1}
            role="status"
            className="rounded-card bg-ice p-8"
          >
            <h3 className="text-3xl">Thank you, {submittedName}</h3>
            <p className="mt-3 text-navy/80">
              We have received your request and will call you to confirm your
              visit.
            </p>
            {fallbackPhone && (
              <p className="mt-3">
                <a
                  href={telHref(fallbackPhone)}
                  className="underline underline-offset-4"
                >
                  {fallbackPhone}
                </a>
              </p>
            )}
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setSubmittedName(null);
                setServerError(null);
                setAttempt(0);
              }}
            >
              Fill in another request
            </Button>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={onSubmit}
            noValidate
            className="grid gap-5 sm:grid-cols-2"
          >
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
            <Select
              label="Branch"
              name="branchId"
              defaultValue=""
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
              <Select
                label="Treatment (optional)"
                name="serviceId"
                defaultValue=""
                error={errors.serviceId}
              >
                <option value="">Not sure yet</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
              </Select>
            ) : (
              <input type="hidden" name="serviceId" value="" />
            )}
            <Input
              label="Preferred date (optional)"
              name="preferredDate"
              type="date"
              min={todayISO()}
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
              <Button type="submit" size="lg" disabled={pending}>
                {pending ? "Sending�" : "Request appointment"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Section>
  );
}
