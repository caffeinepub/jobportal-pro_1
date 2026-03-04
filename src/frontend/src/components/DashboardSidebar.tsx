import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  User,
  FileText,
  Heart,
  PlusCircle,
  Building2,
  Users,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserType } from "../backend.d";

interface DashboardSidebarProps {
  userType: UserType;
}

export function DashboardSidebar({ userType }: DashboardSidebarProps) {
  const location = useLocation();

  const jobSeekerLinks = [
    {
      to: "/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      to: "/profile",
      label: "Profile",
      icon: User,
    },
    {
      to: "/my-applications",
      label: "My Applications",
      icon: FileText,
    },
    {
      to: "/saved-jobs",
      label: "Saved Jobs",
      icon: Heart,
    },
  ];

  const employerLinks = [
    {
      to: "/employer/dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      to: "/profile",
      label: "Company Profile",
      icon: User,
    },
    {
      to: "/employer/post-job",
      label: "Post Job",
      icon: PlusCircle,
    },
    {
      to: "/employer/jobs",
      label: "Manage Jobs",
      icon: Building2,
    },
    {
      to: "/employer/applicants",
      label: "Applicants",
      icon: Users,
    },
  ];

  const links = userType === ("jobSeeker" as UserType) ? jobSeekerLinks : employerLinks;

  return (
    <aside className="w-64 border-r bg-sidebar min-h-[calc(100vh-4rem)] p-4">
      <nav className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to;

          return (
            <Link key={link.to} to={link.to}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all",
                  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  isActive &&
                    "bg-sidebar-primary text-sidebar-primary-foreground font-medium shadow-sm"
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
