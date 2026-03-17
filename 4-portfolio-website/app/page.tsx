import { PROJECTS } from "@/lib/projects";
import { ProjectCard } from "@/components/ProjectCard";

const SKILLS = {
  "AI/ML": ["RAG & Retrieval", "Prompt Engineering", "LLM Integration", "Evaluation Frameworks", "Structured Outputs", "Embeddings", "ChromaDB"],
  "Backend": ["Python", "FastAPI", "Pydantic", "Async APIs", "REST Design"],
  "Frontend": ["React", "TypeScript", "Vite", "Tailwind CSS", "Next.js"],
  "Systems": ["n8n Workflows", "MCP Servers", "Webhook Automation", "CLI Scripts", "Vector Databases"],
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[#050914]">
      {/* Nav */}
      <nav className="border-b border-[#161B22] sticky top-0 bg-[#050914]/90 backdrop-blur-sm z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-sm font-mono text-indigo-400">AI Portfolio</span>
          <div className="flex gap-6 text-sm text-gray-500">
            {["projects", "skills", "contact"].map((s) => (
              <a key={s} href={`#${s}`} className="hover:text-gray-200 transition-colors capitalize">{s}</a>
            ))}
            <a href="/hub" className="text-indigo-400 hover:text-indigo-300 transition-colors font-medium">⚡ Hub</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section id="hero" className="max-w-5xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 text-xs mb-6">
          <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
          Applied AI Engineer
        </div>
        <h1 className="text-5xl font-bold text-white mb-4 leading-tight">
          Building AI systems<br />
          <span className="text-indigo-400">that actually work</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
          Technical program leader turned AI engineer. I build RAG systems, evaluation frameworks,
          and workflow automation that convert complexity into shipped software.
        </p>
        <div className="flex items-center justify-center gap-4">
          <a href="#projects" className="px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors">
            View Projects
          </a>
          <a href="https://github.com/Zo-hund" target="_blank" rel="noopener noreferrer"
            className="px-6 py-3 rounded-lg border border-gray-700 hover:border-gray-500 text-gray-300 hover:text-white transition-colors">
            GitHub
          </a>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-white mb-2">Projects</h2>
        <p className="text-gray-500 text-sm mb-10">Three production-ready AI tools. Click any card to see the case study.</p>
        <div className="space-y-6">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-white mb-2">Skills</h2>
        <p className="text-gray-500 text-sm mb-10">Built through projects, not just courses.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.entries(SKILLS).map(([category, skills]) => (
            <div key={category} className="bg-[#0D1117] rounded-xl border border-[#161B22] p-5">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">{category}</h3>
              <ul className="space-y-2">
                {skills.map((skill) => (
                  <li key={skill} className="flex items-center gap-2 text-sm text-gray-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0"></span>
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="max-w-5xl mx-auto px-6 py-16 border-t border-[#161B22]">
        <h2 className="text-2xl font-bold text-white mb-2">Contact</h2>
        <p className="text-gray-500 text-sm mb-8">Open to Applied AI, AI Product, and Technical PM roles.</p>
        <div className="flex flex-wrap gap-4">
          {[
            { label: "GitHub", href: "https://github.com/Zo-hund", icon: "⌨️" },
            { label: "LinkedIn", href: "https://linkedin.com/in/zohund", icon: "💼" },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0D1117] border border-[#161B22] hover:border-indigo-500/40 text-gray-300 hover:text-white transition-colors"
            >
              <span>{link.icon}</span>
              {link.label}
            </a>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#161B22] px-6 py-6 text-center text-xs text-gray-700">
        Built with Next.js · React · Tailwind · Anthropic Claude
      </footer>
    </main>
  );
}
