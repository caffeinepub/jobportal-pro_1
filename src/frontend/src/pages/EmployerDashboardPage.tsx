import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import {
  useGetEmployerStats,
  useGetCallerUserProfile,
} from "../hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  Briefcase,
  Users,
  Clock,
  PlusCircle,
  Building2,
  TrendingUp,
} from "lucide-react";
import { UserType } from "../backend.d";
import { Skeleton } from "@/components/ui/skeleton";

function EmployerDashboardContent() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: stats, isLoading } = useGetEmployerStats();

  const statsCards = [
    {
      title: "Active Jobs",
      value: stats ? Number(stats.postedJobs) : 0,
      icon: Briefcase,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Total Applicants",
      value: stats ? Number(stats.totalApplicants) : 0,
      icon: Users,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Pending Applications",
      value: stats ? Number(stats.pendingApplications) : 0,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={"employer" as UserType} />

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div>
            <h1 className="font-serif text-3xl font-bold mb-2">
              Welcome, {userProfile?.companyName}
            </h1>
            <p className="text-muted-foreground">
              Manage your job postings and review applicants
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {isLoading
              ? [...Array(3)].map((_, i) => (
                  <Card key={i}>
                    <CardHeader className="pb-3">
                      <Skeleton className="h-4 w-24" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-8 w-16" />
                    </CardContent>
                  </Card>
                ))
              : statsCards.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <Card
                      key={stat.title}
                      className="transition-shadow hover:shadow-lg"
                    >
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                          {stat.title}
                        </CardTitle>
                        <div className={`p-2 rounded-full ${stat.bgColor}`}>
                          <Icon className={`h-4 w-4 ${stat.color}`} />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold font-serif">
                          {stat.value}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/employer/post-job">
              <Card className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="p-3 w-fit rounded-lg bg-primary/10 mb-2">
                    <PlusCircle className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    Post New Job
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Create a new job posting to find top talent
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/employer/jobs">
              <Card className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="p-3 w-fit rounded-lg bg-accent/10 mb-2">
                    <Building2 className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    Manage Jobs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Edit or close your existing job postings
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/employer/applicants">
              <Card className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="p-3 w-fit rounded-lg bg-success/10 mb-2">
                    <Users className="h-6 w-6 text-success" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    View Applicants
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Review and manage job applications
                  </p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export function EmployerDashboardPage() {
  return (
    <ProtectedRoute requireUserType={"employer" as UserType}>
      <EmployerDashboardContent />
    </ProtectedRoute>
  );
}
