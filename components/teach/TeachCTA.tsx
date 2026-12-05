import ButtonPill from "@/components/ui/ButtonPill";
import Reveal from "@/components/motion/Reveal";

export default function TeachCTA() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-16">
      <Reveal>
        <div className="rounded-3xl p-12 text-center backdrop-blur-sm">
          <h2 className="mb-4 text-3xl font-bold text-accent md:text-4xl">
            Ready to Join Our Team?
          </h2>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-primary/70">
            We're actively hiring instructors in USA and Canada. Apply today and start your creative teaching journey.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <ButtonPill href="/teach/apply" variant="primary" className="text-base px-8 py-3">
              Apply Now
            </ButtonPill>
            <ButtonPill href="/teach/faq" variant="secondary" className="text-base px-8 py-3">
              Read FAQ
            </ButtonPill>
          </div>
          <p className="mt-6 text-sm text-primary/50">
            Questions? Email us at <a href="mailto:teach@colorcocktailfactory.com" className="text-accent hover:text-accent">teach@colorcocktailfactory.com</a>
          </p>
        </div>
      </Reveal>
    </section>
  );
}
