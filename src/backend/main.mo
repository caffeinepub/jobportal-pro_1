import Array "mo:core/Array";
import Map "mo:core/Map";
import List "mo:core/List";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";

actor {
  include MixinStorage();

  public type UserRole = AccessControl.UserRole;

  module UserProfile {
    public type UserType = {
      #jobSeeker;
      #employer;
    };

    public type Profile = {
      userType : UserType;
      name : Text;
      email : Text;
      bio : Text;
      phone : Text;
      location : Text;
      skills : [Text];
      companyName : Text;
      companyDescription : Text;
      resumeFileId : Text;
    };
  };
  public type UserProfile = UserProfile.Profile;

  module Job {
    public type EmploymentType = {
      #fullTime;
      #partTime;
      #contract;
      #internship;
    };

    public type ExperienceLevel = {
      #entry;
      #mid;
      #senior;
      #executive;
    };

    public type Status = {
      #open;
      #closed;
      #paused;
    };

    public type Job = {
      jobId : Text;
      title : Text;
      description : Text;
      location : Text;
      salaryMin : Nat;
      salaryMax : Nat;
      employmentType : EmploymentType;
      experienceLevel : ExperienceLevel;
      requiredSkills : [Text];
      deadline : Time.Time;
      status : Status;
      employerId : Principal;
    };
  };

  module Application {
    public type Status = {
      #pending;
      #reviewed;
      #accepted;
      #rejected;
    };

    public type Application = {
      jobId : Text;
      applicantId : Principal;
      status : Status;
      coverLetter : Text;
      appliedAt : Time.Time;
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let users = Map.empty<Principal, UserProfile>();
  let jobs = Map.empty<Text, Job.Job>();
  let applications = Map.empty<Text, Application.Application>();
  let savedJobs = Map.empty<Principal, List.List<Text>>();

  // User Profile Management
  public shared ({ caller }) func createUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    users.add(caller, profile);
  };

  public shared ({ caller }) func updateUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    switch (users.get(caller)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?_) {
        users.add(caller, profile);
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or be an admin");
    };
    switch (users.get(user)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    switch (users.get(caller)) {
      case (null) { Runtime.trap("Profile does not exist") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    users.add(caller, profile);
  };

  public query ({ caller }) func getAllUsers() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    users.values().toArray();
  };

  public shared ({ caller }) func deleteUser(user : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete users");
    };
    users.remove(user);
  };

  // Job Management
  public shared ({ caller }) func createJob(job : Job.Job) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create jobs");
    };
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User profile does not exist") };
      case (?profile) {
        switch (profile.userType) {
          case (#employer) {
            let jobId = job.title.concat(Time.now().toText());
            jobs.add(jobId, { job with jobId; employerId = caller });
            jobId;
          };
          case (#jobSeeker) { Runtime.trap("Unauthorized: Only employers can create jobs") };
        };
      };
    };
  };

  public shared ({ caller }) func updateJob(jobId : Text, job : Job.Job) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update jobs");
    };
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?existingJob) {
        if (existingJob.employerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the job owner or admin can update this job");
        };
        jobs.add(jobId, { job with jobId; employerId = existingJob.employerId });
      };
    };
  };

  public shared ({ caller }) func deleteJob(jobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete jobs");
    };
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?existingJob) {
        if (existingJob.employerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the job owner or admin can delete this job");
        };
        jobs.remove(jobId);
      };
    };
  };

  public query ({ caller }) func getJob(jobId : Text) : async Job.Job {
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) { job };
    };
  };

  public query ({ caller }) func getAllJobs() : async [Job.Job] {
    jobs.values().toArray();
  };

  public query ({ caller }) func searchJobsByTitle(keyword : Text) : async [Job.Job] {
    jobs.values().toArray().filter(
      func(j) { j.title.contains(#text keyword) }
    );
  };

  public query ({ caller }) func filterJobs(location : ?Text, employmentType : ?Job.EmploymentType) : async [Job.Job] {
    jobs.values().toArray().filter(
      func(j) {
        let locationMatch = switch (location) {
          case (null) { true };
          case (?loc) { j.location == loc };
        };
        let typeMatch = switch (employmentType) {
          case (null) { true };
          case (?t) { j.employmentType == t };
        };
        locationMatch and typeMatch;
      }
    );
  };

  // Application Management
  public shared ({ caller }) func submitApplication(application : Application.Application) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit applications");
    };
    switch (users.get(caller)) {
      case (null) { Runtime.trap("User profile does not exist") };
      case (?profile) {
        switch (profile.userType) {
          case (#jobSeeker) {
            let appId = application.jobId.concat(caller.toText());
            switch (applications.get(appId)) {
              case (null) {
                applications.add(appId, { application with applicantId = caller; appliedAt = Time.now() });
              };
              case (?_) { Runtime.trap("User already applied to this job") };
            };
          };
          case (#employer) { Runtime.trap("Unauthorized: Only job seekers can submit applications") };
        };
      };
    };
  };

  public query ({ caller }) func getApplicationsByUser(user : Principal) : async [Application.Application] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own applications or be an admin");
    };
    let filtered = applications.values().toArray().filter(
      func(app) { app.applicantId == user }
    );
    filtered;
  };

  public query ({ caller }) func getApplicationsByJob(jobId : Text) : async [Application.Application] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view applications");
    };
    switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) {
        if (job.employerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the job owner or admin can view applications for this job");
        };
        applications.values().toArray().filter(
          func(app) { app.jobId == jobId }
        );
      };
    };
  };

  public shared ({ caller }) func updateApplicationStatus(appId : Text, status : Application.Status) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update application status");
    };
    switch (applications.get(appId)) {
      case (null) { Runtime.trap("Application not found") };
      case (?app) {
        switch (jobs.get(app.jobId)) {
          case (null) { Runtime.trap("Job not found") };
          case (?job) {
            if (job.employerId != caller and not AccessControl.isAdmin(accessControlState, caller)) {
              Runtime.trap("Unauthorized: Only the job owner or admin can update application status");
            };
            applications.add(appId, { app with status });
          };
        };
      };
    };
  };

  public query ({ caller }) func checkIfApplied(jobId : Text) : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can check application status");
    };
    let appId = jobId.concat(caller.toText());
    switch (applications.get(appId)) {
      case (null) { false };
      case (?_) { true };
    };
  };

  public shared ({ caller }) func saveJob(jobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save jobs");
    };
    let currentList = switch (savedJobs.get(caller)) {
      case (null) { List.empty<Text>() };
      case (?list) { list };
    };
    currentList.add(jobId);
    savedJobs.add(caller, currentList);
  };

  public shared ({ caller }) func removeSavedJob(jobId : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can remove saved jobs");
    };
    switch (savedJobs.get(caller)) {
      case (null) { () };
      case (?list) {
        let newList = list.filter(func(j) { j != jobId });
        savedJobs.add(caller, newList);
      };
    };
  };

  public query ({ caller }) func getSavedJobs(user : Principal) : async [Text] {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own saved jobs or be an admin");
    };
    switch (savedJobs.get(user)) {
      case (null) { [] };
      case (?list) { list.toArray() };
    };
  };

  public query ({ caller }) func getApplicationCountForUser(user : Principal) : async Nat {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own stats or be an admin");
    };
    let filtered = applications.values().toArray().filter(
      func(app) { app.applicantId == user }
    );
    filtered.size();
  };

  public query ({ caller }) func getSavedJobsCountForUser(user : Principal) : async Nat {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own stats or be an admin");
    };
    switch (savedJobs.get(user)) {
      case (null) { 0 };
      case (?list) { list.size() };
    };
  };

  public query ({ caller }) func getPostedJobsCountForEmployer(employer : Principal) : async Nat {
    if (caller != employer and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own stats or be an admin");
    };
    let filtered = jobs.values().toArray().filter(
      func(job) { job.employerId == employer }
    );
    filtered.size();
  };

  public query ({ caller }) func getTotalApplicantsForEmployer(employer : Principal) : async Nat {
    if (caller != employer and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own stats or be an admin");
    };
    let employerJobs = jobs.values().toArray().filter(
      func(job) { job.employerId == employer }
    );
    let employerJobIds = employerJobs.map(func(job) { job.jobId });
    let filtered = applications.values().toArray().filter(
      func(app) {
        employerJobIds.any(
          func(jId) { Text.equal(jId, app.jobId) }
        );
      }
    );
    filtered.size();
  };
};
