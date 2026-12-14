// components/admin/layout/Sidebar.jsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarPlus,
  CalendarDays,
  UserPlus,
  Users,
  UserCheck,
  FolderPlus,
  FolderKanban,
  Shield,
  ChevronLeft,
  ChevronRight,
  LogOut,
  DollarSign,
  Heart,
  ExternalLink,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const AdminSidebar = ({
  isOpen,
  onToggle,
  isMobileOpen,
  onMobileClose,
  counts = null,
}) => {
  const pathname = usePathname();
  const { logout } = useAuth();

  const navGroups = [
    {
      label: "Overview",
      items: [
        {
          name: "Dashboard",
          icon: LayoutDashboard,
          href: "/dashboard",
        },
      ],
    },
    {
      label: "Membership",
      items: [
        {
          name: "Applications",
          icon: UserCheck,
          href: "/application",
          badge: counts?.pendingApplications || 0,
          highlightBadge: true,
        },
        {
          name: "Interest to Join",
          icon: Heart,
          href: "/interest-persons",
          badge: counts?.newInterests || 0,
          highlightBadge: true,
        },
        {
          name: "Members Management",
          icon: Shield,
          href: "/member_manage",
          badge: counts?.membersTotal || 0,
        },
        {
          name: "All Members",
          icon: Users,
          href: "/member/all",
          badge: counts?.usersTotal || 0,
        },
      ],
    },
    {
      label: "Events",
      items: [
        {
          name: "All Events",
          icon: CalendarDays,
          href: "/events/all",
          badge: counts?.eventsTotal || 0,
        },
        {
          name: "Event Requests",
          icon: UserPlus,
          href: "/events/requests",
          badge: counts?.eventsPendingRequests || 0,
          highlightBadge: true,
        },
        {
          name: "Create Event",
          icon: CalendarPlus,
          href: "/events/add",
        },
      ],
    },
    {
      label: "Finance & Projects",
      items: [
        {
          name: "Member Fees",
          icon: DollarSign,
          href: "/member-fee",
          badge: counts?.totalPayments || 0,
        },
        {
          name: "Add Project",
          icon: FolderPlus,
          href: "/projects/add",
        },
        {
          name: "Project Categories",
          icon: FolderKanban,
          href: "/projects/categories",
        },
      ],
    },
    {
      label: "Access Control",
      items: [
        {
          name: "Roles & Permissions",
          icon: Shield,
          href: "/permissions/roles",
        },
      ],
    },
  ];

  const handleSignOut = async () => {
    if (onMobileClose) onMobileClose();
    await logout();
  };

  const renderNavContent = (expanded, closeOnNavigate = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div
        className={`h-16 px-4 flex items-center border-b border-white/10 shrink-0 ${
          expanded ? "justify-between" : "justify-center"
        }`}
      >
        <Link
          href="/dashboard"
          onClick={closeOnNavigate ? onMobileClose : undefined}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-700 flex items-center justify-center shrink-0">
            <span className="text-white font-semibold text-xs tracking-tight">
              RC
            </span>
          </div>
          {expanded && (
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white leading-tight truncate">
                Raipur Club
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-emerald-300/80">
                Admin Console
              </p>
            </div>
          )}
        </Link>

        {closeOnNavigate ? (
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close sidebar"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          expanded && (
            <button
              type="button"
              onClick={onToggle}
              aria-label="Collapse sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {/* Expand Trigger when Collapsed */}
      {!expanded && !closeOnNavigate && (
        <div className="px-2 pt-3 flex justify-center">
          <button
            type="button"
            onClick={onToggle}
            aria-label="Expand sidebar"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {navGroups.map((group) => (
          <div key={group.label}>
            {expanded && (
              <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400/80">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={!expanded ? item.name : undefined}
                    onClick={closeOnNavigate ? onMobileClose : undefined}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                      expanded ? "" : "justify-center"
                    } ${
                      isActive
                        ? "bg-emerald-700/90 text-white"
                        : "text-slate-300 hover:text-white hover:bg-white/[0.07]"
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? "text-white" : "text-slate-400"
                      }`}
                    />
                    {expanded && (
                      <>
                        <span className="flex-1 truncate">{item.name}</span>
                        {typeof item.badge === "number" && item.badge > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold tabular-nums ${
                              isActive
                                ? "bg-white/20 text-white"
                                : item.highlightBadge
                                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                  : "bg-white/10 text-slate-300"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
        <Link
          href="/"
          title={!expanded ? "Public Club Site" : undefined}
          onClick={closeOnNavigate ? onMobileClose : undefined}
          className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] transition-colors ${
            expanded ? "" : "justify-center"
          }`}
        >
          <ExternalLink className="w-4 h-4 text-slate-400 shrink-0" />
          {expanded && <span>Public Club Site</span>}
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          title={!expanded ? "Sign Out" : undefined}
          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-red-300 hover:bg-red-500/10 transition-colors cursor-pointer ${
            expanded ? "" : "justify-center"
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {expanded && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Rail */}
      <aside
        className={`fixed top-0 left-0 h-full bg-[#0B1412] border-r border-slate-800/80 z-40 transition-all duration-200 hidden lg:block ${
          isOpen ? "w-64" : "w-18"
        }`}
      >
        {renderNavContent(isOpen, false)}
      </aside>

      {/* Mobile Drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-[#0B1412] border-r border-slate-800 z-50 transition-transform duration-200 lg:hidden ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderNavContent(true, true)}
      </aside>
    </>
  );
};

export default AdminSidebar;
