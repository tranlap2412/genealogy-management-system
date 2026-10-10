'use client';

import { Loader } from "@/components/common/Loader";
import { PionePattern } from "@/components/common/PionePattern";
import AppLayout from '@/components/layout/AppLayout';
import { Button } from "@/components/ui/button";
import { getGenealogyRolePill } from '@/lib/mappers/role';
import { GenealogyService } from '@/lib/services/genealogy';
import { useAuth } from '@/lib/state/AuthContext';
import type { GenealogyTree, GenealogyTreeListItem } from '@/lib/types/genealogy';
import { cn, formatDate } from '@/lib/utils/index';
import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Fingerprint,
  Plus,
  Search,
  ShieldCheck,
  TreeDeciduous,
  Users
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [trees, setTrees] = useState<GenealogyTreeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [counts, setCounts] = useState({
    trees: 0,
    members: 0,
    verified: 0,
    snapshots: 0
  });

  const displayName = (user?.fullname || user?.email || "Thành viên").trim();

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await GenealogyService.listTrees({ page: 1, limit: 10 });
        setTrees(res.rows);
        setCounts(prev => ({ ...prev, trees: res.count }));
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <AppLayout>
      <header className="mb-6 sm:mb-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6 mb-8 sm:mb-10">
          <div className="w-full min-w-0 pr-4">
            <p className="text-[11px] sm:text-[13px] font-semibold text-accent uppercase tracking-[0.15em] mb-1 sm:mb-2 flex items-center gap-2">
              <span className="w-6 h-px bg-accent/30"></span>
              Bảng điều khiển
            </p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-heading font-extrabold text-stone-900 mb-1 sm:mb-2 leading-tight break-words">
              Xin chào, <span className="text-accent italic">{displayName}</span>
            </h1>
            <div className="bg-stone-100/50 rounded-xl p-2 sm:p-0 sm:bg-transparent">
              <p className="text-stone-500 text-[13px] sm:text-base font-medium">
                {loading ? "Đang tải dữ liệu..." : (
                  <>Đang quản lý <span className="font-bold text-stone-900">{counts.trees} gia phả</span> trên hạ tầng Pione Trace.</>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-row items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <Button variant={"tonal"} asChild className="flex-1 sm:w-auto rounded-full h-11 sm:h-12 px-3 sm:px-6">
              <Link href="/dashboard/genealogy" className="group flex items-center justify-center">
                <Search className="w-3.5 h-3.5 text-stone-500 group-hover:text-accent transition-colors mr-1.5 sm:mr-2" />
                <span className="text-[11px] sm:text-sm whitespace-nowrap">Tra cứu gia phả</span>
              </Link>
            </Button>
            <Button asChild className="flex-1 sm:w-auto rounded-full h-11 sm:h-12 px-3 sm:px-6 shadow-md shadow-accent/10">
              <Link href="/dashboard/genealogy/create" className="flex items-center justify-center">
                <Plus className="w-3.5 h-3.5 mr-1.5 sm:mr-2" />
                <span className="text-[11px] sm:text-sm whitespace-nowrap">Tạo mới gia phả</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-10 sm:mb-12">
        <StatCard
          icon={TreeDeciduous}
          label="Tổng gia phả"
          value={counts.trees}
          trend="Số lượng cây"
          color="gold"
          loading={loading}
        />
        <StatCard
          icon={Users}
          label="Thành viên"
          value={null}
          trend="Tổng số người"
          color="blue"
          loading={loading}
        />
        <StatCard
          icon={ShieldCheck}
          label="Xác minh"
          value={null}
          trend="Pione Trace Verified"
          color="emerald"
          loading={loading}
        />
        <StatCard
          icon={Fingerprint}
          label="Pione Trace"
          value={null}
          trend="Dữ liệu đã neo"
          color="purple"
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 sm:gap-10">
        <div className="xl:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-heading font-bold text-stone-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-accent" /> Gia phả của tôi
            </h2>
            <Link href="/dashboard/genealogy" className="text-[13px] font-semibold text-stone-500 hover:text-accent transition-colors flex items-center gap-1">
              Xem tất cả <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {loading ? (
              <div className="col-span-full py-12 flex items-center justify-center">
                <Loader message="Đang tải gia phả..." />
              </div>
            ) : trees.length > 0 ? (
              trees.slice(0, 3).map((item: GenealogyTreeListItem) => {
                const row = item as GenealogyTree & { tree?: GenealogyTree; role?: string };
                const tree = row.tree ?? row;
                const userRole = row.role ?? row.user_role;

                return (
                  <Link
                    key={tree.id}
                    href={`/dashboard/genealogy/${tree.id}`}
                    className="group relative overflow-hidden rounded-[2rem] sm:rounded-3xl border border-stone-200 bg-stone-50/40 p-5 transition-all duration-300 hover:shadow-xl hover:shadow-stone-200/50 hover:bg-white hover:-translate-y-1"
                  >
                    <div className="absolute top-0 left-0 w-1.5 h-0 bg-accent transition-all duration-300 group-hover:h-full z-10" />

                    <PionePattern opacity={0.04} size="45%" />

                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform">
                        <TreeDeciduous className="w-5 h-5" />
                      </div>
                      {userRole && (
                        <span className={cn(
                          "border px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider",
                          getGenealogyRolePill(userRole).className
                        )}>
                          {getGenealogyRolePill(userRole).label}
                        </span>
                      )}
                    </div>

                    <div className="relative z-10">
                      <h3 className="text-lg sm:text-xl font-heading font-black text-stone-900 mb-2 group-hover:text-accent transition-colors truncate">{tree.name}</h3>
                      <p className="text-[13px] sm:text-[0.95rem] font-semibold text-stone-500 mb-3 line-clamp-2 leading-relaxed h-10 sm:h-12 overflow-hidden">
                        {tree.description || "Gia phả dòng tộc " + tree.name}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-stone-200 relative z-10">
                      <div className="text-[11px] font-bold uppercase tracking-widest text-stone-500">
                        {formatDate(tree.created_at)}
                      </div>
                      <div className="text-accent font-bold text-[12px] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Chi tiết <ExternalLink className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full py-12 text-center border-2 border-dashed border-stone-200 rounded-[2rem] bg-stone-50/30">
                <p className="text-sm text-stone-500">Bạn chưa có gia phả nào.</p>
              </div>
            )}

            {!loading && (
              <Link
                href="/dashboard/genealogy/create"
                className="relative p-6 rounded-[2rem] sm:rounded-3xl border-2 border-dashed border-stone-300 hover:border-accent bg-white/50 transition-all flex flex-col items-center justify-center text-center group h-full min-h-[180px] sm:min-h-[200px]"
              >
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 bg-white rounded-full border border-stone-200 flex items-center justify-center mb-4 shadow-sm group-hover:-translate-y-1 group-hover:shadow-md group-hover:border-accent/20 transition-all">
                    <Plus className="w-5 h-5 text-stone-500 group-hover:text-accent transition-colors" />
                  </div>
                  <h3 className="text-sm font-heading font-bold text-stone-700 group-hover:text-stone-900 transition-colors">Tạo gia phả mới</h3>
                </div>
              </Link>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-heading font-bold text-stone-900 flex items-center gap-2 mb-2">
            <Activity className="w-5 h-5 text-emerald-600" /> Hoạt động gần đây
          </h2>

          <div className="bg-white/50 p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border border-dashed border-stone-200 shadow-sm text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 border border-stone-100 shadow-sm">
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-stone-500" />
            </div>
            <p className="text-[11px] sm:text-[13px] text-stone-500 font-black uppercase tracking-[0.18em] mb-2">Thông báo</p>
            <p className="text-[13px] sm:text-sm text-stone-500 leading-relaxed italic px-2 sm:px-4">
              Hệ thống đang tích hợp dữ liệu Hoạt động thời gian thực từ Pione Trace Network.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function StatCard({ icon: Icon, label, value, trend, color, loading }: {
  icon: LucideIcon;
  label: string;
  value: number | string | null;
  trend: string;
  color: string;
  loading?: boolean;
}) {
  const colorMap: Record<string, { bg: string; border: string; text: string; trendColor: string }> = {
    blue: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', trendColor: 'text-blue-600' },
    gold: { bg: 'bg-accent/5', border: 'border-accent/20', text: 'text-accent', trendColor: 'text-accent' },
    emerald: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', trendColor: 'text-emerald-600' },
    purple: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-600', trendColor: 'text-indigo-600' },
  };

  const theme = colorMap[color];

  return (
    <div className="bg-white p-5 sm:p-6 rounded-[2rem] sm:rounded-4xl border border-stone-200 hover:border-accent/40 hover:shadow-xl transition-all shadow-sm group relative overflow-hidden">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mb-4 sm:mb-5 border ${theme.bg} ${theme.border} group-hover:scale-110 transition-transform shadow-sm`}>
        <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${theme.text}`} />
      </div>

      <p className="text-[10px] sm:text-[12px] font-black text-stone-500 uppercase tracking-[0.15em] sm:tracking-[0.18em] mb-1 sm:mb-2">{label}</p>

      <div className="flex items-center justify-start gap-1 sm:gap-2 flex-wrap">
        {loading ? (
          <div className="h-8 w-20 bg-stone-100 animate-pulse rounded-lg" />
        ) : (
          <h3 className="text-2xl sm:text-3xl font-heading font-black text-stone-900 tracking-tight leading-none">
            {value === null ? "—" : value}
          </h3>
        )}
        <span className={`text-[10px] sm:text-[13px] font-bold ${theme.trendColor} opacity-70 whitespace-nowrap pt-0.5`}>
          {trend}
        </span>
      </div>

      <div className={cn("absolute bottom-0 left-0 h-1 w-0 transition-all duration-500 group-hover:w-full", theme.bg.replace('bg-', 'bg-'))} />
    </div>
  );
}
