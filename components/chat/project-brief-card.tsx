import type { ProjectBrief } from "@/lib/ai/project-brief";

function BriefList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 text-muted-foreground text-sm">
      {items.map((item) => (
        <li className="flex gap-2" key={item}>
          <span
            aria-hidden="true"
            className="mt-2 size-1 shrink-0 rounded-full bg-primary"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function BriefSection({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className="rounded-lg border border-border/60 bg-background/60 p-4">
      <h4 className="mb-2 font-semibold text-foreground text-xs uppercase tracking-[0.14em]">
        {title}
      </h4>
      {children}
    </section>
  );
}

export function ProjectBriefCard({ brief }: { brief: ProjectBrief }) {
  return (
    <article className="space-y-4 rounded-xl border border-border/70 bg-muted/20 p-4 shadow-sm">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary px-2.5 py-1 font-medium text-primary-foreground text-xs">
            Project Brief v{brief.version}
          </span>
          {brief.targetUsers.map((user) => (
            <span
              className="rounded-full border border-border bg-background px-2.5 py-1 text-muted-foreground text-xs"
              key={user}
            >
              {user}
            </span>
          ))}
        </div>
        <h3 className="font-semibold text-xl tracking-tight">{brief.title}</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          {brief.oneLiner}
        </p>
      </header>

      <div className="grid gap-3 md:grid-cols-2">
        <BriefSection title="Problem">
          <p className="text-muted-foreground text-sm leading-relaxed">
            {brief.problem}
          </p>
        </BriefSection>
        <BriefSection title="Core Experience">
          <p className="text-muted-foreground text-sm leading-relaxed">
            {brief.coreExperience}
          </p>
        </BriefSection>
        <BriefSection title={`MVP · ${brief.summary.mvpItemCount}`}>
          <BriefList items={brief.mvpScope} />
        </BriefSection>
        <BriefSection title="Non-goals">
          <BriefList items={brief.nonGoals} />
        </BriefSection>
        <BriefSection
          title={`Acceptance · ${brief.summary.acceptanceCriteriaCount}`}
        >
          <BriefList items={brief.acceptanceCriteria} />
        </BriefSection>
        <BriefSection title="Risks">
          <BriefList items={brief.risks} />
        </BriefSection>
      </div>

      <BriefSection title={`Demo · ${brief.summary.demoStepCount} steps`}>
        <ol className="space-y-3">
          {brief.demoScript.map((step) => (
            <li className="flex gap-3" key={step.order}>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary text-xs">
                {step.order}
              </span>
              <div className="space-y-0.5 text-sm">
                <p className="font-medium text-foreground">{step.action}</p>
                <p className="text-muted-foreground">
                  → {step.expectedOutcome}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </BriefSection>
    </article>
  );
}
