"use client";

import { TwoFACodeModal } from "@/components/auth/TwoFACodeModal";
import { TwoFADownloadGuideModal } from "@/components/auth/TwoFADownloadGuideModal";
import AppLayout from "@/components/layout/AppLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { QUERY_KEY_AUTH_2FA_SETUP } from "@/lib/constants/index";
import { AuthService } from "@/lib/services/auth";
import { getApiErrorMessage } from "@/lib/services/error-handler";
import { useAuth } from "@/lib/state/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CircleHelp, Copy, KeyRound, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

export default function DashboardSettingsTwoFAPage() {
  const queryClient = useQueryClient();
  const { user, refetchUser, isLoading: authLoading } = useAuth();
  const twoFaEnabled = Boolean(user?.mfa);
  const [modalMode, setModalMode] = useState<"enable" | "disable" | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  const setupQuery = useQuery({
    queryKey: QUERY_KEY_AUTH_2FA_SETUP,
    queryFn: () => AuthService.setup2FA(),
    enabled: !authLoading && Boolean(user) && !twoFaEnabled,
    staleTime: 0,
  });

  const enableMutation = useMutation({
    mutationFn: (code: string) => AuthService.enable2FA({ code }),
  });
  const disableMutation = useMutation({
    mutationFn: (code: string) => AuthService.disable2FA({ code }),
  });

  const onEnable = async (code: string) => {
    try {
      const res = await enableMutation.mutateAsync(code.trim());
      queryClient.removeQueries({ queryKey: QUERY_KEY_AUTH_2FA_SETUP });
      setModalMode(null);
      await refetchUser();
      toast.success(res.message || "Đã bật 2FA.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Bật 2FA thất bại."));
    }
  };

  const onDisable = async (code: string) => {
    try {
      const res = await disableMutation.mutateAsync(code.trim());
      queryClient.invalidateQueries({ queryKey: QUERY_KEY_AUTH_2FA_SETUP });
      setModalMode(null);
      await refetchUser();
      toast.success(res.message || "Đã tắt 2FA.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Tắt 2FA thất bại."));
    }
  };

  const copySecret = async (secret: string) => {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      toast.error("Không copy được mã bí mật.");
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-5">
        <Link
          href="/dashboard/settings"
          className="inline-flex items-center text-sm font-semibold text-stone-500 transition-colors hover:text-stone-900"
        >
          ← Quay lại bảo mật
        </Link>

        <header>
          <h1 className="font-heading text-2xl font-extrabold text-stone-900 md:text-3xl">
            Xác thực hai bước (2FA)
          </h1>
          <p className="mt-2 text-sm text-stone-500">Bảo vệ tài khoản bằng mã 6 số từ ứng dụng xác thực.</p>
        </header>

        <section className="overflow-hidden rounded-4xl bg-white p-6 shadow-sm md:p-8">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-stone-900">
              <ShieldCheck className="h-5 w-5 text-accent" />
              Trạng thái bảo vệ
              <Badge variant={twoFaEnabled ? "success" : "outline"} className="ml-2">
                {twoFaEnabled ? "Đã bật" : "Đang tắt"}
              </Badge>
            </h2>
          </div>
          <div className="mt-5 space-y-4">
            {!twoFaEnabled ? (
              <div className="space-y-4">
                <div className="flex flex-col items-center justify-center space-y-6 py-4">
                  <div className="flex w-full items-center justify-between">
                    <p className="text-sm font-medium text-stone-500">Thiết lập ứng dụng xác thực</p>
                    <Button variant="ghost" size="sm" onClick={() => setShowGuide(true)} className="h-8 gap-1.5 text-stone-500">
                      <CircleHelp className="h-4 w-4" />
                      Hướng dẫn
                    </Button>
                  </div>

                  {setupQuery.isPending ? (
                    <div className="flex h-64 w-full items-center justify-center rounded-3xl border-2 border-dashed border-stone-100 bg-stone-50/50">
                      <p className="text-sm text-stone-500">Đang tải mã cài đặt 2FA...</p>
                    </div>
                  ) : setupQuery.isError ? (
                    <div className="flex h-64 w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed border-red-100 bg-red-50/30 p-6 text-center">
                      <p className="text-sm text-red-600">
                        {getApiErrorMessage(setupQuery.error, "Không tải được dữ liệu 2FA.")}
                      </p>
                      <Button variant="outline" size="sm" onClick={() => setupQuery.refetch()} className="mt-4">
                        Thử lại
                      </Button>
                    </div>
                  ) : (
                    <div className="w-full space-y-6">
                      {setupQuery.data?.qrCodeUrl ? (
                        <div className="flex flex-col items-center gap-4">
                          <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-md transition-shadow hover:shadow-lg">
                            <Image
                              src={setupQuery.data.qrCodeUrl}
                              alt="2FA QR"
                              width={220}
                              height={220}
                              unoptimized
                              className="h-48 w-48 rounded-lg object-contain md:h-56 md:w-56"
                            />
                          </div>
                          <p className="max-w-[280px] text-center text-[13px] leading-relaxed text-stone-500">
                            Quét mã QR bằng ứng dụng xác thực (như Google Authenticator hoặc Microsoft Authenticator)
                          </p>
                        </div>
                      ) : null}

                      {setupQuery.data?.secret ? (
                        <div className="mx-auto w-full max-w-sm rounded-2xl border border-stone-200 bg-stone-50 p-5">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-[12px] font-bold uppercase tracking-widest text-stone-500">Mã bí mật (Secret key)</p>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 gap-1 text-[12px] font-bold text-stone-500 hover:text-stone-900"
                              onClick={() => copySecret(setupQuery.data?.secret ?? "")}
                            >
                              {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                              {copied ? "ĐÃ COPY" : "SAO CHÉP"}
                            </Button>
                          </div>
                          <code className="mt-2.5 block break-all rounded-xl border border-stone-200 bg-white px-4 py-3 text-center font-mono text-sm font-medium text-stone-800 shadow-sm">
                            {setupQuery.data.secret}
                          </code>
                        </div>
                      ) : null}
                    </div>
                  )}

                  <hr className="w-full border-stone-100" />

                  <Button onClick={() => setModalMode("enable")} className="h-11 w-full px-8 sm:w-auto">
                    <KeyRound className="h-4 w-4" />
                    Bật 2FA
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" onClick={() => setModalMode("disable")} className="w-full sm:w-auto">
                Tắt 2FA
              </Button>
            )}
          </div>
        </section>

        <TwoFACodeModal
          open={modalMode === "enable"}
          submitLabel="Xác minh để bật 2FA"
          loading={enableMutation.isPending}
          onClose={() => setModalMode(null)}
          onSubmit={onEnable}
        />
        <TwoFACodeModal
          open={modalMode === "disable"}
          submitLabel="Xác minh để tắt 2FA"
          loading={disableMutation.isPending}
          onClose={() => setModalMode(null)}
          onSubmit={onDisable}
        />
        <TwoFADownloadGuideModal open={showGuide} onClose={() => setShowGuide(false)} />
      </div>
    </AppLayout>
  );
}
