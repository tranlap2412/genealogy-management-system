'use client';

import { useGenealogyTree } from '@/lib/hooks/use-genealogy';
import { useGenealogyPermissions } from '@/lib/hooks/use-genealogy-permissions';
import { useAuth } from '@/lib/state/AuthContext';
import { cn } from '@/lib/utils/index';
import {
  Home,
  LayoutDashboard, LogOut, MapPin, Network, PanelLeftClose,
  PanelLeftOpen, PlusCircle, Settings, Table as TableIcon, TreeDeciduous,
  Users
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
  collapsed?: boolean;
  variant?: 'desktop' | 'mobile';
  showHeader?: boolean;
  onToggleCollapsed?: () => void;
}

export function Sidebar({
  className,
  onNavigate,
  collapsed = false,
  variant = 'desktop',
  showHeader = true,
  onToggleCollapsed,
}: SidebarProps) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const { logout, user } = useAuth();
  const treeId = params?.id as string;
  const searchParams = useSearchParams();
  const { data: treeData } = useGenealogyTree(treeId);
  const treeUserRole = treeData?.tree?.user_role;
  const { canAccessCollaboration, canAccessSettings } = useGenealogyPermissions(treeUserRole);
  const [peekOpen, setPeekOpen] = useState(false);

  const mainNav = [
    { name: 'Về Trang chủ', icon: Home, href: '/' },
    { name: 'Tổng quan', icon: LayoutDashboard, href: '/dashboard' },
    { name: 'Hệ thống Gia phả', icon: TreeDeciduous, href: '/dashboard/genealogy' },
    { name: 'Hồ sơ cá nhân', icon: Settings, href: '/dashboard/settings' },
  ];

  const treeNav = treeId
    ? [
      { name: 'Tổng quan gia phả', icon: LayoutDashboard, href: `/dashboard/genealogy/${treeId}?view=overview`, show: true },
      { name: 'Phả đồ', icon: Network, href: `/dashboard/genealogy/${treeId}?view=tree`, show: true },
      { name: 'Danh sách thành viên', icon: TableIcon, href: `/dashboard/genealogy/${treeId}?view=table`, show: true },
      { name: 'Bản đồ phân bố', icon: MapPin, href: `/dashboard/genealogy/${treeId}?view=map`, show: true },
      { name: 'Mời & Cấp quyền', icon: Users, href: `/dashboard/genealogy/${treeId}?view=collaboration`, show: canAccessCollaboration },
      { name: 'Cấu hình gia phả', icon: Settings, href: `/dashboard/genealogy/${treeId}?view=settings`, show: canAccessSettings },
    ].filter((item) => item.show)
    : [];

  const handleLinkClick = () => {
    onNavigate?.();
  };

  const handleLogout = () => {
    onNavigate?.();
    logout();
    router.push('/login');
  };

  const isMobile = variant === 'mobile';
  const showWide = isMobile || !collapsed || peekOpen;
  const narrow = !isMobile && collapsed && !peekOpen;

  const navItemClass = (active: boolean, extra?: string) =>
    cn(
      'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-[color,background-color,border-color,box-shadow] duration-200 group',
      narrow && 'justify-center px-0',
      active
        ? 'border border-accent-dark bg-accent text-white shadow-[0_2px_0_0_var(--color-accent-dark)]'
        : 'border border-transparent text-stone-500 hover:border-accent/15 hover:bg-accent/10 hover:text-stone-900',
      extra
    );

  const navIconClass = (active: boolean) =>
    cn(
      'h-4 w-4 shrink-0',
      active ? 'text-white' : 'text-stone-500 group-hover:text-accent'
    );

  const asideBody = (
    <>
      {showHeader ? (
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b border-stone-100',
            narrow ? 'justify-center px-0' : 'justify-between px-4'
          )}
        >
          <Link
            href="/"
            className={cn('flex min-w-0 items-center overflow-hidden py-0.5', narrow && 'justify-center')}
            aria-label="Dòng Tộc Việt Nam"
          >
            {showWide ? (
              <Image
                src="/logo-row.png"
                alt="Dòng Tộc Việt Nam"
                width={450}
                height={178}
                className="h-9 w-full max-w-44 object-contain object-left sm:h-10"
              />
            ) : (
              <span className="relative block h-9 w-9 shrink-0">
                <Image src="/logo-icon.png" alt="" fill className="object-contain" sizes="36px" />
              </span>
            )}
          </Link>
        </div>
      ) : null}

      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col',
          narrow ? 'px-2 pb-3 pt-3' : showHeader ? 'p-3' : 'p-3 pt-4'
        )}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="space-y-1.5 pb-6">
            {showWide ? (
              <p className="mb-3 px-3 text-[12px] font-semibold uppercase tracking-wider text-stone-500">
                Menu chính
              </p>
            ) : null}
            {mainNav.map((item) => {
              const active =
                item.href === "/dashboard/settings"
                  ? pathname === "/dashboard/settings" ||
                  pathname.startsWith("/dashboard/settings/") ||
                  pathname === "/dashboard/profile" ||
                  pathname.startsWith("/dashboard/profile/")
                  : pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={handleLinkClick}
                  className={navItemClass(active)}
                  title={narrow ? item.name : undefined}
                >
                  <item.icon className={navIconClass(active)} />
                  {showWide ? item.name : null}
                </Link>
              );
            })}
          </div>

          {treeId ? (
            <div className="space-y-1.5 pb-3">
              {showWide ? (
                <div className="px-3 mb-4 pt-4 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-accent/60 mb-1">
                      Dòng tộc đang xem
                    </p>
                    <h3 className="text-[13px] font-black text-stone-900 truncate max-w-[140px] font-heading">
                      {treeData?.tree?.name || "Đang tải..."}
                    </h3>
                  </div>
                  <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.3)] shrink-0" />
                </div>
              ) : (
                <div className="border-t border-stone-100 mt-4 pt-4" />
              )}
              {treeNav.map((item) => {
                const url = new URL(item.href, "http://localhost");
                const viewParam = url.searchParams.get("view");
                const currentView = searchParams.get("view") || "tree";

                const active = pathname === url.pathname && currentView === viewParam;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={handleLinkClick}
                    className={navItemClass(active)}
                    title={narrow ? item.name : undefined}
                  >
                    <item.icon className={navIconClass(active)} />
                    {showWide ? item.name : null}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>

        <div
          className={cn(
            'mt-auto shrink-0 space-y-0.5 border-t border-stone-100 pt-4',
            isMobile && 'pb-20 md:pb-0'
          )}
        >
          <Link
            href="/dashboard/genealogy/create"
            onClick={handleLinkClick}
            className={navItemClass(false, 'w-full border border-transparent hover:border-accent/25')}
            title={narrow ? 'Tạo gia phả mới' : undefined}
          >
            <PlusCircle className="h-4 w-4 shrink-0 text-accent group-hover:text-accent-dark" />
            {showWide ? 'Tạo gia phả mới' : null}
          </Link>

          {!isMobile && onToggleCollapsed ? (
            <button
              type="button"
              onClick={onToggleCollapsed}
              className={cn(navItemClass(false), 'w-full text-left')}
              title={narrow ? (collapsed ? 'Mở rộng' : 'Thu gọn') : undefined}
              aria-label={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4 shrink-0 text-stone-500 group-hover:text-accent" aria-hidden />
              ) : (
                <PanelLeftClose className="h-4 w-4 shrink-0 text-stone-500 group-hover:text-accent" aria-hidden />
              )}
              {showWide ? (collapsed ? 'Mở rộng' : 'Thu gọn') : null}
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleLogout}
            className={cn(
              navItemClass(false),
              'w-full text-left text-stone-500 hover:bg-red-50/80 hover:text-red-700'
            )}
            title={narrow ? 'Đăng xuất' : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0 text-stone-500 group-hover:text-red-600" />
            {showWide ? 'Đăng xuất' : null}
          </button>
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <aside
        className={cn(
          'z-40 flex min-h-0 w-full flex-col border-stone-200 bg-white',
          'h-full border-r-0',
          className
        )}
      >
        {asideBody}
      </aside>
    );
  }

  return (
    <div
      className={cn(
        'relative isolate z-40 hidden shrink-0 overflow-visible transition-[width] duration-200 ease-out lg:block',
        showWide ? 'w-64' : 'w-16',
        peekOpen && 'z-50'
      )}
      onMouseEnter={() => {
        if (collapsed) setPeekOpen(true);
      }}
      onMouseLeave={() => setPeekOpen(false)}
    >
      <aside
        className={cn(
          'sticky top-16 flex h-[calc(100vh-4rem)] w-full flex-col border-r border-stone-200 bg-white shadow-sm',
          peekOpen && 'shadow-xl',
          className
        )}
      >
        {asideBody}
      </aside>
    </div>
  );
}
