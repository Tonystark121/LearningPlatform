import mongoose, { Schema, model, models, Types } from "mongoose";

/* ------------------------------------------------------------------ */
/* User                                                                */
/* ------------------------------------------------------------------ */

export interface IUser {
  _id: Types.ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  currentRole?: string;
  targetRole?: string;
  experienceYears?: number;
  technologies: string[];
  targetSkills: string[];
  githubUsername?: string;
  linkedinUrl?: string;
  timezone?: string;
  weeklyHours: number;
  preferredDays: string[];
  studyTime?: string;
  onboarded: boolean;
  xp: number;
  streakCurrent: number;
  streakLongest: number;
  lastCheckInDate?: string; // YYYY-MM-DD
  hideFromLeaderboard: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    currentRole: String,
    targetRole: String,
    experienceYears: Number,
    technologies: { type: [String], default: [] },
    targetSkills: { type: [String], default: [] },
    githubUsername: String,
    linkedinUrl: String,
    timezone: String,
    weeklyHours: { type: Number, default: 10 },
    preferredDays: { type: [String], default: [] },
    studyTime: String,
    onboarded: { type: Boolean, default: false },
    xp: { type: Number, default: 0 },
    streakCurrent: { type: Number, default: 0 },
    streakLongest: { type: Number, default: 0 },
    lastCheckInDate: String,
    hideFromLeaderboard: { type: Boolean, default: false },
  },
  { timestamps: true }
);

/* ------------------------------------------------------------------ */
/* Workspace + membership                                              */
/* ------------------------------------------------------------------ */

export type WorkspaceRole = "OWNER" | "ADMIN" | "MENTOR" | "MEMBER";

export interface IWorkspace {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  inviteCode: string;
  ownerId: Types.ObjectId;
  createdAt: Date;
}

const WorkspaceSchema = new Schema<IWorkspace>(
  {
    name: { type: String, required: true, trim: true },
    description: String,
    inviteCode: { type: String, required: true, unique: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

export interface IWorkspaceMember {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  userId: Types.ObjectId;
  role: WorkspaceRole;
  joinedAt: Date;
}

const WorkspaceMemberSchema = new Schema<IWorkspaceMember>({
  workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, enum: ["OWNER", "ADMIN", "MENTOR", "MEMBER"], default: "MEMBER" },
  joinedAt: { type: Date, default: Date.now },
});
WorkspaceMemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });

/* ------------------------------------------------------------------ */
/* Learning Journey (roadmap with embedded phases/topics)              */
/* ------------------------------------------------------------------ */

export type TopicStatus = "TODO" | "IN_PROGRESS" | "DONE";

export interface IJourneyTopic {
  _id: Types.ObjectId;
  title: string;
  status: TopicStatus;
  estimatedHours?: number;
  notes?: string;
  completedAt?: Date;
}

export interface IJourneyPhase {
  _id: Types.ObjectId;
  title: string;
  topics: IJourneyTopic[];
}

export interface IJourney {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  currentRole: string;
  targetRole: string;
  phases: IJourneyPhase[];
  createdAt: Date;
  updatedAt: Date;
}

const JourneyTopicSchema = new Schema<IJourneyTopic>({
  title: { type: String, required: true },
  status: { type: String, enum: ["TODO", "IN_PROGRESS", "DONE"], default: "TODO" },
  estimatedHours: Number,
  notes: String,
  completedAt: Date,
});

const JourneyPhaseSchema = new Schema<IJourneyPhase>({
  title: { type: String, required: true },
  topics: { type: [JourneyTopicSchema], default: [] },
});

const JourneySchema = new Schema<IJourney>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true },
    currentRole: { type: String, required: true },
    targetRole: { type: String, required: true },
    phases: { type: [JourneyPhaseSchema], default: [] },
  },
  { timestamps: true }
);

/* ------------------------------------------------------------------ */
/* Task + proof of work                                                */
/* ------------------------------------------------------------------ */

export type TaskStatus = "TODO" | "IN_PROGRESS" | "BLOCKED" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";
export type ProofType =
  | "GITHUB_COMMIT"
  | "GITHUB_PR"
  | "REPOSITORY"
  | "ARTICLE"
  | "NOTES"
  | "DEMO"
  | "CERTIFICATE"
  | "OTHER";

export interface ITaskProof {
  type: ProofType;
  url?: string;
  note?: string;
  addedAt: Date;
}

export interface ITask {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string; // YYYY-MM-DD
  estimatedMinutes?: number;
  skill?: string;
  tags: string[];
  proofs: ITaskProof[];
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TaskProofSchema = new Schema<ITaskProof>({
  type: {
    type: String,
    enum: [
      "GITHUB_COMMIT",
      "GITHUB_PR",
      "REPOSITORY",
      "ARTICLE",
      "NOTES",
      "DEMO",
      "CERTIFICATE",
      "OTHER",
    ],
    default: "OTHER",
  },
  url: String,
  note: String,
  addedAt: { type: Date, default: Date.now },
});

const TaskSchema = new Schema<ITask>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
    title: { type: String, required: true, trim: true },
    description: String,
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"],
      default: "TODO",
      index: true,
    },
    priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
    dueDate: String,
    estimatedMinutes: Number,
    skill: String,
    tags: { type: [String], default: [] },
    proofs: { type: [TaskProofSchema], default: [] },
    completedAt: Date,
  },
  { timestamps: true }
);

/* ------------------------------------------------------------------ */
/* Daily check-in                                                      */
/* ------------------------------------------------------------------ */

export interface ICheckIn {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  date: string; // YYYY-MM-DD
  workedOn: string;
  minutes: number;
  learned?: string;
  blockers?: string;
  tomorrow?: string;
  shared: boolean;
  createdAt: Date;
}

const CheckInSchema = new Schema<ICheckIn>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace" },
    date: { type: String, required: true },
    workedOn: { type: String, required: true },
    minutes: { type: Number, required: true, min: 0 },
    learned: String,
    blockers: String,
    tomorrow: String,
    shared: { type: Boolean, default: true },
  },
  { timestamps: true }
);
CheckInSchema.index({ userId: 1, date: 1 }, { unique: true });

/* ------------------------------------------------------------------ */
/* Discussions                                                         */
/* ------------------------------------------------------------------ */

export type DiscussionCategory =
  | "QUESTION"
  | "IDEA"
  | "RESOURCE"
  | "CAREER"
  | "ARCHITECTURE"
  | "HELP_WANTED"
  | "ANNOUNCEMENT";

export interface IDiscussionReply {
  _id: Types.ObjectId;
  authorId: Types.ObjectId;
  body: string;
  isAnswer: boolean;
  createdAt: Date;
}

export interface IDiscussion {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  authorId: Types.ObjectId;
  category: DiscussionCategory;
  title: string;
  body: string;
  tags: string[];
  pinned: boolean;
  answered: boolean;
  replies: IDiscussionReply[];
  createdAt: Date;
  updatedAt: Date;
}

const DiscussionReplySchema = new Schema<IDiscussionReply>({
  authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  body: { type: String, required: true },
  isAnswer: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const DiscussionSchema = new Schema<IDiscussion>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    category: {
      type: String,
      enum: [
        "QUESTION",
        "IDEA",
        "RESOURCE",
        "CAREER",
        "ARCHITECTURE",
        "HELP_WANTED",
        "ANNOUNCEMENT",
      ],
      default: "QUESTION",
    },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    tags: { type: [String], default: [] },
    pinned: { type: Boolean, default: false },
    answered: { type: Boolean, default: false },
    replies: { type: [DiscussionReplySchema], default: [] },
  },
  { timestamps: true }
);

/* ------------------------------------------------------------------ */
/* Knowledge hub resources                                             */
/* ------------------------------------------------------------------ */

export type ResourceCategory =
  | "ARTICLE"
  | "VIDEO"
  | "COURSE"
  | "DOCS"
  | "BOOK"
  | "REPO"
  | "CHEATSHEET"
  | "OTHER";

export interface IResource {
  _id: Types.ObjectId;
  workspaceId: Types.ObjectId;
  submittedById: Types.ObjectId;
  title: string;
  url: string;
  description?: string;
  category: ResourceCategory;
  technologies: string[];
  difficulty?: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  bookmarkedBy: Types.ObjectId[];
  createdAt: Date;
}

const ResourceSchema = new Schema<IResource>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    submittedById: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    description: String,
    category: {
      type: String,
      enum: ["ARTICLE", "VIDEO", "COURSE", "DOCS", "BOOK", "REPO", "CHEATSHEET", "OTHER"],
      default: "ARTICLE",
    },
    technologies: { type: [String], default: [] },
    difficulty: { type: String, enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"] },
    bookmarkedBy: { type: [Schema.Types.ObjectId], default: [] },
  },
  { timestamps: true }
);

/* ------------------------------------------------------------------ */
/* Activity feed                                                       */
/* ------------------------------------------------------------------ */

export type ActivityType =
  | "TASK_COMPLETED"
  | "TOPIC_COMPLETED"
  | "PHASE_COMPLETED"
  | "CHECKIN"
  | "DISCUSSION_CREATED"
  | "REPLY_CREATED"
  | "RESOURCE_SHARED"
  | "MEMBER_JOINED"
  | "JOURNEY_CREATED";

export interface IActivity {
  _id: Types.ObjectId;
  workspaceId?: Types.ObjectId;
  userId: Types.ObjectId;
  type: ActivityType;
  message: string;
  createdAt: Date;
}

const ActivitySchema = new Schema<IActivity>(
  {
    workspaceId: { type: Schema.Types.ObjectId, ref: "Workspace", index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);
ActivitySchema.index({ createdAt: -1 });

/* ------------------------------------------------------------------ */
/* Model registry (hot-reload safe)                                    */
/* ------------------------------------------------------------------ */

export const User = (models.User as mongoose.Model<IUser>) || model<IUser>("User", UserSchema);
export const Workspace =
  (models.Workspace as mongoose.Model<IWorkspace>) || model<IWorkspace>("Workspace", WorkspaceSchema);
export const WorkspaceMember =
  (models.WorkspaceMember as mongoose.Model<IWorkspaceMember>) ||
  model<IWorkspaceMember>("WorkspaceMember", WorkspaceMemberSchema);
export const Journey =
  (models.Journey as mongoose.Model<IJourney>) || model<IJourney>("Journey", JourneySchema);
export const Task = (models.Task as mongoose.Model<ITask>) || model<ITask>("Task", TaskSchema);
export const CheckIn =
  (models.CheckIn as mongoose.Model<ICheckIn>) || model<ICheckIn>("CheckIn", CheckInSchema);
export const Discussion =
  (models.Discussion as mongoose.Model<IDiscussion>) ||
  model<IDiscussion>("Discussion", DiscussionSchema);
export const Resource =
  (models.Resource as mongoose.Model<IResource>) || model<IResource>("Resource", ResourceSchema);
export const Activity =
  (models.Activity as mongoose.Model<IActivity>) || model<IActivity>("Activity", ActivitySchema);
