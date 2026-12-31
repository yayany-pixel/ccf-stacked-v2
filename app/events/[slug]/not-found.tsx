import Link from "next/link";

export default function EventNotFound() {
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="font-serif text-4xl font-bold text-accent">We couldn’t find that class date</h1>
      <p className="mt-4 text-lg text-primary">Check the current schedule for available workshops and other dates.</p>
      <Link href="/events" className="mt-7 inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 py-3 font-semibold text-white">
        View current class dates
      </Link>
      <p className="mt-6 text-primary">
        Need help with an existing reservation?{" "}
        <a href="mailto:support@colorcocktailfactory.com" className="font-semibold text-accent underline underline-offset-4">Email the studio</a>.
      </p>
    </main>
  );
}
