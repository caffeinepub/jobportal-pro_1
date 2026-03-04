import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useGetJob,
  useCheckIfApplied,
  useSubmitApplication,
  useGetSavedJobs,
  useSaveJob,
  useRemoveSavedJob,
  useGetCallerUserProfile,
} from "../hooks/useQueries";
import { useParams, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building2,
  Heart,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { Status__1 } from "../backend.d";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
} from "../utils/enums";
import { formatSalary, formatDate } from "../utils/formatters";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function JobDetailsPage() {
  const { jobId } = useParams({ from: "/jobs/$jobId" });
  const { data: job, isLoading } = useGetJob(jobId);
  const { data: hasApplied } = useCheckIfApplied(jobId);
  const { data: savedJobIds } = useGetSavedJobs();
  const { data: userProfile } = useGetCallerUserProfile();
  const { identity } = useInternetIdentity();

  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");

  const submitApplicationMutation = useSubmitApplication();
  const saveJobMutation = useSaveJob();
  const removeSavedJobMutation = useRemoveSavedJob();
  const navigate = useNavigate();

  const isJobSeeker = userProfile?.userType === "jobSeeker";
  const isSaved = savedJobIds?.includes(jobId || "") || false;

  const handleApply = async () => {
    if (!identity || !job) return;

    if (!coverLetter.trim()) {
      toast.error("Please write a cover letter");
      return;
    }

    try {
      await submitApplicationMutation.mutateAsync({
        jobId: job.jobId,
        applicantId: identity.getPrincipal(),
        coverLetter: coverLetter.trim(),
        appliedAt: BigInt(Date.now() * 1_000_000),
        status: "pending" as Status__1,
      });

      toast.success("Application submitted successfully!");
      setApplyDialogOpen(false);
      setCoverLetter("");
    } catch (error) {
      console.error("Error submitting application:", error);
      toast.error("Failed to submit application");
    }
  };

  const handleSaveToggle = async () => {
    if (!jobId) return;

    try {
      if (isSaved) {
        await removeSavedJobMutation.mutateAsync(jobId);
        toast.success("Job removed from saved");
      } else {
        await saveJobMutation.mutateAsync(jobId);
        toast.success("Job saved successfully");
      }
    } catch (error) {
      console.error("Error toggling save:", error);
      toast.error("Failed to save job");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="container py-12">
        <Card>
          <CardHeader>
            <CardTitle>Job Not Found</CardTitle>
            <CardDescription>
              The job you're looking for doesn't exist or has been removed.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link to="/jobs">
              <Button>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Jobs
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="bg-gradient-to-br from-primary/5 via-accent/5 to-background border-b">
        <div className="container py-8">
          <Link to="/jobs">
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Button>
          </Link>

          <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
            <div className="flex-1">
              <div className="flex items-start gap-3 mb-4">
                <h1 className="font-serif text-3xl lg:text-4xl font-bold">
                  {job.title}
                </h1>
                <Badge
                  variant={job.status === "open" ? "default" : "secondary"}
                  className={
                    job.status === "open"
                      ? "bg-success/20 text-success-foreground border-success/40"
                      : ""
                  }
                >
                  {job.status}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-4 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{job.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  <span>{EMPLOYMENT_TYPE_LABELS[job.employmentType]}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>Deadline: {formatDate(job.deadline)}</span>
                </div>
              </div>
            </div>

            {identity && isJobSeeker && job.status === "open" && (
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleSaveToggle}
                  disabled={
                    saveJobMutation.isPending || removeSavedJobMutation.isPending
                  }
                >
                  <Heart
                    className={`h-4 w-4 mr-2 ${isSaved ? "fill-primary" : ""}`}
                  />
                  {isSaved ? "Saved" : "Save"}
                </Button>
                <Button
                  size="lg"
                  onClick={() => setApplyDialogOpen(true)}
                  disabled={hasApplied}
                >
                  {hasApplied ? "Already Applied" : "Apply Now"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Job Description</CardTitle>
              </CardHeader>
              <CardContent className="prose prose-sm max-w-none">
                <p className="whitespace-pre-wrap text-foreground">
                  {job.description}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Required Skills</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="secondary"
                      className="bg-secondary/50"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Job Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <div className="text-muted-foreground mb-1">
                    Experience Level
                  </div>
                  <div className="font-medium">
                    {EXPERIENCE_LEVEL_LABELS[job.experienceLevel]}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">
                    Employment Type
                  </div>
                  <div className="font-medium">
                    {EMPLOYMENT_TYPE_LABELS[job.employmentType]}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">Salary Range</div>
                  <div className="font-medium">
                    {formatSalary(job.salaryMin, job.salaryMax)}
                  </div>
                </div>
                <div>
                  <div className="text-muted-foreground mb-1">
                    Application Deadline
                  </div>
                  <div className="font-medium">{formatDate(job.deadline)}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Apply Dialog */}
      <Dialog open={applyDialogOpen} onOpenChange={setApplyDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Apply for {job.title}</DialogTitle>
            <DialogDescription>
              Tell us why you're a great fit for this position
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="coverLetter">Cover Letter *</Label>
              <Textarea
                id="coverLetter"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Explain why you're interested in this role and what makes you a strong candidate..."
                rows={8}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setApplyDialogOpen(false)}
              disabled={submitApplicationMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={submitApplicationMutation.isPending}
            >
              {submitApplicationMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Application"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
