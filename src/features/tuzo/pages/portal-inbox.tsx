import { useEffect, useState } from "react";
import { ChevronDown, Megaphone, Send } from "lucide-react";

import {
  markRead,
  seeSupport,
  sendSupport,
  useStore,
  when,
  type Reply,
  type State,
} from "../store";
import { Field, Filters, inputClass } from "../ui";

const forNominees = (announcements: State["announcements"]) =>
  announcements.filter((item) => item.audience === "All nominees");

export const unreadCount = ({
  announcements,
  readIds,
  support,
  supportSeen,
}: Pick<State, "announcements" | "readIds" | "support" | "supportSeen">) =>
  forNominees(announcements).filter((item) => !readIds.includes(item.id)).length +
  support.slice(supportSeen).filter((reply) => reply.from === "team").length;

/** The support conversation, seen from either end. */
export function Conversation({ me, them }: { me: Reply["from"]; them: string }) {
  const { support } = useStore();
  const [text, setText] = useState("");
  return (
    <section className="max-w-3xl dash-card">
      <ol className="space-y-4 p-5 sm:p-6" aria-live="polite">
        {support.map((reply, index) => {
          const mine = reply.from === me;
          return (
            <li key={index} className={`flex ${mine ? "justify-end" : ""}`}>
              <div
                className={`max-w-[85%] rounded-xl px-4 py-3 ${mine ? "bg-ink text-white" : "bg-cream"}`}
              >
                <p className={`text-sm ${mine ? "text-white/70" : "text-muted-foreground"}`}>
                  {mine ? "You" : them}, {when(reply.at)}
                </p>
                <p className="mt-1 whitespace-pre-line leading-relaxed">{reply.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
      <form
        className="border-t border-border p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          sendSupport(me, text.trim());
          setText("");
        }}
      >
        <Field label={me === "team" ? `Reply to ${them}` : "Ask the Tuzo team"}>
          {(props) => (
            <textarea
              {...props}
              rows={3}
              value={text}
              onChange={(change) => setText(change.target.value)}
              className={`${inputClass} h-auto py-3 leading-relaxed`}
            />
          )}
        </Field>
        <button
          type="submit"
          disabled={!text.trim()}
          className="btn btn-gold mt-4 cursor-pointer disabled:opacity-50"
        >
          <Send aria-hidden="true" className="size-4" /> Send
        </button>
      </form>
    </section>
  );
}

function Support() {
  const { support } = useStore();
  useEffect(seeSupport, [support.length]);
  return <Conversation me="nominee" them="Tuzo team" />;
}

export function InboxView() {
  const { announcements, readIds, profile, support, supportSeen } = useStore();
  const [tab, setTab] = useState<"Announcements" | "Support">(
    support.slice(supportSeen).some((reply) => reply.from === "team") ? "Support" : "Announcements",
  );
  const [open, setOpen] = useState("");
  return (
    <div className="space-y-5">
      <Filters
        label="Inbox"
        options={["Announcements", "Support"] as const}
        value={tab}
        onChange={setTab}
      />
      {tab === "Support" ? (
        <Support />
      ) : (
        <ul className="max-w-3xl divide-y divide-border overflow-hidden dash-card">
          {forNominees(announcements).map((item) => {
            const unread = !readIds.includes(item.id);
            const shown = open === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-expanded={shown}
                  onClick={() => {
                    setOpen(shown ? "" : item.id);
                    markRead(item.id);
                  }}
                  className="flex w-full cursor-pointer items-center gap-4 p-5 text-left hover:bg-cream"
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${unread ? "bg-gold" : "bg-cream"}`}
                  >
                    <Megaphone aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block ${unread ? "font-bold" : "font-medium"}`}>
                      {item.subject}
                      {unread ? <span className="sr-only"> (unread)</span> : null}
                    </span>
                    <span className="text-sm text-muted-foreground">{when(item.at)}</span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`size-5 shrink-0 transition-transform ${shown ? "rotate-180" : ""}`}
                  />
                </button>
                {shown ? (
                  <p className="whitespace-pre-line px-5 pb-6 leading-relaxed sm:pl-20">
                    {item.text.replaceAll("{name}", profile.name.split(" ")[0] ?? "")}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
