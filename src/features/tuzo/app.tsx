import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  CircleUserRound,
  Download,
  Home,
  PlusSquare,
  Share,
  Ticket,
  Users,
  Vote,
  WifiOff,
  X,
  ChevronLeft,
} from "lucide-react";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/*
 * Everything that makes the site behave as an installed app. The service worker is public/sw.js
 * and the app's name and icons are in public/manifest.webmanifest. The `app:` class prefix applies
 * only inside the installed app.
 */

type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type InstallWay = "none" | "prompt" | "apple";

let installEvent: InstallEvent | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installEvent = event as InstallEvent;
    tell();
  });
  window.addEventListener("appinstalled", () => {
    installEvent = null;
    tell();
  });
}

function installWay(): InstallWay {
  if (window.matchMedia("(display-mode: standalone)").matches) return "none";
  if (installEvent) return "prompt";
  // iPhones and iPads never offer to install, so people are shown how.
  const apple =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return apple && !(navigator as { standalone?: boolean }).standalone ? "apple" : "none";
}

function useInstall() {
  const way = useSyncExternalStore<InstallWay>(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    installWay,
    () => "none",
  );
  const [help, setHelp] = useState(false);
  const install = () => {
    if (!installEvent) {
      setHelp(true);
      return;
    }
    const event = installEvent;
    installEvent = null;
    void event.prompt().then(tell, tell);
  };
  const steps = (
    <Dialog open={help} onOpenChange={setHelp}>
      <DialogContent className="max-w-sm rounded-xl">
        <DialogTitle className="text-xl">Install Tuzo</DialogTitle>
        <DialogDescription className="sr-only">
          How to add Tuzo to your Home Screen
        </DialogDescription>
        <ol className="space-y-4">
          <li className="flex items-center gap-3">
            <Share aria-hidden="true" className="size-6 shrink-0 text-gold-deep" />
            <span>
              Tap <b>Share</b> in your browser.
            </span>
          </li>
          <li className="flex items-center gap-3">
            <PlusSquare aria-hidden="true" className="size-6 shrink-0 text-gold-deep" />
            <span>
              Choose <b>Add to Home Screen</b>, then <b>Add</b>.
            </span>
          </li>
        </ol>
      </DialogContent>
    </Dialog>
  );
  return { way, install, steps };
}

/** Shown only where the app can be installed and isn't yet. */
export function InstallButton({ className }: { className?: string }) {
  const { way, install, steps } = useInstall();
  if (way === "none") return null;
  return (
    <>
      <button type="button" onClick={install} className={cn("cursor-pointer", className)}>
        <Download aria-hidden="true" className="size-4 shrink-0" /> Install app
      </button>
      {steps}
    </>
  );
}

const DISMISSED = "tuzo-install-dismissed";

/** One invitation to install, on phones. It stays away once closed. */
function InstallCard() {
  const { way, install, steps } = useInstall();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem(DISMISSED)) return;
    const timer = window.setTimeout(() => setShow(true), 6000);
    return () => window.clearTimeout(timer);
  }, []);
  const close = () => {
    localStorage.setItem(DISMISSED, "1");
    setShow(false);
  };
  return (
    <>
      {steps}
      {show && way !== "none" ? (
        <section
          aria-label="Install the Tuzo app"
          className="no-print fixed inset-x-3 bottom-[calc(var(--tabs)+0.75rem)] z-30 flex items-center gap-3 rounded-2xl border border-ink-line bg-ink p-3 text-white shadow-xl duration-300 animate-in slide-in-from-bottom-6 motion-reduce:animate-none sm:left-auto sm:w-96 lg:hidden"
        >
          <img
            src="/app/icon-192.png"
            alt=""
            width={48}
            height={48}
            className="size-12 rounded-xl border border-ink-line"
          />
          <p className="min-w-0 flex-1 text-sm leading-snug">
            <span className="block font-semibold">Get the Tuzo app</span>
            <span className="text-white/75">Vote and open your tickets faster.</span>
          </p>
          <button
            type="button"
            onClick={() => {
              install();
              close();
            }}
            className="btn btn-gold cursor-pointer px-4!"
          >
            Install
          </button>
          <button
            type="button"
            aria-label="Not now"
            onClick={close}
            className="-mx-1 flex size-11 shrink-0 cursor-pointer items-center justify-center"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </section>
      ) : null}
    </>
  );
}

const watchNetwork = (listener: () => void) => {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
};

/** Splash, connection notice, install invitation and the service worker. */
export function AppFrame() {
  const online = useSyncExternalStore(
    watchNetwork,
    () => navigator.onLine,
    () => true,
  );
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
  }, []);
  return (
    <>
      <div aria-hidden="true" className="app-splash">
        <img src="/brand/logo-gold.png" alt="" width={417} height={200} className="h-24 w-auto" />
      </div>
      {online ? null : (
        <p
          role="status"
          className="no-print fixed inset-x-0 bottom-[calc(var(--tabs)+0.75rem)] z-40 mx-auto flex w-fit items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white shadow-xl"
        >
          <WifiOff aria-hidden="true" className="size-4 text-gold" /> You're offline
        </p>
      )}
      <InstallCard />
    </>
  );
}

/** The installed app has no browser back button, so it brings its own. */
export function BackButton() {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  if (!canGoBack) return null;
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => router.history.back()}
      className="-ml-3 hidden size-11 shrink-0 cursor-pointer items-center justify-center app:flex"
    >
      <ChevronLeft aria-hidden="true" className="size-6" />
    </button>
  );
}

export const tabClass =
  "flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-xs font-medium text-white/70 transition-[color,scale] active:scale-95 [&_svg]:size-[1.375rem]";
export const activeTabClass = "text-gold! font-semibold";

/** The bar along the bottom of phones and tablets. */
export function TabBar({ label, children }: { label: string; children: ReactNode }) {
  return (
    <nav
      aria-label={label}
      className="tab-bar no-print fixed inset-x-0 bottom-0 z-40 border-t border-ink-line bg-ink pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <div className="mx-auto flex h-16 max-w-xl">{children}</div>
    </nav>
  );
}

const tabs = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/nominees", label: "Nominees", Icon: Users },
  { to: "/vote", label: "Vote", Icon: Vote },
  { to: "/tickets", label: "Tickets", Icon: Ticket },
  { to: "/portal", label: "Portal", Icon: CircleUserRound },
] as const;

export function SiteTabs() {
  return (
    <TabBar label="App">
      {tabs.map(({ to, label, Icon }) => (
        <Link
          key={to}
          to={to}
          {...(to === "/" ? { activeOptions: { exact: true } } : {})}
          className={tabClass}
          activeProps={{ className: activeTabClass }}
        >
          {to === "/vote" ? (
            <span className="-mt-7 flex size-13 items-center justify-center rounded-full border-4 border-ink bg-gold text-ink">
              <Icon aria-hidden="true" />
            </span>
          ) : (
            <Icon aria-hidden="true" />
          )}
          {label}
        </Link>
      ))}
    </TabBar>
  );
}
