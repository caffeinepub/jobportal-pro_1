import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, MapPin, DollarSign, Clock } from "lucide-react";
import type { Job } from "../backend.d";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
} from "../utils/enums";
import { formatSalary, getTimeFromNow } from "../utils/formatters";
import { Link } from "@tanstack/react-router";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Link to="/jobs/$jobId" params={{ jobId: job.jobId }}>
      <Card className="h-full transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/30 cursor-pointer group">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1">
              <h3 className="font-serif text-xl font-semibold mb-1 group-hover:text-primary transition-colors">
                {job.title}
              </h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                <span>{job.location}</span>
              </div>
            </div>
            <Badge
              variant={job.status === "open" ? "default" : "secondary"}
              className={
                job.status === "open"
                  ? "bg-success/20 text-success-foreground border-success/40 hover:bg-success/30"
                  : ""
              }
            >
              {job.status}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {job.description}
          </p>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1.5 text-sm text-foreground/80">
              <Briefcase className="h-3.5 w-3.5 text-primary" />
              <span>{EMPLOYMENT_TYPE_LABELS[job.employmentType]}</span>
            </div>
            <div className="flex items-center gap-1.5 text-sm text-foreground/80">
              <DollarSign className="h-3.5 w-3.5 text-accent" />
              <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {job.requiredSkills.slice(0, 3).map((skill) => (
              <Badge
                key={skill}
                variant="secondary"
                className="text-xs bg-secondary/50"
              >
                {skill}
              </Badge>
            ))}
            {job.requiredSkills.length > 3 && (
              <Badge variant="secondary" className="text-xs bg-secondary/50">
                +{job.requiredSkills.length - 3}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground pt-2 border-t">
            <Clock className="h-3 w-3" />
            <span>Posted {getTimeFromNow(job.deadline)}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
