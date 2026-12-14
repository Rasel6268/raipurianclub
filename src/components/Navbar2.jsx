// components/Navbar2.js
"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Users,
  Calendar,
  Home,
  Image as ImageIcon,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Building2,
  FileText,
  Crown,
  GitBranch,
  ChevronRight,
  IdCard,
  QrCode,
  Compass,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";

const DARK_HERO_ROUTES = new Set([
  "/",
  "/members",
  "/amenities",
  "/events",
  "/gallery",
  "/beauty",
  "/membership",
  "/projects",
  "/profile",
  "/register",
  "/interest",
  "/ticket",
  "/terms",
]);

const Navbar2 = () => {
  const { user, loading, isAuthenticated, isAdmin, isMember, isReviewPending, logout, isSuperAdmin } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMembershipDropdownOpen, setIsMembershipDropdownOpen] = useState(false);
  const [isMobileMembershipOpen, setIsMobileMembershipOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(64);
  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef(null);
  const dropdownRef = useRef(null);
  const userMenuRef = useRef(null);

  const hasDarkHero = DARK_HERO_ROUTES.has(pathname);
  const useSolidHeader = isScrolled || !hasDarkHero || isMobileMenuOpen;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(Math.round(headerRef.current.getBoundingClientRect().height));
      }
    };
    updateHeaderHeight();
    window.addEventListener("resize", updateHeaderHeight);
    let observer;
    if (typeof ResizeObserver !== "undefined" && headerRef.current) {
      observer = new ResizeObserver(updateHeaderHeight);
      observer.observe(headerRef.current);
    }
    return () => {
      window.removeEventListener("resize", updateHeaderHeight);
      if (observer) observer.disconnect();
    };
  }, [useSolidHeader, isMobileMenuOpen, loading]);

  // Close mobile menu & dropdowns on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
    setIsMembershipDropdownOpen(false);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

  // Handle outside click for desktop dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsMembershipDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navLinks = [
    { name: "Home", href: "/", icon: Home },
    { name: "Members", href: "/members", icon: Users },
    { name: "Amenities", href: "/amenities", icon: Building2 },
    { name: "Events", href: "/events", icon: Calendar },
    { name: "Gallery", href: "/gallery", icon: ImageIcon },
    { name: "Beauty of Raipur", href: "/beauty", icon: Compass },
  ];

  const membershipDropdownItems = [
    {
      name: "View Plans",
      href: "/membership",
      icon: Crown,
      description: "Explore all club membership categories",
    },
    {
      name: "Compare Plans",
      href: "/#membership-compare",
      icon: GitBranch,
      description: "Side-by-side features & benefits matrix",
    },
    {
      name: "Terms & Conditions",
      href: "/terms",
      icon: FileText,
      description: "Membership policies & eligibility rules",
    },
  ];

  const handleLogout = async () => {
    setIsUserMenuOpen(false);
    setIsMobileMenuOpen(false);
    await logout();
    router.push("/");
  };

  const getProfileImage = () => {
    if (user?.profileImage) {
      return user.profileImage;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "User")}&background=047857&color=fff&rounded=true`;
  };

  const getStatusBadge = () => {
    if (isSuperAdmin)
      return { text: "Super Admin", color: "bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900" };
    if (isAdmin)
      return { text: "Admin", color: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700" };
    if (isReviewPending)
      return { text: "Pending Review", color: "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900" };
    if (isMember && user?.status === "approved")
      return { text: "Member", color: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900" };
    return null;
  };

  const statusBadge = getStatusBadge();

  return (
    <>
      <header
        ref={headerRef}
        className={`fixed top-0 left-0 w-full z-50 transition-colors duration-200 ${
          useSolidHeader
            ? "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md py-3 border-b border-slate-200/80 dark:border-slate-800/90"
            : "bg-gradient-to-b from-slate-950/75 via-slate-950/30 to-transparent py-3 sm:py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            {/* Brand Mark */}
            <Link href="/" className="group flex items-center gap-2.5 shrink-0 focus:outline-hidden">
              <div className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center border border-emerald-500/25 shadow-xs transition-colors group-hover:bg-emerald-600 shrink-0">
                <span className="font-bold text-xs tracking-wider">RC</span>
              </div>
              <div className="flex flex-col shrink-0">
                <span
                  className={`font-semibold text-[17px] tracking-tight whitespace-nowrap leading-tight transition-colors duration-200 ${
                    useSolidHeader ? "text-slate-900 dark:text-white" : "text-white"
                  }`}
                >
                  Raipur{" "}
                  <span className={useSolidHeader ? "text-emerald-700 dark:text-emerald-400" : "text-emerald-300"}>
                    Club
                  </span>
                </span>
                <span
                  className={`text-[9.5px] tracking-[0.16em] uppercase font-medium whitespace-nowrap hidden sm:block ${
                    useSolidHeader ? "text-slate-500 dark:text-slate-400" : "text-slate-300/85"
                  }`}
                >
                  Community Hub
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-2 xl:px-3 py-1.5 rounded-lg text-[13px] xl:text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? useSolidHeader
                          ? "text-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "text-white bg-white/15"
                        : useSolidHeader
                          ? "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                          : "text-slate-200 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}

              {/* Membership Dropdown */}
              <div ref={dropdownRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setIsMembershipDropdownOpen(!isMembershipDropdownOpen)}
                  onMouseEnter={() => setIsMembershipDropdownOpen(true)}
                  className={`px-2 xl:px-3 py-1.5 rounded-lg text-[13px] xl:text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 flex items-center gap-1 cursor-pointer ${
                    pathname.startsWith("/membership") || pathname === "/terms"
                      ? useSolidHeader
                        ? "text-emerald-800 bg-emerald-50/90 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "text-white bg-white/15"
                      : useSolidHeader
                        ? "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/70"
                        : "text-slate-200 hover:text-white hover:bg-white/10"
                  }`}
                  aria-expanded={isMembershipDropdownOpen}
                >
                  <span>Membership</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 opacity-75 transition-transform duration-150 ${
                      isMembershipDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isMembershipDropdownOpen && (
                  <div
                    onMouseLeave={() => setIsMembershipDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200/90 dark:border-slate-800 p-1.5 z-50 animate-fade-down"
                  >
                    {membershipDropdownItems.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsMembershipDropdownOpen(false)}
                        className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors group"
                      >
                        <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-950/50 transition-colors shrink-0">
                          <item.icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {item.description}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Divider */}
              <div
                className={`h-5 w-px mx-1.5 xl:mx-2 shrink-0 ${
                  useSolidHeader ? "bg-slate-200 dark:bg-slate-800" : "bg-white/15"
                }`}
              />

              {/* Authentication Buttons / Profile */}
              {loading ? (
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <div
                    className={`h-8 w-28 rounded-lg animate-pulse ${
                      useSolidHeader ? "bg-slate-200/80 dark:bg-slate-800/80" : "bg-white/15"
                    }`}
                  />
                </div>
              ) : isAuthenticated ? (
                <div ref={userMenuRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors duration-150 cursor-pointer border ${
                      useSolidHeader
                        ? "bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200/80 dark:border-slate-700"
                        : "bg-white/10 text-white hover:bg-white/20 border-white/20"
                    }`}
                  >
                    <img
                      src={getProfileImage()}
                      alt={user?.name || "User"}
                      className="w-6 h-6 rounded-full object-cover border border-white/40 shrink-0"
                    />
                    <span className="font-medium text-xs max-w-[90px] truncate">
                      {user?.name?.split(" ")[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-75 shrink-0" />
                  </button>

                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200/90 dark:border-slate-800 overflow-hidden z-50 animate-fade-down">
                      <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
                        <div className="flex items-center gap-3">
                          <img
                            src={getProfileImage()}
                            alt={user?.name}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-900 dark:text-white text-sm truncate">
                              {user?.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {user?.email}
                            </p>
                            {statusBadge && (
                              <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mt-1.5 ${statusBadge.color}`}>
                                {statusBadge.text}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="p-1.5">
                        <Link
                          href={isAdmin || isSuperAdmin ? "/dashboard" : "/member/dashboard"}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          Dashboard
                        </Link>
                        <Link
                          href="/member/dashboard?tab=payments"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          Payments &amp; Dues
                        </Link>
                        <Link
                          href="/member/dashboard?tab=profile"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          My Profile
                        </Link>
                        <Link
                          href="/member/dashboard?tab=id-card"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <IdCard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          Digital ID Card
                        </Link>
                        <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
                  <Link
                    href="/login"
                    className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-[13px] xl:text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      useSolidHeader
                        ? "text-slate-700 dark:text-slate-200 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800"
                        : "text-slate-200 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className={`px-3 xl:px-3.5 py-1.5 rounded-lg text-[13px] xl:text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 shadow-xs ${
                      useSolidHeader
                        ? "bg-emerald-700 hover:bg-emerald-800 text-white"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400/25"
                    }`}
                  >
                    Join Club
                  </Link>
                </div>
              )}

              {/* Theme Toggle */}
              <div className="ml-1 shrink-0">
                <ThemeToggle variant={useSolidHeader ? "default" : "overlay"} />
              </div>
            </nav>

            {/* Mobile / Tablet Controls */}
            <div className="flex items-center gap-2 lg:hidden shrink-0">
              <ThemeToggle variant={useSolidHeader ? "default" : "overlay"} />
              {!loading && !isAuthenticated && (
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors"
                >
                  Join
                </Link>
              )}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`p-2 rounded-lg transition-colors cursor-pointer focus:outline-hidden border ${
                  useSolidHeader
                    ? "text-slate-800 dark:text-slate-100 bg-slate-100/90 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700"
                    : "text-white bg-white/15 border-white/20"
                }`}
                aria-label={isMobileMenuOpen ? "Close Menu" : "Open Menu"}
              >
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          <div
            style={{ top: `${headerHeight}px` }}
            className="fixed bottom-0 right-0 left-0 bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800 flex flex-col overflow-y-auto animate-fade-down"
          >
            {isAuthenticated && (
              <div className="p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <img
                    src={getProfileImage()}
                    alt={user?.name}
                    className="w-11 h-11 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {user?.email}
                    </p>
                    {statusBadge && (
                      <span className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mt-1 ${statusBadge.color}`}>
                        {statusBadge.text}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 p-4 space-y-5">
              <div>
                <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.14em] mb-2 px-2">
                  Navigation
                </p>
                <div className="space-y-0.5">
                  {navLinks.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors ${
                          isActive
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-medium"
                            : "text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <link.icon className="w-4 h-4 opacity-75" />
                          <span className="text-[15px]">{link.name}</span>
                        </div>
                        <ChevronRight className="w-4 h-4 opacity-35" />
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setIsMobileMembershipOpen(!isMobileMembershipOpen)}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    <span className="font-medium text-[15px]">Membership Options</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 opacity-60 transition-transform duration-150 ${
                      isMobileMembershipOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isMobileMembershipOpen && (
                  <div className="pl-5 pr-2 py-1.5 space-y-0.5 bg-slate-50 dark:bg-slate-900/70 rounded-lg mt-1 border border-slate-100 dark:border-slate-800">
                    {membershipDropdownItems.map((item) => (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 py-2 px-2.5 rounded-md text-sm text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                      >
                        <item.icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span>{item.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {isAuthenticated && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-0.5">
                  <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-[0.14em] mb-2 px-2">
                    My Account
                  </p>
                  <Link
                    href={isAdmin || isSuperAdmin ? "/dashboard" : "/member/dashboard"}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                  >
                    <LayoutDashboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Dashboard</span>
                  </Link>
                  <Link
                    href="/member/dashboard?tab=payments"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                  >
                    <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Payments &amp; Dues</span>
                  </Link>
                  <Link
                    href="/member/dashboard?tab=profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                  >
                    <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    href="/member/dashboard?tab=id-card"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900"
                  >
                    <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Digital ID Card</span>
                  </Link>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between px-3 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800">
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Appearance</span>
                <ThemeToggle showLabel />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200/70 dark:border-red-900 rounded-lg font-medium hover:bg-red-100 transition-colors cursor-pointer text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700 rounded-lg font-medium hover:bg-slate-200/70 transition-colors text-sm"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-medium shadow-xs transition-colors text-sm"
                    >
                      Join Club
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar2;
