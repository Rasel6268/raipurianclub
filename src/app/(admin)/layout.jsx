"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminNavbar from "@/components/admin/layout/Navbar";
import AdminSidebar from "@/components/admin/layout/Sidebar";
import { useAuth } from "@/context/AuthContext";
import api from "@/config/api";

const AdminLayout = ({ children }) => {
  const { isAuthenticated, isAdmin, isSuperAdmin } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const canFetchAdminData = isAuthenticated && (isAdmin || isSuperAdmin);

  const { data: shellData } = useQuery({
    queryKey: ["admin-dashboard", "shell"],
    queryFn: async () => {
      const res = await api.get("/dashboard/summary?range=month");
      return res.data?.data || null;
    },
    enabled: canFetchAdminData,
    staleTime: 30_000,
    retry: 1,
  });

  // Close mobile menu on desktop resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AdminSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((prev) => !prev)}
        isMobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
        counts={shellData?.sidebarCounts || null}
      />

      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-950/60 z-40"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <div
        className={`transition-all duration-200 min-h-screen flex flex-col ${
          sidebarOpen ? "lg:ml-64" : "lg:ml-18"
        }`}
      >
        <AdminNavbar
          onMenuClick={() => setMobileMenuOpen((prev) => !prev)}
          notifications={shellData?.notifications || []}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
