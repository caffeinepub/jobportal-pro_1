import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerUserProfile,
  useSaveCallerUserProfile,
} from "../hooks/useQueries";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { UserType } from "../backend.d";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { isValidEmail } from "../utils/validation";

export function RegisterPage() {
  const { login, clear, identity, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading } = useGetCallerUserProfile();
  const saveProfileMutation = useSaveCallerUserProfile();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userType, setUserType] = useState<UserType>("jobSeeker" as UserType);
  const [companyName, setCompanyName] = useState("");

  useEffect(() => {
    if (!isLoading && identity && userProfile) {
      navigate({ to: "/" });
    }
  }, [identity, userProfile, isLoading, navigate]);

  const handleLoginFirst = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error("Login error:", error);
      if (error.message === "User is already authenticated") {
        await clear();
        setTimeout(() => login(), 300);
      } else {
        toast.error("Login failed. Please try again.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (userType === "employer" && !companyName.trim()) {
      toast.error("Please enter your company name");
      return;
    }

    try {
      await saveProfileMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        userType,
        companyName: userType === "employer" ? companyName.trim() : "",
        bio: "",
        phone: "",
        location: "",
        skills: [],
        companyDescription: "",
        resumeFileId: "",
      });

      toast.success("Profile created successfully!");
      navigate({ to: "/" });
    } catch (error) {
      console.error("Error creating profile:", error);
      toast.error("Failed to create profile. Please try again.");
    }
  };

  if (!identity) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-primary/5 via-accent/5 to-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <UserPlus className="h-6 w-6 text-primary" />
            </div>
            <CardTitle className="font-serif text-2xl">
              Create Your Account
            </CardTitle>
            <CardDescription>
              First, connect with Internet Identity to secure your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={handleLoginFirst}
              disabled={loginStatus === "logging-in"}
              className="w-full h-12"
              size="lg"
            >
              {loginStatus === "logging-in" ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Connecting...
                </>
              ) : (
                "Connect Internet Identity"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-gradient-to-br from-primary/5 via-accent/5 to-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <UserPlus className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="font-serif text-2xl">
            Complete Your Profile
          </CardTitle>
          <CardDescription>
            Tell us a bit about yourself to get started
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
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
                placeholder="john@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>I am a *</Label>
              <RadioGroup
                value={userType}
                onValueChange={(value) => setUserType(value as UserType)}
              >
                <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-accent/5">
                  <RadioGroupItem value="jobSeeker" id="jobSeeker" />
                  <Label
                    htmlFor="jobSeeker"
                    className="font-normal flex-1 cursor-pointer"
                  >
                    <div className="font-medium">Job Seeker</div>
                    <div className="text-xs text-muted-foreground">
                      Looking for career opportunities
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-accent/5">
                  <RadioGroupItem value="employer" id="employer" />
                  <Label
                    htmlFor="employer"
                    className="font-normal flex-1 cursor-pointer"
                  >
                    <div className="font-medium">Employer</div>
                    <div className="text-xs text-muted-foreground">
                      Hiring talented professionals
                    </div>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {userType === "employer" && (
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Corp"
                  required
                />
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12"
              size="lg"
              disabled={saveProfileMutation.isPending}
            >
              {saveProfileMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Profile...
                </>
              ) : (
                "Create Profile"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
