import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { EmptyState } from "../components/EmptyState";
import { ApplicationStatusBadge } from "../components/ApplicationStatusBadge";
import {
  useGetApplicationsByUser,
  useGetCallerUserProfile,
  useGetAllJobs,
} from "../hooks/useQueries";
import { Link } from "@tanstack/react-router";
import { FileText, Briefcase, Loader2 } from "lucide-react";
import { Status__1, UserType } from "../backend.d";
import { useState, useMemo } from "react";
import { formatDateTime } from "../utils/formatters";
import { APPLICATION_STATUS_LABELS } from "../utils/enums";

function MyApplicationsContent() {
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: applications, isLoading } = useGetApplicationsByUser();
  const { data: allJobs } = useGetAllJobs();
  const [statusFilter, setStatusFilter] = useState<Status__1 | "all">("all");

  const jobsMap = useMemo(() => {
    const map = new Map();
    allJobs?.forEach((job) => map.set(job.jobId, job));
    return map;
  }, [allJobs]);

  const filteredApplications = useMemo(() => {
    if (!applications) return [];
    if (statusFilter === "all") return applications;
    return applications.filter((app) => app.status === statusFilter);
  }, [applications, statusFilter]);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)]">
        <DashboardSidebar userType={"jobSeeker" as UserType} />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={"jobSeeker" as UserType} />

      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif text-3xl font-bold mb-2">
                My Applications
              </h1>
              <p className="text-muted-foreground">
                {filteredApplications.length} application
                {filteredApplications.length !== 1 ? "s" : ""}
              </p>
            </div>

            <Select
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as Status__1 | "all")
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {Object.entries(APPLICATION_STATUS_LABELS).map(
                  ([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>

          {filteredApplications.length > 0 ? (
            <div className="space-y-4">
              {filteredApplications.map((app) => {
                const job = jobsMap.get(app.jobId);
                return (
                  <Card key={app.jobId} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4 flex-1">
                          <div className="p-3 rounded-lg bg-primary/10">
                            <Briefcase className="h-6 w-6 text-primary" />
                          </div>

                          <div className="flex-1">
                            <Link
                              to="/jobs/$jobId"
                              params={{ jobId: app.jobId }}
                            >
                              <h3 className="font-serif text-lg font-semibold mb-1 hover:text-primary transition-colors">
                                {job?.title || `Job ID: ${app.jobId}`}
                              </h3>
                            </Link>
                            {job && (
                              <p className="text-sm text-muted-foreground mb-2">
                                {job.location} • {job.employmentType}
                              </p>
                            )}
                            <p className="text-sm text-muted-foreground">
                              Applied on {formatDateTime(app.appliedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <ApplicationStatusBadge status={app.status} />
                          <Link to="/jobs/$jobId" params={{ jobId: app.jobId }}>
                            <Button variant="outline" size="sm">
                              View Job
                            </Button>
                          </Link>
                        </div>
                      </div>

                      {app.coverLetter && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-sm font-medium mb-1">
                            Cover Letter
                          </p>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {app.coverLetter}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="h-10 w-10 text-muted-foreground" />}
              title={
                statusFilter === "all"
                  ? "No applications yet"
                  : `No ${APPLICATION_STATUS_LABELS[statusFilter]} applications`
              }
              description={
                statusFilter === "all"
                  ? "Start applying to jobs that match your skills and interests"
                  : "Try adjusting the status filter"
              }
              action={
                statusFilter === "all" ? (
                  <Link to="/jobs">
                    <Button>Browse Jobs</Button>
                  </Link>
                ) : undefined
              }
            />
          )}
        </div>
      </main>
    </div>
  );
}

export function MyApplicationsPage() {
  return (
    <ProtectedRoute requireUserType={"jobSeeker" as UserType}>
      <MyApplicationsContent />
    </ProtectedRoute>
  );
}
