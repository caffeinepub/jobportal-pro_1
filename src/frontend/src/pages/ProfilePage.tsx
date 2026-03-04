import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DashboardSidebar } from "../components/DashboardSidebar";
import { ProtectedRoute } from "../components/ProtectedRoute";
import {
  useGetCallerUserProfile,
  useUpdateUserProfile,
} from "../hooks/useQueries";
import { Loader2, Upload, X, Download } from "lucide-react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";

function ProfileContent() {
  const { data: userProfile, isLoading } = useGetCallerUserProfile();
  const updateProfileMutation = useUpdateUserProfile();

  const [name, setName] = useState(userProfile?.name || "");
  const [email, setEmail] = useState(userProfile?.email || "");
  const [phone, setPhone] = useState(userProfile?.phone || "");
  const [location, setLocation] = useState(userProfile?.location || "");
  const [bio, setBio] = useState(userProfile?.bio || "");
  const [companyName, setCompanyName] = useState(userProfile?.companyName || "");
  const [companyDescription, setCompanyDescription] = useState(
    userProfile?.companyDescription || ""
  );
  const [skills, setSkills] = useState<string[]>(userProfile?.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const isEmployer = userProfile?.userType === "employer";

  useState(() => {
    if (userProfile) {
      setName(userProfile.name);
      setEmail(userProfile.email);
      setPhone(userProfile.phone);
      setLocation(userProfile.location);
      setBio(userProfile.bio);
      setCompanyName(userProfile.companyName);
      setCompanyDescription(userProfile.companyDescription);
      setSkills(userProfile.skills);
    }
  });

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Resume file must be less than 10MB");
        return;
      }
      setResumeFile(file);
    }
  };

  const handleDownloadResume = async () => {
    if (!userProfile?.resumeFileId) return;

    try {
      const blob = ExternalBlob.fromURL(userProfile.resumeFileId);
      const bytes = await blob.getBytes();
      const url = URL.createObjectURL(
        new Blob([bytes], { type: "application/pdf" })
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = `${userProfile.name}_resume.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Resume downloaded");
    } catch (error) {
      console.error("Error downloading resume:", error);
      toast.error("Failed to download resume");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userProfile) return;

    let resumeFileId = userProfile.resumeFileId;

    // Upload resume if new file selected
    if (resumeFile) {
      try {
        setIsUploading(true);
        const arrayBuffer = await resumeFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        const blob = ExternalBlob.fromBytes(uint8Array).withUploadProgress(
          (percentage) => setUploadProgress(percentage)
        );
        resumeFileId = blob.getDirectURL();
        setIsUploading(false);
      } catch (error) {
        console.error("Error uploading resume:", error);
        toast.error("Failed to upload resume");
        setIsUploading(false);
        return;
      }
    }

    try {
      await updateProfileMutation.mutateAsync({
        ...userProfile,
        name,
        email,
        phone,
        location,
        bio,
        companyName,
        companyDescription,
        skills,
        resumeFileId,
      });

      toast.success("Profile updated successfully!");
      setResumeFile(null);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    }
  };

  if (isLoading || !userProfile) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">
      <DashboardSidebar userType={userProfile.userType} />

      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-serif text-3xl font-bold mb-6">
            {isEmployer ? "Company Profile" : "My Profile"}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      {isEmployer ? "Contact Name" : "Full Name"} *
                    </Label>
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City, Country"
                    />
                  </div>
                </div>

                {isEmployer && (
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name *</Label>
                    <Input
                      id="companyName"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="bio">
                    {isEmployer ? "Company Description" : "Bio"}
                  </Label>
                  <Textarea
                    id="bio"
                    value={isEmployer ? companyDescription : bio}
                    onChange={(e) =>
                      isEmployer
                        ? setCompanyDescription(e.target.value)
                        : setBio(e.target.value)
                    }
                    rows={4}
                    placeholder={
                      isEmployer
                        ? "Tell us about your company..."
                        : "Tell us about yourself..."
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {!isEmployer && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif">Skills</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddSkill();
                          }
                        }}
                        placeholder="Add a skill..."
                      />
                      <Button
                        type="button"
                        onClick={handleAddSkill}
                        variant="outline"
                      >
                        Add
                      </Button>
                    </div>

                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {skills.map((skill) => (
                          <Badge
                            key={skill}
                            variant="secondary"
                            className="pl-3 pr-1 py-1"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(skill)}
                              className="ml-2 hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="font-serif">Resume</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {userProfile.resumeFileId && !resumeFile && (
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <span className="text-sm">Current Resume</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleDownloadResume}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </Button>
                      </div>
                    )}

                    <div>
                      <Label htmlFor="resume" className="cursor-pointer">
                        <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors">
                          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                          <div className="text-sm text-muted-foreground">
                            {resumeFile
                              ? resumeFile.name
                              : "Click to upload resume (PDF, max 10MB)"}
                          </div>
                        </div>
                      </Label>
                      <Input
                        id="resume"
                        type="file"
                        accept=".pdf"
                        onChange={handleResumeChange}
                        className="hidden"
                      />
                    </div>

                    {isUploading && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            <Button
              type="submit"
              size="lg"
              disabled={updateProfileMutation.isPending || isUploading}
              className="w-full"
            >
              {updateProfileMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Profile"
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}

export function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
