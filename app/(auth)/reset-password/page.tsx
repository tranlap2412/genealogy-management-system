import { ResetPasswordClient } from "@/app/(auth)/reset-password/reset-password-client";
import { Suspense } from "react";

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordClient />
    </Suspense>
  );
}

