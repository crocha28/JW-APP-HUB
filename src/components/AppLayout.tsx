import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Icon, type IconName } from "./Icon";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

const navItems: NavItem[] = [
  { to: "/", label: "Início", icon: "home" },
  { to: "/designacoes", label: "Designações", icon: "calendar" },
  { to: "/servico", label: "Serviço", icon: "service" },
  { to: "/eventos", label: "Eventos", icon: "event" },
  { to: "/mais", label: "Mais", icon: "grid" },
];

export function AppLayout() {
  const { pathname } = useLocation();

  return (
    <div className="min-h-dvh bg-bg">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-[rgb(var(--c-primary-ink))]"
      >
        Saltar para o conteúdo
      </a>

      <main
        id="conteudo"
        className="container-app pb-28 pt-safe"
        key={pathname}
      >
        <Outlet />
      </main>

      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/90 backdrop-blur-lg pb-safe"
      >
        <ul className="container-app flex items-stretch justify-between gap-1 py-1.5">
          {navItems.map((item) => (
            <li key={item.to} className="flex-1">
              <NavLink
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  [
                    "flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1 text-[11px] font-semibold transition",
                    isActive
                      ? "text-primary"
                      : "text-muted hover:text-ink",
                  ].join(" ")
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={[
                        "grid h-8 w-12 place-items-center rounded-full transition",
                        isActive ? "bg-primary-soft" : "bg-transparent",
                      ].join(" ")}
                    >
                      <Icon name={item.icon} className="h-[22px] w-[22px]" filled={isActive} />
                    </span>
                    {item.label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
