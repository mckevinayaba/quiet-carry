import { ArrowUpRight, BookHeart, BookOpen, House, NotebookPen, Sun, Menu, X } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { FilmFooter } from "@/components/films/film-footer";
import { cn } from "@/lib/utils";
import { studioArtwork } from "@/lib/studio";
import { AppModalsProvider } from "@/components/app-modals";
import { OfficialSocialLinks } from "@/components/social-links";
import { getSocialLinks } from "@/lib/films/public.functions";
const bottomNavItems = [
  { to: "/", label: "Home", icon: House },
  { to: "/feelings", label: "Feelings", icon: BookHeart },
  { to: "/today", label: "Today", icon: Sun },
  { to: "/reflect", label: "Reflect", icon: NotebookPen },
  { to: "/volume-1", label: "Volume 1", icon: BookOpen },
] as const;
const desktopNavLinks = [
  { to: "/", label: "Home" },
  { to: "/feelings", label: "Feelings" },
  { to: "/films", label: "Letters in Motion" },
  { to: "/collections", label: "Collections" },
  { to: "/organisations", label: "For organisations" },
] as const;
const menuOnlyLinks = [
  { to: "/today", label: "Today’s Note" },
  { to: "/create", label: "Create a Note" },
  { to: "/about", label: "About" },
  { to: "/account", label: "Account" },
  { to: "/shelf", label: "My Shelf" },
  { to: "/support", label: "Safety and Support" },
] as const;
interface AppLayoutProps {
  children: ReactNode;
  className?: string;
}
export function AppLayout({ children, className }: AppLayoutProps) {
  return (
    <AppModalsProvider>
      <AppLayoutShell className={className}>{children}</AppLayoutShell>
    </AppModalsProvider>
  );
}
function AppLayoutShell({ children, className }: AppLayoutProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: socialLinks } = useQuery({
    queryKey: ["social-links"],
    queryFn: () => getSocialLinks(),
  });
  return (
    <div className="min-h-screen">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="premium-header">
        <div className="premium-topbar">
          <Link to="/" className="premium-brand" aria-label="The Note You Needed Today">
            <img src={studioArtwork.logo} alt="" width={480} height={480} />
            <span>
              The Note You
              <br />
              Needed Today
            </span>
          </Link>
          <nav className="premium-desktop-nav" aria-label="Primary navigation">
            {desktopNavLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                aria-current={
                  (item.to === "/" ? pathname === item.to : pathname.startsWith(item.to))
                    ? "page"
                    : undefined
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="header-utilities">
            <OfficialSocialLinks links={socialLinks} className="header-social-links" />
            <Link className="header-account" to="/account">
              Account
            </Link>
            <Link className="pm-btn pm-btn-primary" to="/create">
              Create a Note <ArrowUpRight aria-hidden />
            </Link>
            <button
              className="menu-button"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" className="premium-mobile-menu" aria-label="More navigation">
            {[...desktopNavLinks, ...menuOnlyLinks].map((item) => (
              <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>
                {item.label}
              </Link>
            ))}
            <OfficialSocialLinks links={socialLinks} className="mobile-social-links" />
          </nav>
        )}
      </header>
      <main id="main-content" className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6", className)}>
        {children}
      </main>
      <FilmFooter />
      <nav className="bottom-nav sm:hidden" aria-label="Daily navigation">
        {bottomNavItems.map((item) => {
          const active = item.to === "/" ? pathname === item.to : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn("bottom-nav-link", active && "bottom-nav-link-active")}
              aria-current={active ? "page" : undefined}
              aria-label={item.label}
            >
              <Icon aria-hidden />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
