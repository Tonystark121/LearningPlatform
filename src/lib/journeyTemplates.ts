/**
 * Role-based roadmap templates used to generate a personalized Learning
 * Journey at onboarding. Phases the user already knows (matching their
 * current technologies) are still included — mastery is confirmed by
 * marking topics done, not by skipping them silently.
 */

export interface TemplatePhase {
  title: string;
  topics: { title: string; estimatedHours: number }[];
}

const h = (title: string, estimatedHours: number) => ({ title, estimatedHours });

export const ROLE_TEMPLATES: Record<string, TemplatePhase[]> = {
  "Backend Engineer": [
    {
      title: "Language Fundamentals",
      topics: [
        h("Core language syntax & OOP", 12),
        h("Collections & data structures", 10),
        h("Generics & type system", 6),
        h("Exception handling", 4),
        h("Concurrency & multithreading", 12),
        h("Streams / functional style", 6),
      ],
    },
    {
      title: "Frameworks & APIs",
      topics: [
        h("Framework fundamentals (Spring / Express / etc.)", 12),
        h("REST API design", 8),
        h("Dependency injection & configuration", 6),
        h("Authentication & authorization", 8),
        h("Validation & error handling", 5),
      ],
    },
    {
      title: "Databases",
      topics: [
        h("SQL fundamentals", 10),
        h("Schema design & normalization", 6),
        h("ORM / data access patterns", 6),
        h("Indexing & query performance", 6),
        h("Transactions & consistency", 5),
      ],
    },
    {
      title: "Architecture & Scale",
      topics: [
        h("System design fundamentals", 12),
        h("Caching strategies", 5),
        h("Message queues & async processing", 8),
        h("Microservices vs modular monolith", 6),
        h("Observability: logging, metrics, tracing", 6),
      ],
    },
    {
      title: "Delivery",
      topics: [
        h("Testing: unit, integration, e2e", 10),
        h("Docker fundamentals", 8),
        h("CI/CD pipelines", 6),
        h("Cloud deployment basics", 8),
        h("Capstone: production-grade API project", 25),
      ],
    },
  ],

  "Frontend Engineer": [
    {
      title: "Core Web",
      topics: [
        h("Modern JavaScript (ES2020+)", 12),
        h("TypeScript fundamentals", 10),
        h("HTML semantics & accessibility", 6),
        h("CSS layout: flexbox & grid", 8),
        h("Responsive design", 5),
      ],
    },
    {
      title: "React & Ecosystem",
      topics: [
        h("React components & hooks", 12),
        h("State management patterns", 8),
        h("Next.js: routing, SSR, server components", 12),
        h("Data fetching & caching", 6),
        h("Forms & validation", 5),
      ],
    },
    {
      title: "Quality & Craft",
      topics: [
        h("Testing: unit & component tests", 8),
        h("Performance: Core Web Vitals", 6),
        h("Accessibility deep dive", 6),
        h("Design systems & component libraries", 8),
      ],
    },
    {
      title: "Beyond the Browser",
      topics: [
        h("API design & integration", 6),
        h("Authentication flows", 5),
        h("Build tooling & bundlers", 4),
        h("Deployment & edge", 5),
        h("Capstone: polished production app", 25),
      ],
    },
  ],

  "Full Stack Engineer": [
    {
      title: "Frontend Foundation",
      topics: [
        h("Modern JavaScript & TypeScript", 14),
        h("React fundamentals", 10),
        h("Next.js app architecture", 10),
      ],
    },
    {
      title: "Backend Foundation",
      topics: [
        h("Node.js & Express / API routes", 10),
        h("REST API design", 8),
        h("Authentication & sessions", 8),
      ],
    },
    {
      title: "Data Layer",
      topics: [
        h("SQL & database design", 10),
        h("NoSQL: MongoDB patterns", 8),
        h("ORM / ODM usage", 5),
        h("Caching", 4),
      ],
    },
    {
      title: "Production Readiness",
      topics: [
        h("Testing across the stack", 10),
        h("System design fundamentals", 10),
        h("Docker & deployment", 8),
        h("Monitoring & debugging", 5),
        h("Capstone: full-stack product", 30),
      ],
    },
  ],

  "DevOps Engineer": [
    {
      title: "Foundations",
      topics: [
        h("Linux fundamentals & shell scripting", 14),
        h("Networking essentials", 10),
        h("Git & collaboration workflows", 4),
      ],
    },
    {
      title: "Containers",
      topics: [
        h("Docker fundamentals", 8),
        h("Images & registries", 5),
        h("Docker Compose", 5),
        h("Container networking & volumes", 6),
      ],
    },
    {
      title: "Orchestration",
      topics: [
        h("Kubernetes architecture", 10),
        h("Deployments, services, ingress", 10),
        h("Helm & configuration", 6),
        h("Operators & advanced patterns", 8),
      ],
    },
    {
      title: "Cloud & IaC",
      topics: [
        h("AWS / cloud core services", 12),
        h("Terraform / infrastructure as code", 10),
        h("CI/CD pipeline design", 8),
      ],
    },
    {
      title: "Operations",
      topics: [
        h("Observability: Prometheus & Grafana", 8),
        h("Incident response & SRE practices", 6),
        h("Security & secrets management", 6),
        h("Capstone: deploy a real system end-to-end", 25),
      ],
    },
  ],

  "Salesforce Developer": [
    {
      title: "Platform Foundations",
      topics: [
        h("Salesforce platform & data model", 10),
        h("Admin fundamentals: objects, fields, flows", 10),
        h("SOQL & SOSL", 6),
      ],
    },
    {
      title: "Apex",
      topics: [
        h("Apex language fundamentals", 12),
        h("Triggers & order of execution", 8),
        h("Async Apex: batch, queueable, scheduled", 8),
        h("Testing & governor limits", 8),
      ],
    },
    {
      title: "Lightning Web Components",
      topics: [
        h("LWC fundamentals", 10),
        h("Component communication & events", 6),
        h("Apex integration & wire service", 6),
        h("LWC testing", 4),
      ],
    },
    {
      title: "Integration & AI",
      topics: [
        h("REST/SOAP integrations & Named Credentials", 8),
        h("Platform events & CDC", 6),
        h("Agentforce & AI features", 8),
        h("Capstone: end-to-end Salesforce app", 20),
      ],
    },
  ],

  "Data Engineer": [
    {
      title: "Foundations",
      topics: [
        h("Python for data", 12),
        h("SQL mastery", 12),
        h("Data modeling & warehousing concepts", 8),
      ],
    },
    {
      title: "Pipelines",
      topics: [
        h("ETL/ELT patterns", 8),
        h("Airflow / orchestration", 8),
        h("Spark fundamentals", 10),
        h("Streaming: Kafka basics", 8),
      ],
    },
    {
      title: "Platform",
      topics: [
        h("Cloud data services", 10),
        h("Data lakes & lakehouse", 6),
        h("dbt & analytics engineering", 6),
        h("Data quality & testing", 5),
        h("Capstone: end-to-end data pipeline", 20),
      ],
    },
  ],

  "AI Engineer": [
    {
      title: "Foundations",
      topics: [
        h("Python & tooling", 10),
        h("ML fundamentals", 12),
        h("Deep learning basics", 10),
      ],
    },
    {
      title: "LLMs & Applications",
      topics: [
        h("LLM APIs & prompt engineering", 8),
        h("RAG: embeddings & vector stores", 10),
        h("Agents & tool use", 8),
        h("Fine-tuning & evaluation", 8),
      ],
    },
    {
      title: "Production AI",
      topics: [
        h("Serving & latency optimization", 6),
        h("Observability & guardrails", 6),
        h("Cost management", 4),
        h("Capstone: production AI application", 25),
      ],
    },
  ],
};

export const KNOWN_ROLES = Object.keys(ROLE_TEMPLATES);

/** Generic template for custom roles the catalog doesn't know. */
function genericTemplate(targetRole: string, targetSkills: string[]): TemplatePhase[] {
  const skillPhases: TemplatePhase[] = targetSkills.slice(0, 6).map((skill) => ({
    title: skill,
    topics: [
      h(`${skill}: fundamentals`, 8),
      h(`${skill}: hands-on practice`, 8),
      h(`${skill}: build something real`, 10),
    ],
  }));
  return [
    ...skillPhases,
    {
      title: "Prove It",
      topics: [
        h(`Capstone project for ${targetRole}`, 25),
        h("Write about what you learned", 3),
        h("Update resume & portfolio", 3),
      ],
    },
  ];
}

export function generateJourneyPhases(
  targetRole: string,
  targetSkills: string[]
): TemplatePhase[] {
  const template = ROLE_TEMPLATES[targetRole];
  if (template) return template;
  return genericTemplate(targetRole, targetSkills.length ? targetSkills : ["Core Skills"]);
}
