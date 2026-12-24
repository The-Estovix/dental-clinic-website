"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { submitEnquiry } from "@/app/(public)/actions";
import { ConsentCheckbox } from "@/components/home/consent-checkbox";
import { useHydrated } from "@/lib/use-hydrated";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/field";
import { Section } from "@/components/ui/section";
import { telHref, whatsappHref } from "@/data";
import type { Branch } from "@/data/types";
import { CONSENT_TEXT } from "@/lib/appointment-schema";
import { validateEnquiry } from "@/lib/enquiry-schema";

type Errors = Record<string, string>;

type EnquiryFormProps = {
  branches: Branch[];
  whatsappNumber: string;
  email: string;
};

export function EnquiryForm({
  branches,
  whatsappNumber,
  email,
}: EnquiryFormProps) {
  const hydrated = useHydrated();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const submitting = useRef(false);
  const [errors, setErrors] = useState<Errors>({});
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [pending, startTransition] = useTransition();

  // Move focus to the first invalid field, or to the success message.
  useEffect(() => {
    if (attempt === 0) return;
    if (sentTo !== null) {
      successRef.current?.focus();
      return;
    }
    formRef.current
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus();
  }, [attempt, sentTo, errors]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || submitting.current || pending) return;
    setServerError(null);
    const formData = new FormData(event.currentTarget);
    const values = Object.fromEntries(formData) as Record<string, string>;
    const result = validateEnquiry(values);
    setAttempt((count) => count + 1);
    if (!result.ok) {
      setErrors(result.errors);
      setSentTo(null);
      return;
    }
    setErrors({});
    setServerError(null);
    submitting.current = true;
    startTransition(async () => {
      try {
        const response = await submitEnquiry({}, formData);
        setAttempt((count) => count + 1);
        if (response.ok) {
          setSentTo(response.name ?? result.data.name);
          return;
        }
        setErrors(response.fieldErrors ?? {});
        setServerError(response.error ?? null);
        setSentTo(null);
      } catch {
        setAttempt((count) => count + 1);
        setServerError(
          "We could not confirm your request. Please contact the clinic before submitting again.",
        );
        setSentTo(null);
      } finally {
        submitting.current = false;
      }
    });
  }

  const fallbackPhone = branches[0]?.phones[0];

  return (
    <Section id="enquiry" tone="cloud" className="scroll-mt-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <div>
          <h2 className="text-3xl sm:text-4xl">Ask us a question</h2>
          <p className="mt-4 max-w-prose text-lg text-navy/80">
            Not ready to book? Send a message and we will get back to you.
          </p>
          <ul className="mt-8 space-y-3">
            {branches
              .filter((branch) => branch.phones[0])
              .map((branch) => (
                <ContactRow
                  key={branch.id}
                  Icon={Phone}
                  label={`Call ${branch.name}`}
                  value={branch.phones[0]}
                  href={telHref(branch.phones[0])}
                />
              ))}
            {whatsappNumber && (
              <ContactRow
                Icon={MessageCircle}
                label="WhatsApp"
                value="Chat with us"
                href={whatsappHref(whatsappNumber)}
              />
            )}
            {email && (
              <ContactRow
                Icon={Mail}
                label="Email"
                value={email}
                href={`mailto:${email}`}
              />
            )}
          </ul>
        </div>

        {sentTo !== null ? (
          <div
            ref={successRef}
            tabIndex={-1}
            role="status"
            className="self-start rounded-card bg-tint p-8"
          >
            <h3 className="text-3xl">Thank you, {sentTo}</h3>
            <p className="mt-3 text-navy/80">
              We have received your message and will reply soon.
            </p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setSentTo(null);
                setServerError(null);
                setAttempt(0);
              }}
            >
              Send another message
            </Button>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={onSubmit}
            method="post"
            noValidate
            className="grid gap-5 rounded-card bg-surface p-6 shadow-card sm:grid-cols-2 sm:p-8"
          >
            <Input
              label="Your name"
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
              hint="Phone or email, at least one"
              error={errors.phone}
            />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              error={errors.email}
            />
            <Select
              label="Branch (optional)"
              name="branchId"
              defaultValue=""
              error={errors.branchId}
              className="sm:col-span-2"
            >
              <option value="">Any branch</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </Select>
            <Textarea
              label="Your message"
              name="message"
              required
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
                  Enable JavaScript to send a message, or contact the clinic
                  directly.
                </p>
              </noscript>
              <Button type="submit" size="lg" disabled={!hydrated || pending}>
                {pending ? "Sending…" : "Send message"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Section>
  );
}

function ContactRow({
  Icon,
  label,
  value,
  href,
}: {
  Icon: typeof Phone;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <li>
      <a
        href={href}
        className="group flex items-center gap-4 rounded-card bg-surface p-4 shadow-card transition duration-300 hover:shadow-lift"
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-tint text-accent transition-colors duration-300 group-hover:bg-accent group-hover:text-white"
        >
          <Icon className="size-5" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm text-navy/70">{label}</span>
          <span className="block truncate font-medium">{value}</span>
        </span>
      </a>
    </li>
  );
}
