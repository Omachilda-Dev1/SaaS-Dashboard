"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import MobileSidebar from "./MobileSidebar";
import { useAuth } from "@/context/AuthContext";
import { useHotel } from "@/context/HotelContext";
import { canAccess, homeFor } from "@/lib/permissions";
import { PageSkeleton } from "@/components/ui/Skeleton";

export default function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, loaded } = useAuth();
  const { ready } = useHotel();
  const isPublic = pathname === "/login";
  const allowed = !!user && canAccess(user.role, pathname);

  useEffect(() => {
    if (!loaded || isPublic) return;
    if (!user) router.replace("/login");
    else if (!allowed) router.replace(homeFor(user.role));
  }, [loaded, user, allowed, isPublic, router]);

  if (isPublic) return <>{children}</>;

  return (
    <div className="flex h-screen w-full overflow-hidden">
      <aside className="hidden md:block w-[232px] shrink-0 border-r border-border bg-subtle">
        <Sidebar />
      </aside>
      <MobileSidebar isOpen={open} onClose={() => setOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onMenuClick={() => setOpen(true)} />
        <main className="flex-1 overflow-y-auto scroll-thin">
          <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
            {loaded && ready && allowed ? children : <PageSkeleton />}
          </div>
        </main>
      </div>
    </div>
  );
}
