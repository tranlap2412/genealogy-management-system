import { VerifyOtpClient } from "@/app/(auth)/verify-otp/verify-otp-client";
import { Suspense } from "react";

export default function VerifyOtpPage() {
  return (
    <Suspense>
      <VerifyOtpClient />
    </Suspense>
  );
}

