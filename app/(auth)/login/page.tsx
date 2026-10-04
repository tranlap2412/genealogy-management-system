import { LoginClient } from "@/app/(auth)/login/login-client";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginClient />
    </Suspense>
  );
}
