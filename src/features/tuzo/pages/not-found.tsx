import { Link } from "@tanstack/react-router";

export function NotFoundPage() {
  return (
    <section className="shell py-24 text-center sm:py-36">
      <p className="font-display text-4xl font-extrabold text-gold-deep sm:text-5xl">404</p>
      <h1 className="mt-4 text-2xl sm:text-2xl">We couldn't find that page.</h1>
      <p className="mx-auto mt-4 max-w-md text-base text-muted-foreground">
        It may have moved, or the address may be mistyped.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-gold">
          Go to the homepage
        </Link>
        <Link to="/nominees" className="btn btn-line">
          See the nominees
        </Link>
      </div>
    </section>
  );
}
