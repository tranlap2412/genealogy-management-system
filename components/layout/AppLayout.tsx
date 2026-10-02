'use client';

import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/lib/state/AuthContext';
import { X } from 'lucide-react';
import Image from "next/image";
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const SIDEBAR_COLLAPSED_KEY = "genealogy-sidebar-collapsed";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [hasMounted, setHasMounted] = useState(false);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { isLoggedIn, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    queueMicrotask(() => {
      setHasMounted(true);
      try {
        if (window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1") {
          setIsSidebarCollapsed(true);
        }
      } catch {
        // ignore
      }
    });
  }, []);

  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed((v) => {
      const next = !v;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    if (isLoading) return;
    if (!isLoggedIn) {
      const redirect = encodeURIComponent(pathname || "/dashboard");
      router.replace(`/login?redirect=${redirect}`);
    }
  }, [isLoggedIn, isLoading, pathname, router]);

  if (!hasMounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <div className="inline-block h-10 w-10 animate-spin rounded-full border-2 border-stone-300 border-t-transparent" />
          <p className="mt-4 text-stone-500 text-sm font-semibold">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) return null;

  return (
    <div className="flex min-h-screen flex-col bg-stone-50">
      <Navbar
        onMenuClick={() => setIsMobileMenuOpen(true)}
      />

      <div className="relative flex min-h-0 flex-1 flex-col pt-16 lg:flex-row">
        <Sidebar
          collapsed={isSidebarCollapsed}
          showHeader={false}
          onToggleCollapsed={toggleSidebarCollapsed}
        />

        <main className="min-w-0 flex-1 bg-stone-50/30">
          <div className="mx-auto w-full max-w-[1350px] px-4 py-5">
            {children}
          </div>
        </main>
      </div>

      {isMobileMenuOpen ? (
        <>
          <div
            className="fixed inset-0 z-[100] bg-stone-950/50 backdrop-blur-sm lg:hidden"
            aria-hidden
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div
            className="fixed inset-y-0 left-0 z-[100] w-80 max-w-[85vw] bg-white shadow-2xl lg:hidden"
            role="dialog"
            aria-label="Navigation menu"
          >
            <div className="h-16 border-b border-stone-100 flex items-center justify-between gap-3 px-4">
              <div className="flex min-w-0 flex-1 items-center py-0.5">
                <Image
                  src="/logo-row.png"
                  alt="Dòng Tộc Việt Nam"
                  width={450}
                  height={178}
                  className="h-9 w-auto max-w-44 object-contain object-left sm:h-10"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 shadow-sm hover:bg-stone-50"
                aria-label="Đóng menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <Sidebar
              variant="mobile"
              onNavigate={() => setIsMobileMenuOpen(false)}
              className="h-[calc(100vh-4rem)]"
              showHeader={false}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
