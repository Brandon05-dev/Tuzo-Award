import { useEffect, useState } from "react";
import {
  Award,
  CalendarDays,
  CircleUserRound,
  Facebook,
  Home,
  Info,
  Instagram,
  LayoutGrid,
  ListChecks,
  Mail,
  MapPin,
  Medal,
  Menu,
  Newspaper,
  Ticket,
  TrendingUp,
  Trophy,
  Twitter,
  Users,
  Vote,
  X,
  Youtube,
} from "lucide-react";
import { BackButton, InstallButton } from "./app";
import { useStore } from "./store";
import { Link } from "@tanstack/react-router";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { event, links } from "./site";

const nav = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/about", label: "About us", Icon: Info },
  { to: "/categories", label: "Categories", Icon: LayoutGrid },
  { to: "/nominate", label: "Nominate", Icon: Award },
  { to: "/award-process", label: "Process", Icon: ListChecks },
  { to: "/have-it-all", label: "Recognition", Icon: Medal },
  { to: "/vote", label: "Vote", Icon: Vote },
  { to: "/events", label: "Events", Icon: CalendarDays },
  { to: "/previous-winners", label: "Winners", Icon: Trophy },
] as const;

const more = [
  { to: "/nominees", label: "Nominees", Icon: Users },
  { to: "/trending", label: "Trending", Icon: TrendingUp },
  { to: "/media", label: "News", Icon: Newspaper },
  { to: "/contact", label: "Contact", Icon: Mail },
] as const;

const socials = [
  { href: links.facebook, label: "Facebook", Icon: Facebook },
  { href: links.instagram, label: "Instagram", Icon: Instagram },
  { href: links.twitter, label: "X (Twitter)", Icon: Twitter },
  { href: links.youtube, label: "YouTube", Icon: Youtube },
];

function Socials({ compact = false }: { compact?: boolean }) {
  return (
    <ul className="flex items-center">
      {socials.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className={`flex items-center justify-center text-white/75 transition-colors hover:text-gold ${compact ? "size-9" : "size-11"}`}
          >
            <Icon aria-hidden="true" className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Thin strip above the navigation. */
function TopBar() {
  const { settings } = useStore();
  const open = settings.nominations;
  return (
    <div className="bg-ink text-xs text-white/80 app:hidden">
      <div className="shell flex h-9 items-center justify-between gap-4">
        <ul className="flex min-w-0 items-center gap-5">
          <li
            className={`items-center gap-1.5 whitespace-nowrap md:flex ${open ? "hidden" : "flex"}`}
          >
            <CalendarDays aria-hidden="true" className="size-3.5 text-gold" /> {event.date}
          </li>
          <li className="hidden items-center gap-1.5 whitespace-nowrap md:flex">
            <MapPin aria-hidden="true" className="size-3.5 text-gold" /> {event.venue}, Nairobi
          </li>
          {open ? (
            <li className="whitespace-nowrap md:border-l md:border-white/25 md:pl-5">
              <Link
                to="/nominate"
                className="flex items-center gap-2 font-semibold text-gold hover:underline hover:underline-offset-4"
              >
                <span aria-hidden="true" className="relative flex size-2">
                  <span className="absolute inset-0 rounded-full bg-gold motion-safe:animate-ping" />
                  <span className="relative size-2 rounded-full bg-gold" />
                </span>
                2027 nominations open
              </Link>
            </li>
          ) : null}
        </ul>
        <div className="flex items-center gap-3">
          <Link to="/nominees" className="hidden whitespace-nowrap hover:text-gold sm:block">
            Nominees
          </Link>
          <Link to="/media" className="whitespace-nowrap hover:text-gold">
            News
          </Link>
          <Link to="/contact" className="whitespace-nowrap hover:text-gold">
            Contact
          </Link>
          <span aria-hidden="true" className="hidden h-4 w-px bg-white/25 sm:block" />
          <div className="-mr-2 hidden sm:block">
            <Socials compact />
          </div>
        </div>
      </div>
    </div>
  );
}

/** The way in for nominees, set apart from the page links. */
function PortalButton({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      to="/portal"
      onClick={onClick}
      className="group flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap text-[0.9375rem] font-semibold transition-colors"
    >
      <CircleUserRound
        aria-hidden="true"
        strokeWidth={1.75}
        className="size-7 shrink-0 text-gold-deep transition-transform group-hover:scale-110 motion-reduce:transition-none [.bg-ink_&]:text-gold"
      />
      <span className="underline-offset-4 group-hover:underline">Nominee portal</span>
    </Link>
  );
}

/** Phone and tablet menu: slides in from the right over half the screen. */
function MobileMenu({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const close = () => onOpenChange(false);
  // Turning a tablet can bring the full navigation back while the menu is open.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 80rem)");
    const onChange = () => wide.matches && onOpenChange(false);
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, [onOpenChange]);
  const item = (
    { to, label, Icon }: (typeof nav)[number] | (typeof more)[number],
    index: number,
  ) => (
    <li
      key={to}
      className="fill-mode-both duration-300 animate-in fade-in slide-in-from-right-6 motion-reduce:animate-none"
      style={{ animationDelay: `${80 + index * 35}ms` }}
    >
      <Link
        to={to}
        onClick={close}
        {...(to === "/" ? { activeOptions: { exact: true } } : {})}
        className="flex items-center gap-2.5 rounded-md px-2.5 py-2.5 font-medium text-white/85 transition-colors hover:bg-ink-soft hover:text-white"
        activeProps={{ className: "bg-gold! text-ink! font-semibold" }}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {label}
      </Link>
    </li>
  );
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        id="mobile-nav"
        side="right"
        className="flex w-1/2 min-w-52 max-w-none flex-col gap-0 border-l-4 border-l-gold bg-ink p-0 text-white sm:max-w-none [&>button]:hidden"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">All the pages on this site</SheetDescription>
        <div className="flex items-center justify-between gap-2 border-b border-ink-line py-3 pl-4 pr-2 sm:pl-6">
          <img
            src="/brand/logo-gold.png"
            alt="Tuzo Awards"
            width={417}
            height={200}
            className="h-9 w-auto"
          />
          <SheetClose
            aria-label="Close menu"
            className="flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-ink-soft"
          >
            <X aria-hidden="true" className="size-5" />
          </SheetClose>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-2 py-3 sm:px-4">
          <ul className="space-y-0.5">{nav.map(item)}</ul>
          <ul className="mt-3 space-y-0.5 border-t border-ink-line pt-3">
            {more.map((entry, index) => item(entry, nav.length + index))}
          </ul>
        </nav>
        <div className="border-t border-ink-line p-3 sm:p-5">
          <div className="mb-3">
            <PortalButton onClick={close} />
          </div>
          <Link to="/tickets" onClick={close} className="btn btn-gold w-full px-2!">
            <Ticket aria-hidden="true" className="size-4" /> Get tickets
          </Link>
          <InstallButton className="btn btn-line-light mt-2 w-full px-2!" />
          <div className="mt-2 flex justify-center">
            <Socials compact />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TopBar />
      <header className="sticky top-0 z-40 bg-white pt-[env(safe-area-inset-top)] shadow-[0_1px_0_var(--border),0_4px_16px_oklch(0.235_0.045_265/6%)]">
        <div className="shell flex h-16 items-center gap-4 xl:h-[4.5rem] xl:gap-5">
          <BackButton />
          <Link to="/" aria-label="Tuzo Awards home" className="mr-auto">
            <img
              src="/brand/logo-dark.png"
              alt="Tuzo Awards"
              width={334}
              height={160}
              className="h-10 w-auto lg:h-12"
            />
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-[1.1rem] xl:flex 2xl:gap-6">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                {...(item.to === "/" ? { activeOptions: { exact: true } } : {})}
                className="border-b-2 border-transparent py-1.5 text-[0.9375rem] font-medium whitespace-nowrap text-ink/75 transition-colors hover:border-gold hover:text-ink"
                activeProps={{ className: "border-gold! text-ink! font-semibold!" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link to="/tickets" className="btn btn-gold shrink-0">
            <Ticket aria-hidden="true" className="hidden size-4 sm:block" /> Tickets
          </Link>
          <div className="hidden md:block">
            <PortalButton />
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="-mr-2 flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-cream xl:hidden"
          >
            <Menu aria-hidden="true" />
          </button>
        </div>
      </header>
      <MobileMenu open={open} onOpenChange={setOpen} />
    </>
  );
}

const footerLink = "text-white/70 hover:text-gold";

export function SiteFooter() {
  return (
    <footer className="border-t-4 border-gold bg-ink text-white app:max-lg:hidden">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-10 py-12 sm:py-16 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
        <div className="col-span-2 lg:col-span-1">
          <img
            src="/brand/logo-gold.png"
            alt="Tuzo Awards"
            width={417}
            height={200}
            loading="lazy"
            className="h-20 w-auto"
          />
          <p className="mt-6 max-w-xs leading-relaxed text-white/70">
            Celebrating young African entrepreneurs and changemakers, across 8 countries. A demo of
            Tuzo, the awards platform from Brantech Solutions.
          </p>
          <div className="mt-5 -ml-2">
            <Socials />
          </div>
          <InstallButton className="btn btn-line-light mt-5" />
        </div>
        <div>
          <h2 className="text-base tracking-normal">Programme</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/about" className={footerLink}>
                About Tuzo
              </Link>
            </li>
            <li>
              <Link to="/categories" className={footerLink}>
                Categories
              </Link>
            </li>
            <li>
              <Link to="/award-process" className={footerLink}>
                Awards process
              </Link>
            </li>
            <li>
              <Link to="/have-it-all" className={footerLink}>
                What winners receive
              </Link>
            </li>
            <li>
              <Link to="/previous-winners" className={footerLink}>
                Previous winners
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-base tracking-normal">Participate</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/nominate" className={footerLink}>
                Nominate a founder
              </Link>
            </li>
            <li>
              <Link to="/tickets" className={footerLink}>
                Tickets
              </Link>
            </li>
            <li>
              <Link to="/vote" className={footerLink}>
                Vote
              </Link>
            </li>
            <li>
              <Link to="/nominees" className={footerLink}>
                2026 nominees
              </Link>
            </li>
            <li>
              <Link to="/trending" className={footerLink}>
                Trending nominees
              </Link>
            </li>
            <li>
              <Link to="/events" className={footerLink}>
                Events
              </Link>
            </li>
            <li>
              <Link to="/portal" className={footerLink}>
                Nominee portal
              </Link>
            </li>
            <li>
              <Link
                to="/post/$slug"
                params={{ slug: "frequently-asked-questions" }}
                className={footerLink}
              >
                FAQs
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-base tracking-normal">Contact</h2>
          <ul className="mt-4 space-y-3">
            <li>
              <Link to="/contact" className={footerLink}>
                Contact us
              </Link>
            </li>
            <li>
              <Link to="/media" className={footerLink}>
                Media & news
              </Link>
            </li>
            <li className="text-white/70">
              Brantech Solutions
              <br />
              Nairobi, Kenya
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-line">
        <div className="shell flex flex-col gap-4 py-6 text-sm text-white/60 md:flex-row md:justify-between">
          <p>
            © 2026 Brantech Solutions. All nominees and figures are made up.{" "}
            <Link to="/photo-credits" className="underline underline-offset-2 hover:text-gold">
              Photo credits
            </Link>
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link to="/privacy-policy" className="hover:text-gold">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link to="/terms-of-use" className="hover:text-gold">
                Terms of use
              </Link>
            </li>
            <li>
              <Link to="/terms-and-conditions" className="hover:text-gold">
                Terms & conditions
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
