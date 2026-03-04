import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Menu,
  Briefcase,
  LayoutDashboard,
  User,
  Heart,
  FileText,
  PlusCircle,
  Building2,
  Users,
  Settings,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "../hooks/useQueries";
import { useQueryClient } from "@tanstack/react-query";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const userType = userProfile?.userType;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    setMobileMenuOpen(false);
    navigate({ to: "/" });
  };

  const handleLogin = async () => {
    try {
      await login();
      setMobileMenuOpen(false);
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.message === "User is already authenticated") {
        await clear();
        setTimeout(() => login(), 300);
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <nav className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="font-serif text-xl font-semibold">CareerHub</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/jobs"
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Browse Jobs
          </Link>

          {isAuthenticated && userType === "jobSeeker" && (
            <>
              <Link
                to="/dashboard"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/my-applications"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Applications
              </Link>
              <Link
                to="/saved-jobs"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Saved Jobs
              </Link>
            </>
          )}

          {isAuthenticated && userType === "employer" && (
            <>
              <Link
                to="/employer/dashboard"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Dashboard
              </Link>
              <Link
                to="/employer/post-job"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Post Job
              </Link>
              <Link
                to="/employer/jobs"
                className="text-sm font-medium hover:text-primary transition-colors"
              >
                Manage Jobs
              </Link>
            </>
          )}

          <div className="flex items-center gap-3 ml-4 pl-4 border-l">
            {isAuthenticated ? (
              <>
                <Link to="/profile">
                  <Button variant="ghost" size="sm">
                    <User className="h-4 w-4 mr-2" />
                    {userProfile?.name || "Profile"}
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogin}
                  disabled={loginStatus === "logging-in"}
                >
                  {loginStatus === "logging-in" ? "Logging in..." : "Login"}
                </Button>
                <Link to="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <SheetHeader>
              <SheetTitle className="font-serif text-left">
                CareerHub
              </SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-4 mt-8">
              <Link
                to="/jobs"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
              >
                <Briefcase className="h-5 w-5" />
                Browse Jobs
              </Link>

              {isAuthenticated && (
                <>
                  <div className="border-t pt-4 space-y-4">
                    {userType === "jobSeeker" && (
                      <div className="space-y-3">
                        <Link
                          to="/dashboard"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <LayoutDashboard className="h-5 w-5" />
                          Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <User className="h-5 w-5" />
                          Profile
                        </Link>
                        <Link
                          to="/my-applications"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <FileText className="h-5 w-5" />
                          Applications
                        </Link>
                        <Link
                          to="/saved-jobs"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <Heart className="h-5 w-5" />
                          Saved Jobs
                        </Link>
                      </div>
                    )}

                    {userType === "employer" && (
                      <div className="space-y-3">
                        <Link
                          to="/employer/dashboard"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <LayoutDashboard className="h-5 w-5" />
                          Dashboard
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <User className="h-5 w-5" />
                          Profile
                        </Link>
                        <Link
                          to="/employer/post-job"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <PlusCircle className="h-5 w-5" />
                          Post Job
                        </Link>
                        <Link
                          to="/employer/jobs"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <Building2 className="h-5 w-5" />
                          Manage Jobs
                        </Link>
                        <Link
                          to="/employer/applicants"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 text-lg font-medium hover:text-primary transition-colors"
                        >
                          <Users className="h-5 w-5" />
                          Applicants
                        </Link>
                      </div>
                    )}
                  </div>
                  <Button
                    variant="outline"
                    className="w-full mt-4"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              )}

              {!isAuthenticated && (
                <div className="flex flex-col gap-3 mt-4">
                  <Button
                    variant="outline"
                    onClick={handleLogin}
                    disabled={loginStatus === "logging-in"}
                  >
                    {loginStatus === "logging-in" ? "Logging in..." : "Login"}
                  </Button>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
