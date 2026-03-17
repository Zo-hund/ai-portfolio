"use client";
import { useState } from "react";
import { Project } from "@/lib/projects";

const TAG_COLORS: Record<string, string> = {
  blue: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  green: "bg-green-500/20 text-green-400 border-green-500/30",
  purple: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  cyan: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  ai: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  orange: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

interface Props {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-[#0D1117] rounded-2xl border border-[#161B22] overflow-hidden hover:border-indigo-500/40 transition-colors">
      {/* Header */}
      <div className="p-6">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{project.emoji}</span>
            <div>
              <h3 className="text-lg font-semibold text-white">{project.title}</h3>
              <span className="text-xs text-gray-600 font-mono">Project {String(index + 1).padStart(2, "0")}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors"
            >
              Live Demo
            </a>
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-medium transition-colors border border-gray-700"
            >
              GitHub
            </a>
          </div>
        </div>

        <p className="text-gray-400 text-sm leading-relaxed mb-4">{project.description}</p>

        <div className="flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <span
              key={tech}
              className={`px-2 py-0.5 rounded text-xs border ${TAG_COLORS[project.techColors[tech] || "blue"]}`}
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Case Study Toggle */}
      <div className="border-t border-[#161B22]">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-6 py-3 text-left text-xs text-gray-500 hover:text-gray-300 transition-colors flex items-center justify-between"
        >
          <span>Case Study</span>
          <span className={`transition-transform ${expanded ? "rotate-180" : ""}`}>▾</span>
        </button>

        {expanded && (
          <div className="px-6 pb-6 space-y-4 text-sm">
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Problem</h4>
              <p className="text-gray-300 leading-relaxed">{project.caseStudy.problem}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Approach</h4>
              <p className="text-gray-300 leading-relaxed">{project.caseStudy.approach}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Technical Highlights</h4>
              <ul className="space-y-1">
                {project.caseStudy.technicalHighlights.map((h, i) => (
                  <li key={i} className="flex gap-2 text-gray-300">
                    <span className="text-indigo-400 mt-0.5 flex-shrink-0">→</span>
                    {h}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Outcomes</h4>
              <ul className="space-y-1">
                {project.caseStudy.metrics.map((m, i) => (
                  <li key={i} className="flex gap-2 text-gray-300">
                    <span className="text-green-400 mt-0.5 flex-shrink-0">✓</span>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
