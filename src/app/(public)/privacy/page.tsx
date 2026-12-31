import Link from "next/link";
import type { Metadata } from "next";
import { CONSENT_VERSION } from "@/lib/appointment-schema";

export const metadata: Metadata = {
  title: "Privacy notice",
  description:
    "How the clinic handles website appointment and enquiry requests.",
};

export default function PrivacyPage() {
  return (
    <main
      id="main"
      className="mx-auto w-full max-w-3xl flex-1 px-5 py-16 sm:px-8"
    >
      <h1 className="text-3xl font-bold text-navy">Website privacy notice</h1>
      <p className="mt-5">
        This notice explains the information collected when you submit a website
        appointment request or enquiry.
      </p>
      <div className="mt-8 space-y-8">
        <section>
          <h2 className="text-xl font-semibold text-navy">
            Information you provide
          </h2>
          <p className="mt-2">
            The forms collect your name, contact details and message. An
            appointment request can also include your chosen branch and
            treatment, preferred date and time, and consent to being contacted.
            Please avoid sharing medical records, photographs, or unnecessary
            sensitive information in website messages.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-navy">
            How requests are handled
          </h2>
          <p className="mt-2">
            Requests are stored for clinic staff to follow up and manage the
            appointment or enquiry. The website also uses keyed identifiers to
            limit repeated submissions and reduce spam.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-navy">External services</h2>
          <p className="mt-2">
            Selecting an external contact link or viewing embedded videos may
            connect your browser with services such as WhatsApp, YouTube or
            Instagram. Their own privacy practices apply.
          </p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-navy">
            Questions about your information
          </h2>
          <p className="mt-2">
            Contact the clinic through its published contact details to ask
            about your information, request a correction or deletion, or
            withdraw your contact consent. The clinic will need to verify your
            request and assess any applicable retention obligations.
          </p>
          <Link
            href="/branches"
            className="mt-3 inline-block underline underline-offset-2"
          >
            View clinic contact details
          </Link>
        </section>
      </div>
      <p className="mt-10 text-sm">Notice version: {CONSENT_VERSION}</p>
    </main>
  );
}
