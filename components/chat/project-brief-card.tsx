"use client";

import { type ReactNode, useCallback } from "react";
import { toast } from "sonner";
import { useCopyToClipboard } from "usehooks-ts";
import { Button } from "@/components/ui/button";
import {
  type ProjectBrief,
  projectBriefToJson,
  projectBriefToMarkdown,
} from "@/lib/ai/project-brief";
import { CopyIcon, DownloadIcon } from "./icons";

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
  children: ReactNode;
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

function RiskList({ risks }: { risks: ProjectBrief["risks"] }) {
  return (
    <ol className="space-y-3 text-sm">
      {risks.map(({ mitigation, risk, validation }) => (
        <li className="space-y-1" key={risk}>
          <p className="font-medium text-foreground">{risk}</p>
          <p className="text-muted-foreground">验证：{validation}</p>
          <p className="text-muted-foreground">应对：{mitigation}</p>
        </li>
      ))}
    </ol>
  );
}

type ProjectBriefCardProps = {
  brief: ProjectBrief;
  onRequestRevision?: (kind: "revise" | "shrink") => void;
};

export function ProjectBriefCard({
  brief,
  onRequestRevision,
}: ProjectBriefCardProps) {
  const [, copyToClipboard] = useCopyToClipboard();
  const markdown = projectBriefToMarkdown(brief);
  const json = projectBriefToJson(brief);

  const handleCopy = useCallback(async () => {
    const copied = await copyToClipboard(markdown);
    if (copied) {
      toast.success("已复制 Markdown Brief");
      return;
    }
    toast.error("复制失败，请重试");
  }, [copyToClipboard, markdown]);

  const handleCopyJson = useCallback(async () => {
    const copied = await copyToClipboard(json);
    if (copied) {
      toast.success("已复制 JSON Brief");
      return;
    }
    toast.error("复制失败，请重试");
  }, [copyToClipboard, json]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeTitle = brief.title.replace(/[^\p{L}\p{N}_-]+/gu, "-");
    link.download = `${safeTitle || "project-brief"}.md`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [brief.title, markdown]);

  const handleDownloadJson = useCallback(() => {
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeTitle = brief.title.replace(/[^\p{L}\p{N}_-]+/gu, "-");
    link.download = `${safeTitle || "project-brief"}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [brief.title, json]);

  const handleShrink = useCallback(() => {
    onRequestRevision?.("shrink");
  }, [onRequestRevision]);

  const handleRevise = useCallback(() => {
    onRequestRevision?.("revise");
  }, [onRequestRevision]);

  return (
    <article
      className="space-y-4 rounded-xl border border-border/70 bg-muted/20 p-4 shadow-sm"
      data-schema-version={brief.schemaVersion}
      data-testid="project-brief-card"
    >
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary px-2.5 py-1 font-medium text-primary-foreground text-xs">
            Structured Project Brief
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
          <RiskList risks={brief.risks} />
        </BriefSection>
        <BriefSection title="Assumptions">
          <BriefList items={brief.assumptions} />
        </BriefSection>
        <BriefSection title="Open Questions">
          {brief.openQuestions.length > 0 ? (
            <BriefList items={brief.openQuestions} />
          ) : (
            <p className="text-muted-foreground text-sm">暂无未决问题</p>
          )}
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

      <footer className="flex flex-wrap items-center gap-2 border-border/60 border-t pt-3">
        <Button
          data-testid="project-brief-copy"
          onClick={handleCopy}
          size="xs"
          type="button"
          variant="outline"
        >
          <CopyIcon />
          复制 Markdown
        </Button>
        <Button
          data-testid="project-brief-download"
          onClick={handleDownload}
          size="xs"
          type="button"
          variant="outline"
        >
          <DownloadIcon />
          导出 .md
        </Button>
        <Button
          data-testid="project-brief-copy-json"
          onClick={handleCopyJson}
          size="xs"
          type="button"
          variant="outline"
        >
          <CopyIcon />
          复制 JSON
        </Button>
        <Button
          data-testid="project-brief-download-json"
          onClick={handleDownloadJson}
          size="xs"
          type="button"
          variant="outline"
        >
          <DownloadIcon />
          导出 .json
        </Button>
        {onRequestRevision ? (
          <>
            <Button
              data-testid="project-brief-shrink"
              onClick={handleShrink}
              size="xs"
              type="button"
              variant="secondary"
            >
              压缩范围
            </Button>
            <Button
              data-testid="project-brief-revise"
              onClick={handleRevise}
              size="xs"
              type="button"
              variant="secondary"
            >
              生成下一版
            </Button>
          </>
        ) : null}
      </footer>
    </article>
  );
}
