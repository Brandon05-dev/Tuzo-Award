import { useState, type FormEvent } from "react";
import { Clock, Check, Mail, MapPin, MessageSquare, Send, UserRound } from "lucide-react";

import { addMessage, stamp } from "../store";
import { Field, inputClass, WithIcon } from "../ui";
import { PageHero } from "../components";
import { links } from "../site";

const socials = [
  ["Instagram", links.instagram],
  ["Facebook", links.facebook],
  ["X (Twitter)", links.twitter],
] as const;

function ContactForm() {
  const [sent, setSent] = useState("");
  if (sent)
    return (
      <div role="status" className="self-center p-6 sm:p-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-gold">
          <Check aria-hidden="true" className="size-7" strokeWidth={2.5} />
        </span>
        <h2 className="mt-5 text-xl sm:text-2xl">Message sent. Thank you, {sent}.</h2>
        <p className="mt-2">The team will reply within one business day.</p>
        <button
          type="button"
          onClick={() => setSent("")}
          className="btn btn-ink mt-6 cursor-pointer"
        >
          Send another message
        </button>
      </div>
    );
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (key: string) => String(form.get(key) ?? "").trim();
    addMessage({
      name: value("name"),
      email: value("email"),
      topic: value("topic"),
      text: value("text"),
      at: stamp(),
    });
    setSent(value("name").split(" ")[0] ?? "");
  }
  return (
    <form onSubmit={submit} className="grid gap-5 p-5 sm:grid-cols-2 sm:p-10">
      <h2 className="text-xl sm:col-span-2 sm:text-2xl">Write to the team</h2>
      <Field required label="Name">
        {(props) => (
          <WithIcon Icon={UserRound}>
            <input
              {...props}
              name="name"
              required
              autoComplete="name"
              placeholder="Your full name"
              className={`${inputClass} pl-11`}
            />
          </WithIcon>
        )}
      </Field>
      <Field required label="Email address">
        {(props) => (
          <WithIcon Icon={Mail}>
            <input
              {...props}
              placeholder="name@example.com"
              name="email"
              type="email"
              required
              autoComplete="email"
              className={`${inputClass} pl-11`}
            />
          </WithIcon>
        )}
      </Field>
      <Field label="What is it about?" className="sm:col-span-2">
        {(props) => (
          <WithIcon Icon={MessageSquare}>
            <select {...props} name="topic" className={`${inputClass} cursor-pointer pl-11`}>
              {["Nominations", "Voting", "Tickets", "Partnerships", "Media", "Something else"].map(
                (topic) => (
                  <option key={topic}>{topic}</option>
                ),
              )}
            </select>
          </WithIcon>
        )}
      </Field>
      <Field required label="Message" className="sm:col-span-2">
        {(props) => (
          <textarea
            {...props}
            name="text"
            rows={6}
            placeholder="How can the Tuzo team help?"
            required
            className={`${inputClass} h-auto py-3`}
          />
        )}
      </Field>
      <button type="submit" className="btn btn-gold cursor-pointer justify-self-start">
        Send message <Send aria-hidden="true" className="size-4" />
      </button>
    </form>
  );
}

export function ContactPage() {
  return (
    <>
      <PageHero title="Get in touch.">
        Questions about submissions, nominations, partnerships or the awards ceremony? Send us a
        note and our team will get back to you shortly.
      </PageHero>
      <section className="bg-cream">
        <div className="shell py-10 sm:py-14">
          <div className="grid overflow-hidden rounded-xl bg-white shadow-[0_20px_50px_oklch(0.235_0.045_265/14%)] lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="flex flex-col bg-ink p-6 text-white sm:p-8">
              <h2 className="text-xl">Brantech Solutions</h2>
              <ul className="mt-6 space-y-4">
                <li className="flex items-center gap-3.5">
                  <MapPin aria-hidden="true" className="size-5 shrink-0 text-gold" /> Nairobi, Kenya
                </li>
                <li className="flex items-center gap-3.5">
                  <Clock aria-hidden="true" className="size-5 shrink-0 text-gold" /> We typically
                  respond within one business day.
                </li>
              </ul>
              <ul className="mt-8 flex flex-wrap gap-2.5 border-t border-ink-line pt-6 lg:mt-auto">
                {socials.map(([label, href]) => (
                  <li key={label}>
                    <a href={href} target="_blank" rel="noreferrer" className="btn btn-line-light">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
