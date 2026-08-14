/**
 * Seed script — creates a demo workspace with two users so you can explore
 * the platform immediately.
 *
 *   npm run seed
 *
 * Demo accounts (password for both: demo1234):
 *   rajeev@demo.dev  — Backend Engineer journey, workspace owner
 *   ankit@demo.dev   — DevOps Engineer journey, member
 */
import bcrypt from "bcryptjs";
import { dbConnect } from "../src/lib/db";
import { generateJourneyPhases } from "../src/lib/journeyTemplates";
import { makeInviteCode } from "../src/lib/service";
import { todayStr } from "../src/lib/dates";
import {
  Activity,
  CheckIn,
  Discussion,
  Journey,
  Resource,
  Task,
  User,
  Workspace,
  WorkspaceMember,
} from "../src/models";

async function main() {
  await dbConnect();

  if (await User.findOne({ email: "rajeev@demo.dev" }).lean()) {
    console.log("Seed data already exists — nothing to do.");
    process.exit(0);
  }

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const rajeev = await User.create({
    name: "Rajeev Raj",
    email: "rajeev@demo.dev",
    passwordHash,
    currentRole: "Software Developer",
    targetRole: "Backend Engineer",
    experienceYears: 3,
    technologies: ["Java", "SQL", "Git"],
    targetSkills: ["Spring Boot", "Docker", "System Design"],
    githubUsername: "rajeevraj",
    weeklyHours: 10,
    preferredDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
    studyTime: "8 PM – 10 PM",
    onboarded: true,
    xp: 45,
    streakCurrent: 1,
    lastCheckInDate: todayStr(),
  });

  const ankit = await User.create({
    name: "Ankit Kumar",
    email: "ankit@demo.dev",
    passwordHash,
    currentRole: "System Administrator",
    targetRole: "DevOps Engineer",
    experienceYears: 4,
    technologies: ["Linux", "Bash"],
    targetSkills: ["Docker", "Kubernetes", "AWS"],
    githubUsername: "ankitk",
    weeklyHours: 8,
    preferredDays: ["Mon", "Wed", "Fri", "Sat"],
    studyTime: "9 PM – 11 PM",
    onboarded: true,
    xp: 20,
  });

  await Journey.create({
    userId: rajeev._id,
    title: "Software Developer → Backend Engineer",
    currentRole: "Software Developer",
    targetRole: "Backend Engineer",
    phases: generateJourneyPhases("Backend Engineer", []),
  });
  await Journey.create({
    userId: ankit._id,
    title: "System Administrator → DevOps Engineer",
    currentRole: "System Administrator",
    targetRole: "DevOps Engineer",
    phases: generateJourneyPhases("DevOps Engineer", []),
  });

  const workspace = await Workspace.create({
    name: "DevSwitch Squad",
    description: "Learning together, building together.",
    inviteCode: makeInviteCode(),
    ownerId: rajeev._id,
  });
  await WorkspaceMember.create({ workspaceId: workspace._id, userId: rajeev._id, role: "OWNER" });
  await WorkspaceMember.create({ workspaceId: workspace._id, userId: ankit._id, role: "MEMBER" });

  await Task.create({
    userId: rajeev._id,
    title: "Build a REST API with Spring Boot",
    description: "CRUD endpoints + validation + tests",
    priority: "HIGH",
    skill: "Spring Boot",
    status: "IN_PROGRESS",
  });
  await Task.create({
    userId: rajeev._id,
    title: "Solve 3 HashMap problems",
    priority: "MEDIUM",
    skill: "DSA",
  });

  await CheckIn.create({
    userId: rajeev._id,
    workspaceId: workspace._id,
    date: todayStr(),
    workedOn: "Spring Boot controllers and dependency injection",
    minutes: 90,
    learned: "How @Autowired resolution works under the hood",
    tomorrow: "Build the repository layer",
    shared: true,
  });

  const discussion = await Discussion.create({
    workspaceId: workspace._id,
    authorId: rajeev._id,
    category: "QUESTION",
    title: "How does Java HashMap resize?",
    body: "What actually happens internally when a `HashMap` exceeds its load factor?\n\n```java\nMap<String, Integer> map = new HashMap<>();\n```",
    tags: ["java", "collections"],
  });
  discussion.replies.push({
    authorId: ankit._id,
    body: "It doubles the bucket array and rehashes all entries once size > capacity × 0.75.",
    isAnswer: false,
    createdAt: new Date(),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);
  await discussion.save();

  await Resource.create({
    workspaceId: workspace._id,
    submittedById: ankit._id,
    title: "Kubernetes networking, explained",
    url: "https://kubernetes.io/docs/concepts/services-networking/",
    description: "The official docs — genuinely the best starting point.",
    category: "DOCS",
    technologies: ["Kubernetes"],
    difficulty: "INTERMEDIATE",
  });

  await Activity.create({
    workspaceId: workspace._id,
    userId: rajeev._id,
    type: "MEMBER_JOINED",
    message: "Rajeev Raj created the workspace “DevSwitch Squad”",
  });

  console.log("Seed complete ✅");
  console.log("  Sign in as rajeev@demo.dev or ankit@demo.dev (password: demo1234)");
  console.log(`  Workspace invite code: ${workspace.inviteCode}`);
  process.exit(0);
}

main().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
