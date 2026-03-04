import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import {
  useGetJobSeekerStats,
  useGetApplicationsByUser,
  useGetCallerUserProfile,
} from "../hooks/useQueries";
import { Link } from "@tanstack/react-router";
import {
  FileText,
  Heart,
  Briefcase,
  TrendingUp,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { UserType } from "../backend.d";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { getTimeFromNow } from "../utils/formatters";

function DashboardContent() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: stats, isLoading: statsLoading } = useGetJobSeekerStats();
  const { data: applications, isLoading: applicationsLoading } =
    useGetApplicationsByUser();

  const recentApplications = applications?.slice(0, 5) || [];

  const statsCards = [
    {
      title: "Total Applications",
      value: stats ? Number(stats.applications) : 0,
      icon: FileText,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Saved Jobs",
      value: stats ? Number(stats.savedJobs) : 0,
      icon: Heart,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Pending Reviews",
      value: applications
        ? applications.filter((app) => app.status === "pending").length
        : 0,
      icon: Clock,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      title: "Accepted",
      value: applications
        ? applications.filter((app) => app.status === "accepted").length
        : 0,
      icon: CheckCircle2,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ];

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={"jobSeeker" as UserType} />

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div>
            <h1 className="font-serif text-3xl font-bold mb-2">
              Welcome back, {userProfile?.name}
            </h1>
            <p className="text-muted-foreground">
              Track your job applications and discover new opportunities
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statsLoading
              ? [...Array(4)].map((_, i) => (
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

          {/* Recent Applications */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-serif">Recent Applications</CardTitle>
              <Link to="/my-applications">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {applicationsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-12 w-12 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                      <Skeleton className="h-6 w-20" />
                    </div>
                  ))}
                </div>
              ) : recentApplications.length > 0 ? (
                <div className="space-y-4">
                  {recentApplications.map((app) => (
                    <div
                      key={app.jobId}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/5 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 rounded bg-primary/10">
                          <Briefcase className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <Link to="/jobs/$jobId" params={{ jobId: app.jobId }}>
                            <div className="font-medium hover:text-primary transition-colors">
                              Job ID: {app.jobId}
                            </div>
                          </Link>
                          <div className="text-sm text-muted-foreground">
                            Applied {getTimeFromNow(app.appliedAt)}
                          </div>
                        </div>
                      </div>
                      <ApplicationStatusBadge status={app.status} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No applications yet</p>
                  <Link to="/jobs">
                    <Button variant="link" className="mt-2">
                      Browse Jobs
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link to="/jobs">
              <Card className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="p-3 w-fit rounded-lg bg-primary/10 mb-2">
                    <Briefcase className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    Browse Jobs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Discover new opportunities matching your skills
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/profile">
              <Card className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="p-3 w-fit rounded-lg bg-accent/10 mb-2">
                    <TrendingUp className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    Update Profile
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Keep your resume and skills up to date
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link to="/saved-jobs">
              <Card className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50">
                <CardHeader>
                  <div className="p-3 w-fit rounded-lg bg-success/10 mb-2">
                    <Heart className="h-6 w-6 text-success" />
                  </div>
                  <CardTitle className="font-serif text-lg">
                    Saved Jobs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Review jobs you've bookmarked for later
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

export function JobSeekerDashboardPage() {
  return (
    <ProtectedRoute requireUserType={"jobSeeker" as UserType}>
      <DashboardContent />
    </ProtectedRoute>
  );
}
