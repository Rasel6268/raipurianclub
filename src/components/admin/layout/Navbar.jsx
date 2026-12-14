// components/admin/layout/Navbar.jsx
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Search,
  LogOut,
  Menu,
  User as UserIcon,
  ChevronDown,
  Shield,
  ExternalLink,
  Loader2,
  X,
  Users,
  Calendar,
  Heart,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import api from "@/config/api";

const ROUTE_TITLES = {
  "/dashboard": "Executive Dashboard",
  "/events/all": "All Events",
  "/events/add": "Create Event",
  "/events/requests": "Event Join Requests",
  "/member/all": "All Members",
  "/member_manage": "Members Management",
  "/application": "Membership Applications",
  "/interest-persons": "Interest to Join CRM",
  "/member-fee": "Member Fees",
  "/permissions/roles": "Roles & Permissions",
  "/projects/add": "Add Project",
  "/projects/categories": "Project Categories",
};

function getInitials(name) {
  if (!name) return "AD";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatRelativeTime(iso) {
  if (!iso) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatRoleLabel(role) {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Administrator";
  return "Staff";
}

const AdminNavbar = ({ onMenuClick, notifications = [] }) => {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readIds, setReadIds] = useState([]);

  // Live DB search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("rc_admin_read_notifs") || "[]");
      if (Array.isArray(saved)) setReadIds(saved);
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Debounced live search hitting GET /dashboard/search
  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 2) {
      setSearchResults(null);
      setSearchLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await api.get(`/dashboard/search?q=${encodeURIComponent(q)}`);
        setSearchResults(res.data?.data || { users: [], events: [], interests: [] });
        setShowSearchDropdown(true);
      } catch {
        setSearchResults({ users: [], events: [], interests: [] });
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    const merged = Array.from(new Set([...readIds, ...allIds])).slice(-100);
    setReadIds(merged);
    try {
      localStorage.setItem("rc_admin_read_notifs", JSON.stringify(merged));
    } catch {
      // Ignore storage errors
    }
  };

  const markSingleRead = (id) => {
    if (!readIds.includes(id)) {
      const next = [...readIds, id].slice(-100);
      setReadIds(next);
      try {
        localStorage.setItem("rc_admin_read_notifs", JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
    setShowNotifications(false);
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    await logout();
  };

  const pageTitle = ROUTE_TITLES[pathname] || "Administration";
  const hasSearchHits =
    searchResults &&
    (searchResults.users.length > 0 ||
      searchResults.events.length > 0 ||
      searchResults.interests.length > 0);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
        {/* Left: Mobile Drawer Button & Current Section Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open admin navigation"
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors lg:hidden cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:text-emerald-400 hidden sm:block">
              Raipur Club Console
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {pageTitle}
            </p>
          </div>
        </div>

        {/* Center: Live Database Search */}
        <div
          ref={searchContainerRef}
          className="hidden sm:block flex-1 max-w-md relative"
        >
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => {
                if (searchResults) setShowSearchDropdown(true);
              }}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search members, events, or inquiries..."
              aria-label="Search club records"
              className="w-full pl-9 pr-8 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 dark:focus:border-emerald-500 transition-colors text-xs sm:text-sm"
            />
            {searchLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            ) : searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults(null);
                  setShowSearchDropdown(false);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          {showSearchDropdown && searchQuery.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-11 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg z-50 overflow-hidden max-h-96 overflow-y-auto">
              {!hasSearchHits ? (
                <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  No matching members, events, or inquiries for &ldquo;{searchQuery.trim()}&rdquo;.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {searchResults.users.length > 0 && (
                    <div className="p-2">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Members &amp; Applications
                      </p>
                      {searchResults.users.map((u) => (
                        <Link
                          key={u.id}
                          href={u.href}
                          onClick={() => setShowSearchDropdown(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Users className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {u.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {u.subtitle}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {searchResults.events.length > 0 && (
                    <div className="p-2">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Events
                      </p>
                      {searchResults.events.map((e) => (
                        <Link
                          key={e.id}
                          href={e.href}
                          onClick={() => setShowSearchDropdown(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {e.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {e.subtitle}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {searchResults.interests.length > 0 && (
                    <div className="p-2">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                        Join Inquiries
                      </p>
                      {searchResults.interests.map((i) => (
                        <Link
                          key={i.id}
                          href={i.href}
                          onClick={() => setShowSearchDropdown(false)}
                          className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                          <Heart className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {i.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {i.subtitle}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Theme Toggle, Real Notifications, Authenticated Admin Profile */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeToggle />

          {/* Live Actionable Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowNotifications((prev) => !prev);
                setShowProfileMenu(false);
              }}
              aria-label="Admin notifications"
              className="relative p-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-emerald-700 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-700 dark:text-slate-300">
                      Pending Actions ({unreadCount})
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        All queues are caught up — no pending items.
                      </div>
                    ) : (
                      notifications.map((notif) => {
                        const isUnread = !readIds.includes(notif.id);
                        return (
                          <Link
                            key={notif.id}
                            href={notif.href}
                            onClick={() => markSingleRead(notif.id)}
                            className={`block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${
                              isUnread ? "bg-emerald-50/40 dark:bg-emerald-950/20" : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-medium text-slate-900 dark:text-white leading-snug">
                                {notif.title}
                              </p>
                              <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                                {formatRelativeTime(notif.timestamp)}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                              {notif.description}
                            </p>
                          </Link>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Authenticated Admin Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowProfileMenu((prev) => !prev);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2.5 pl-2.5 sm:pl-3 border-l border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg transition-colors py-1 pr-1.5 cursor-pointer"
            >
              <div className="text-right hidden sm:block">
                <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight max-w-[140px] truncate">
                  {user?.name || "Admin Account"}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {formatRoleLabel(user?.role)}
                </p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0">
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt={user.name || "Admin"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(user?.name)
                )}
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 top-12 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 z-50 overflow-hidden py-1">
                  <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {user?.name || "Administrator"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {user?.email || ""}
                    </p>
                  </div>
                  <Link
                    href="/profile"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                    <span>My Member Profile</span>
                  </Link>
                  <Link
                    href="/permissions/roles"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Shield className="w-3.5 h-3.5 text-slate-400" />
                    <span>Roles &amp; Permissions</span>
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setShowProfileMenu(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    <span>Public Club Site</span>
                  </Link>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default AdminNavbar;
