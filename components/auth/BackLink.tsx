import { cn } from "@/lib/utils/index";
import Link from "next/link";

type BackLinkProps = {
  href: string;
  children: React.ReactNode;
  className?: string;
};

export function BackLink({ href, children, className }: BackLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "text-sm font-bold text-accent hover:underline underline-offset-4",
        className
      )}
    >
      {children}
    </Link>
  );
}

