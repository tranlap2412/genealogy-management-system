"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, LayoutDashboard, LogOut, Menu, Settings, TreeDeciduous, UserCog, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn, getAvatarSrc } from "@/lib/utils/index";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/state/AuthContext";

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const hideTimerRef = useRef<NodeJS.Timeout | null>(null);

  // States for sub-navbars
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, logout, isLoggedIn } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);
  const isHydrated = useSyncExternalStore(
    () => () => { },
    () => true,
    () => false
  );

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!userMenuRef.current) return;
      if (userMenuRef.current.contains(e.target as Node)) return;
      setUserMenuOpen(false);
    };
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 10);

      if (currentScrollY < 10) {
        setIsVisible(true);
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      } else if (currentScrollY < lastScrollY) {
        setIsVisible(true);
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      } else if (currentScrollY > lastScrollY) {
        setIsVisible(true);
        if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
        hideTimerRef.current = setTimeout(() => {
          setIsVisible(false);
        }, 1200);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    };
  }, [lastScrollY]);

  const isHome = pathname === "/" || pathname === "/vi" || pathname === "/en";
  const isApp = pathname.startsWith("/dashboard") || pathname.startsWith("/tree");

  const getHashLink = (hash: string) => {
    return isHome ? hash : `/${hash}`;
  };

  const pageTitle = useMemo(() => {
    const p = pathname || "";

    // Strategy based mapping for route titles
    const routeStrategies = [
      { match: () => p === "/dashboard", title: "Tổng quan hệ thống" },
      { match: () => p === "/dashboard/profile/edit", title: "Cập nhật hồ sơ" },
      { match: () => p === "/dashboard/profile", title: "Bảo mật tài khoản" },
      { match: () => p.startsWith("/dashboard/genealogy"), title: "Hồ sơ Gia phả" },
      { match: () => p.startsWith("/dashboard/new"), title: "Tạo gia phả mới" },
      { match: () => p.startsWith("/dashboard/join"), title: "Tham gia gia phả" },
      { match: () => p.startsWith("/dashboard/settings"), title: "Cài đặt & Bảo mật" },
      { match: () => p.startsWith("/tree/") && p.endsWith("/members"), title: "Nhánh thành viên" },
      { match: () => p.startsWith("/tree/") && p.endsWith("/activity"), title: "Dòng thời gian" },
      { match: () => p.startsWith("/tree/") && p.endsWith("/verification"), title: "Xác minh phả hệ" },
      { match: () => p.startsWith("/tree/") && p.endsWith("/settings"), title: "Cấu hình" },
      { match: () => p.startsWith("/tree/") && p.endsWith("/view"), title: "Phả đồ" },
      { match: () => p.startsWith("/tree/"), title: "Xem Cây Gia phả" },
    ];

    const matchedStrategy = routeStrategies.find(strategy => strategy.match());
    return matchedStrategy ? matchedStrategy.title : "Bảng điều khiển";
  }, [pathname]);

  if (isApp) {
    return (
      <nav className={cn(
        "fixed top-0 w-full z-40 border-b border-stone-200/60 bg-white/80 backdrop-blur-xl transition-transform duration-500",
        !isVisible && "-translate-y-full"
      )}>
        <div className="mx-auto h-16 w-full px-4 sm:px-6 flex items-center justify-between gap-4 relative">
          <div className="flex items-center gap-3 min-w-0 flex-1 relative z-10">
            <button
              type="button"
              className="lg:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 shadow-sm hover:bg-stone-50 active:scale-95 transition-all"
              onClick={onMenuClick}
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden h-6 w-px shrink-0 bg-stone-200 sm:block lg:hidden" />

            <Link
              href="/"
              className="hidden sm:flex shrink-0 items-center rounded-lg transition-transform hover:scale-[1.02] active:scale-95"
            >
              <Image
                src="/logo-row.png"
                alt="Dòng Tộc Việt Nam"
                width={450}
                height={178}
                priority
                className="h-11 w-auto max-w-[160px] object-contain object-left"
              />
            </Link>

            <div className="hidden min-w-0 items-center gap-2 lg:flex ml-2">
              <ChevronRight className="h-4 w-4 shrink-0 text-stone-500" />
              <div className="flex items-center gap-2 py-1 px-3 bg-stone-50 rounded-full border border-stone-100 max-w-[200px]">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse shrink-0" />
                <span className="truncate text-[11px] font-black uppercase tracking-widest text-stone-500">{pageTitle}</span>
              </div>
            </div>
          </div>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 sm:hidden flex items-center justify-center z-0">
            <Link href="/dashboard" className="flex items-center transition-all hover:scale-105 active:scale-95">
              <Image
                src="/logo-row.png"
                alt="Dòng Tộc Việt Nam"
                width={450}
                height={178}
                priority
                className="h-12 w-auto object-contain"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0 relative z-10">
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className={cn(
                  "group flex items-center gap-2.5 rounded-2xl border bg-white p-1.5 pr-4 sm:pr-4 transition-all duration-300",
                  "max-sm:border-0 max-sm:bg-transparent max-sm:p-0 max-sm:shadow-none",
                  userMenuOpen
                    ? "border-accent ring-4 ring-accent/5 shadow-lg"
                    : "border-stone-200 shadow-sm hover:border-stone-300 hover:shadow-md active:scale-95"
                )}
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-stone-100 bg-stone-50 shadow-inner group-hover:scale-110 transition-transform max-sm:border-0 max-sm:rounded-full">
                  <Image src={getAvatarSrc(user?.avatar)} alt="Avatar" fill className="object-cover" sizes="40px" />
                </div>
                <div className="hidden sm:flex flex-col items-start truncate max-w-[120px]">
                  <span className="block text-[12px] font-black text-stone-900 truncate leading-none mb-1">
                    {user?.fullname || user?.name || "Tài khoản"}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="block text-[9px] font-bold uppercase tracking-widest text-accent bg-accent/5 px-1.5 py-0.5 rounded leading-none">
                      Chủ gia tộc
                    </span>
                  </div>
                </div>
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-3 w-72 overflow-hidden rounded-3xl sm:rounded-4xl border border-stone-200 bg-stone-900 shadow-2xl animate-in zoom-in-95 slide-in-from-top-2 duration-200 ring-1 ring-black/5">
                  <div className="relative px-6 py-8 text-white overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/wood-pattern.png')]" />
                    <div className="absolute inset-0 bg-linear-to-t from-stone-900 via-stone-900/60 to-transparent" />
                    <div className="relative z-10 flex items-center gap-4">
                      <div className="h-14 w-14 rounded-2xl border-2 border-white/30 p-1 bg-white/10 shrink-0 shadow-lg">
                        <Image src={getAvatarSrc(user?.avatar)} className="h-full w-full object-cover rounded-xl" alt="Avatar" width={48} height={48} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-heading text-lg font-black truncate leading-tight">{user?.fullname || "Tài khoản"}</p>
                        <p className="text-[12px] text-stone-500 font-bold uppercase tracking-widest truncate mt-1 opacity-80">{user?.email || "Chưa cập nhật email"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-white">
                    <div className="grid grid-cols-1 gap-1">
                      <MenuButton href="/" icon={LayoutDashboard} label="Về Trang chủ" onClick={() => setUserMenuOpen(false)} />
                      <div className="my-1 border-t border-stone-100" />
                      <MenuButton href="/dashboard" icon={LayoutDashboard} label="Bảng tổng quan" onClick={() => setUserMenuOpen(false)} />
                      <MenuButton href="/dashboard/genealogy" icon={TreeDeciduous} label="Hệ thống Gia phả" onClick={() => setUserMenuOpen(false)} />
                      <MenuButton href="/dashboard/profile/edit" icon={UserCog} label="Hồ sơ cá nhân" onClick={() => setUserMenuOpen(false)} />
                      <MenuButton href="/dashboard/settings" icon={Settings} label="Cài đặt hệ thống" onClick={() => setUserMenuOpen(false)} />
                    </div>

                    <div className="mt-3 pt-3 border-t border-stone-200">
                      <button
                        type="button"
                        className="w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl text-stone-500 hover:bg-red-50 hover:text-red-600 transition-all group/logout"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                          window.location.replace("/login");
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <LogOut className="h-4.5 w-4.5 group-hover/logout:-translate-x-1 transition-transform" />
                          <span className="text-[12px] font-black uppercase tracking-widest">Đăng xuất ngay</span>
                        </div>
                        <ChevronRight className="h-4 w-4 opacity-30 group-hover/logout:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
    );
  }

  // Fallback for non-app areas (Landing / Home)
  return (
    <nav className={cn(
      "fixed top-0 w-full z-100 transition-all duration-500",
      isScrolled ? "pt-2 px-2" : "pt-0 px-0",
      !isVisible && "-translate-y-full"
    )}>
      <div className={cn(
        "mx-auto flex items-center justify-between transition-all duration-500 border-x-0 border-t-0",
        isScrolled
          ? "max-w-[1350px] h-16 rounded-full border bg-white/90 backdrop-blur-md border-stone-200 shadow-xl shadow-stone-200/40 px-3"
          : "max-w-full h-20 rounded-none border-b border-transparent bg-transparent px-2 sm:px-8"
      )}>
        <div className="flex items-center gap-4 sm:gap-12">
          <Link href="/" className="flex items-center transition-transform hover:scale-105 active:scale-95">
            <Image
              src="/logo-row.png"
              alt="Dòng Tộc Việt Nam"
              width={450}
              height={178}
              className={cn(
                "object-contain transition-all duration-500",
                isScrolled ? "w-28 sm:w-32" : "w-32 sm:w-40"
              )}
            />
          </Link>

          <div className="hidden md:flex items-center gap-8 text-[12px] font-black uppercase tracking-[0.15em] text-stone-500">
            <NavItem href={getHashLink("#features")}>Tính năng</NavItem>
            <NavItem href={getHashLink("#heritage")}>Di sản</NavItem>
            <NavItem href="/explorer">Mạng lưới gia phả</NavItem>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-6">
          {isHydrated && isLoggedIn ? (
            <Button
              asChild
              sliding
              className={cn("rounded-full px-4 py-3 sm:px-8 h-auto text-[10px] sm:text-[12px] font-black uppercase tracking-widest sm:tracking-[0.18em] shadow-xl shadow-accent/20 transition-all active:scale-95", isScrolled && "rounded-full!")}
            >
              <Link href="/dashboard" className="flex items-center gap-2 ">
                <LayoutDashboard className="h-4 w-4" />
                Vào Dashboard
              </Link>
            </Button>
          ) : (
            <>
              <Link href="/login" className="hidden sm:inline text-[12px] font-black uppercase tracking-widest text-stone-500 hover:text-stone-900 transition-all px-2">
                Đăng nhập
              </Link>
              <Button sliding className={cn("shadow-none", isScrolled && "rounded-full!")}>
                <Link href="/register">Tham gia ngay</Link>
              </Button>
            </>
          )}

          <button
            className="md:hidden p-2 text-stone-900 bg-stone-100 rounded-lg"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-4 right-4 bg-white rounded-3xl border border-stone-200 p-6 flex flex-col gap-5 animate-in slide-in-from-top-4 zoom-in-95 duration-300 shadow-2xl ring-1 ring-black/5">
          <MobileNavItem href={getHashLink("#features")} onClick={() => setIsMobileMenuOpen(false)}>Tính năng</MobileNavItem>
          <MobileNavItem href={getHashLink("#heritage")} onClick={() => setIsMobileMenuOpen(false)}>Di sản Việt</MobileNavItem>
          <MobileNavItem href="/explorer" onClick={() => setIsMobileMenuOpen(false)}>Mạng lưới gia phả</MobileNavItem>

          <div className="pt-3 border-t border-stone-100 flex flex-col gap-4">
            {isHydrated && isLoggedIn ? (
              <Button asChild variant="default" className="text-[12px] font-black uppercase tracking-widest h-12 rounded-2xl">
                <Link href="/dashboard" className="flex items-center justify-center gap-2">
                  <LayoutDashboard className="h-4 w-4" />
                  Vào Dashboard
                </Link>
              </Button>
            ) : (
              <Button asChild variant="default" className="text-[12px] font-black uppercase tracking-widest h-12 rounded-2xl">
                <Link href="/login" className="text-center py-2 text-[12px] font-black uppercase">Đăng nhập ngay</Link>
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

function NavItem({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="relative group overflow-hidden py-1">
      <span className="block group-hover:-translate-y-full transition-transform duration-300">{children}</span>
      <span className="absolute top-full left-0 block group-hover:-translate-y-full transition-transform duration-300 text-accent">{children}</span>
    </Link>
  );
}

function MobileNavItem({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="text-sm font-black uppercase tracking-widest text-stone-500 hover:text-accent transition-colors flex items-center justify-between group"
      onClick={onClick}
    >
      {children}
      <ChevronRight className="h-4 w-4 text-stone-500 group-hover:translate-x-1 transition-transform" />
    </Link>
  );
}

function MenuButton({ href, icon: Icon, label, onClick }: { href: string; icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3.5 px-4 py-3 rounded-xl text-stone-500 hover:bg-white hover:text-stone-900 transition-all hover:shadow-sm group border border-transparent hover:border-stone-100"
    >
      <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center group-hover:bg-accent/5 group-hover:text-accent transition-colors shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <span className="text-[12px] font-black uppercase tracking-widest">{label}</span>
    </Link>
  );
}
