import { Section } from "@/components/ui/section";

const questions = [
  {
    question: "Is submitting this form a confirmed appointment?",
    answer:
      "No. This form sends an appointment request. The clinic will contact you to confirm the date and time.",
  },
  {
    question: "Do I need to choose a treatment?",
    answer:
      "Treatment is optional. You can choose a branch and leave the treatment field empty if you are unsure.",
  },
  {
    question: "Can I choose a preferred day and time?",
    answer:
      "Yes. You can enter your preference in the form. Availability is confirmed by the clinic.",
  },
] as const;

/** Describe the actual request workflow, without making clinical or availability claims. */
export function BookingFaq() {
  return (
    <Section tone="white" id="booking-faq" className="scroll-mt-20">
      <h2 className="text-3xl sm:text-4xl">Appointment questions</h2>
      <div className="mt-8 max-w-3xl divide-y divide-line rounded-card border border-line bg-surface">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group px-5 py-4 sm:px-6">
            <summary className="cursor-pointer py-1 font-medium text-navy">
              {question}
            </summary>
            <p className="mt-2 text-navy/80">{answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
