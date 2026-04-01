import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink, FileText, Calendar, Cpu, MessageSquare, Scale } from "lucide-react";
import { GithubIcon } from "@/components/ui/GithubIcon";
import { getEnrichedModels } from "@/lib/data/enricher";
import { loadBenchmarks } from "@/lib/data/benchmarks";
import { formatParameterCount, formatContextWindow, formatDate } from "@/lib/utils/formatters";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import { Badge } from "@/components/ui/Badge";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const models = getEnrichedModels();
  return models.map((m) => ({ slug: m.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const models = getEnrichedModels();
  const model = models.find((m) => m.id === slug);
  if (!model) return { title: "Model Not Found" };
  return {
    title: `${model.name} — AI Model Tracker`,
    description: model.description,
  };
}

export default async function ModelDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const models = getEnrichedModels();
  const allBenchmarks = loadBenchmarks();
  const model = models.find((m) => m.id === slug);

  if (!model) notFound();

  const companyColor = COMPANY_COLORS[model.company] || "#6366f1";
  const relatedModels = models
    .filter((m) => m.company === model.company && m.id !== model.id)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b border-border bg-surface/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-secondary hover:text-primary transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <div
              className="w-3 h-12 rounded-full shrink-0 mt-1"
              style={{ backgroundColor: companyColor }}
            />
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-primary">{model.name}</h1>
              <p className="text-secondary mt-1 capitalize">{model.company}</p>
            </div>
            <Badge license={model.license}>{model.license}</Badge>
          </div>
          <p className="text-secondary leading-relaxed">{model.description}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {model.parameterCount && (
            <div className="bg-surface border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-secondary text-sm mb-1">
                <Cpu size={14} />
                Parameters
              </div>
              <p className="text-lg font-mono font-semibold text-primary">
                {formatParameterCount(model.parameterCount)}
              </p>
            </div>
          )}
          {model.contextWindow && (
            <div className="bg-surface border border-border rounded-xl p-4">
              <div className="flex items-center gap-2 text-secondary text-sm mb-1">
                <MessageSquare size={14} />
                Context
              </div>
              <p className="text-lg font-mono font-semibold text-primary">
                {formatContextWindow(model.contextWindow)}
              </p>
            </div>
          )}
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-secondary text-sm mb-1">
              <Calendar size={14} />
              Released
            </div>
            <p className="text-lg font-mono font-semibold text-primary">
              {formatDate(model.releaseDate)}
            </p>
          </div>
          <div className="bg-surface border border-border rounded-xl p-4">
            <div className="flex items-center gap-2 text-secondary text-sm mb-1">
              <Scale size={14} />
              License
            </div>
            <p className="text-lg font-semibold text-primary capitalize">
              {model.license}
            </p>
          </div>
        </div>

        {/* Links */}
        <div className="flex flex-wrap gap-3">
          {model.sourceUrl && (
            <a
              href={model.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg text-secondary hover:text-primary hover:border-accent/30 transition-colors"
            >
              <ExternalLink size={14} />
              Website
            </a>
          )}
          {model.paperUrl && (
            <a
              href={model.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg text-secondary hover:text-primary hover:border-accent/30 transition-colors"
            >
              <FileText size={14} />
              Paper
            </a>
          )}
          {model.githubUrl && (
            <a
              href={model.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-surface border border-border rounded-lg text-secondary hover:text-primary hover:border-accent/30 transition-colors"
            >
              <GithubIcon size={14} />
              GitHub
            </a>
          )}
        </div>

        {/* Tags */}
        {model.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {model.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs rounded-full bg-accent/10 text-accent border border-accent/20"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Benchmarks */}
        {model.benchmarks.length > 0 && (
          <div className="bg-surface border border-border rounded-xl p-6">
            <h2 className="text-xl font-semibold text-primary mb-4">
              Benchmark Scores
            </h2>
            <div className="space-y-3">
              {model.benchmarks.map((b) => {
                const benchMeta = allBenchmarks.find(
                  (bm) => bm.id === b.benchmarkId
                );
                return (
                  <div key={b.benchmarkId} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-secondary">
                        {benchMeta?.name || b.benchmarkId}
                      </span>
                      <span className="font-mono text-accent">
                        {b.scoreFormatted}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-surface-hover rounded-full overflow-hidden">
                      <div
                        className="h-full bg-accent/70 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(b.score, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Modalities */}
        <div className="bg-surface border border-border rounded-xl p-6">
          <h2 className="text-xl font-semibold text-primary mb-3">
            Modalities
          </h2>
          <div className="flex flex-wrap gap-2">
            {model.modality.map((mod) => (
              <span
                key={mod}
                className="px-3 py-1.5 text-sm rounded-lg bg-surface-hover text-primary capitalize"
              >
                {mod}
              </span>
            ))}
          </div>
        </div>

        {/* Related Models */}
        {relatedModels.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-primary mb-4">
              More from {model.company}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {relatedModels.map((rm) => (
                <Link
                  key={rm.id}
                  href={`/models/${rm.id}`}
                  className="block bg-surface border border-border rounded-xl p-4 hover:border-accent/30 transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-8 rounded-full"
                      style={{ backgroundColor: companyColor }}
                    />
                    <div>
                      <h3 className="font-medium text-primary group-hover:text-accent transition-colors">
                        {rm.name}
                      </h3>
                      <p className="text-xs text-secondary">
                        {formatDate(rm.releaseDate)}
                        {rm.parameterCount &&
                          ` · ${formatParameterCount(rm.parameterCount)}`}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
