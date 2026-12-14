"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { getUserInfo, removeUser } from "@/services/auth.services";
import {
    LayoutDashboard, Package, ShoppingCart, Users, Settings, Truck, TicketPercent, ClipboardList,
    LogOut, Menu, X, ChevronRight, Tags
} from "lucide-react";

// ─── Nav config per role ──────────────────────────────────────────────────────
const navByRole: Record<string, { label: string; href: string; icon: React.ElementType }[]> = {
    admin: [
        { label: "Dashboard", href: "/dashboard/admin", icon: LayoutDashboard },
        { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
        { label: "Products", href: "/dashboard/admin/products", icon: Package },
        { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingCart },
        { label: "Delivery Zones", href: "/dashboard/admin/delivery-zones", icon: Truck },
        { label: "Promotions", href: "/dashboard/admin/promotions", icon: TicketPercent },
        { label: "Activity Log", href: "/dashboard/admin/activity-logs", icon: ClipboardList },
        { label: "Users", href: "/dashboard/admin/users", icon: Users },
        { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
    ],
    superadmin: [
        { label: "Dashboard", href: "/dashboard/superadmin", icon: LayoutDashboard },
        { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
        { label: "Products", href: "/dashboard/superadmin/products", icon: Package },
        { label: "Orders", href: "/dashboard/superadmin/orders", icon: ShoppingCart },
        { label: "Delivery Zones", href: "/dashboard/superadmin/delivery-zones", icon: Truck },
        { label: "Promotions", href: "/dashboard/superadmin/promotions", icon: TicketPercent },
        { label: "Activity Log", href: "/dashboard/superadmin/activity-logs", icon: ClipboardList },
        { label: "Users", href: "/dashboard/superadmin/users", icon: Users },
        // { label: "Roles", href: "/dashboard/superadmin/roles", icon: Shield },
        { label: "Settings", href: "/dashboard/superadmin/settings", icon: Settings },
    ],
    user: [
        { label: "Dashboard", href: "/dashboard/user", icon: LayoutDashboard },
        { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingCart },
        { label: "Settings", href: "/dashboard/user/settings", icon: Settings },
        // { label: "My Orders", href: "/dashboard/user/orders", icon: ShoppingCart },
    ],

};

const roleLabels: Record<string, { label: string; color: string }> = {
    admin: { label: "Admin", color: "#B5451B" },
    superadmin: { label: "Super Admin", color: "#D4860A" },
    user: { label: "Customer", color: "#16a34a" },
};

export default function DashboardSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const user = getUserInfo();
    const role = (user?.role || "user").toLowerCase();
    const userName = user?.name || user?.username || user?.email || "U";
    const userInitial = userName.charAt(0).toUpperCase();
    const userPhoto = user?.profilePicture || null;

    // Close on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
                setMobileOpen(false);
            }
        };
        if (mobileOpen) document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, [mobileOpen]);

    const handleLogout = () => {
        removeUser();
        router.push("/login");
    };

    const navItems = navByRole[role] ?? navByRole.user;
    const roleInfo = roleLabels[role] ?? roleLabels.user;

    const sidebarContent = (
        <div className="flex flex-col h-full">
            {/* Brand */}
            {/* <div className="px-5 py-5 border-b border-gray-100">
                <Link href="/" className="flex items-center gap-2">
                    <div className="relative w-32 h-10">
                        <Image
                            src="/assets/logo-bg-removed.webp"
                            alt="Sultan Bazar"
                            fill
                            className="object-contain object-left"
                            priority
                        />
                    </div>
                </Link>
            </div> */}

            {/* User card */}
            <div className="px-4 py-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0 relative overflow-hidden"
                        style={userPhoto ? {} : { background: "#B5451B" }}>
                        {userPhoto ? (
                            <Image
                                src={userPhoto}
                                alt={userName}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            userInitial
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-gray-900 text-sm truncate">{userName}</p>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full text-white"
                            style={{ background: roleInfo.color }}>
                            {roleInfo.label}
                        </span>
                    </div>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                {navItems.map((item) => {
                    const active = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={active ? "page" : undefined}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors group focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5451B] ${active
                                ? "text-white bg-[#B5451B]"
                                : "text-gray-600 hover:bg-orange-50 hover:text-[#B5451B]"
                                }`}
                        >
                            <item.icon className={`w-4 h-4 flex-shrink-0 ${active ? "text-white" : "text-gray-400 group-hover:text-[#B5451B]"}`} />
                            <span className="flex-1">{item.label}</span>
                            {active && <ChevronRight className="w-3.5 h-3.5 text-white/70" />}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div className="px-3 pb-5 border-t border-gray-100 pt-3">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                >
                    <LogOut className="w-4 h-4" />
                    Logout
                </button>
            </div>
        </div>
    );

    return (
        <>
            {/* ── Desktop sidebar ── */}
            <aside className="hidden lg:flex flex-col w-60 bg-white border-r border-gray-100 h-screen sticky top-0 flex-shrink-0">
                {sidebarContent}
            </aside>

            {/* ── Mobile ──────────────────────────────────────────────────────
                The sticky bar sits in normal document flow (below the global Navbar)
                so it is always visible. The drawer / overlay use fixed positioning. */}
            <div className="lg:hidden">
                {/* Sticky top bar – always visible, zero flex-row width impact
                    because we position it as full-width block above <main> in layout */}
                <div className="sticky top-0 z-20 flex items-center gap-3 px-4 py-2 bg-white border-b border-gray-100">
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="p-2 rounded-lg bg-gray-50 hover:bg-orange-50 text-gray-600 hover:text-[#B5451B] transition-colors border border-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B5451B]"
                        aria-label="Open menu"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <span className="text-sm font-semibold text-gray-700">Dashboard menu</span>
                </div>

                {/* Overlay */}
                {mobileOpen && (
                    <div
                        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                    />
                )}

                {/* Slide-in Drawer */}
                <div
                    ref={sidebarRef}
                    className={`fixed top-0 left-0 h-full w-64 bg-white z-50 shadow-2xl transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
                >
                    <div className="absolute top-3 right-3">
                        <button
                            onClick={() => setMobileOpen(false)}
                            aria-label="Close menu"
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B5451B]"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    {sidebarContent}
                </div>
            </div>
        </>
    );
}
