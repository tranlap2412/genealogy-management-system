import { GuestGuard } from "@/components/auth/GuestGuard";
import { Suspense } from "react";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <Suspense fallback={null}>
            <GuestGuard>{children}</GuestGuard>
        </Suspense>
    );
}
