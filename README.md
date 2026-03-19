# 🚀 AI Portfolio Suite — Applied AI Engineering

I build applied AI systems focused on real-world usability, reliability, and workflow automation.

This portfolio showcases projects across:
- **LLM applications** - Production-ready systems with OpenAI, Anthropic APIs
- - **Retrieval-Augmented Generation (RAG)** - Document intelligence and semantic search
  - - **AI workflow systems** - Automated intelligence that solves real problems
    - - **Evaluation & optimization** - Measuring AI quality, not just output
     
      - ---

      ## ⚙️ Recruiter Quick Look

      This portfolio highlights applied AI systems focused on:
      - Retrieval-Augmented Generation (RAG)
      - - LLM-powered workflow automation
        - - AI evaluation and optimization
          - - Product-minded system design
           
            - ### Featured Work
            - - **[AI Knowledge Assistant](./1-knowledge-assistant)** - RAG document Q&A with source citations
              - - **[Meeting Intelligence Agent](./2-meeting-intelligence)** - Meeting notes → structured action items
                - - **[AI Evaluation Dashboard](./3-prompt-eval-dashboard)** - Compare prompts, models, quality, cost
                  - - **[Portfolio Website](./4-portfolio-website)** - Full project showcase
                    - - **[Workflows & Automation](./5-workflows)** - Production automation scripts
                     
                      - 📖 **[Full Project Case Studies →](./CASE_STUDIES.md)**
                     
                      - ---

                      ## 🧠 What I Focus On

                      Across these projects, the common thread is simple:

                      **Build AI systems that work in the real world.**

                      That means:
                      - ✅ **Grounded outputs** - Answers backed by sources, not hallucinations
                      - - ✅ **Useful workflows** - Automation that actually saves time
                        - - ✅ **Measurable performance** - Eval frameworks, not just demos
                          - - ✅ **Clear user value** - Systems people can trust under pressure
                           
                            - ---

                            ## 🎯 Projects Overview

                            | # | Project | Description | Stack | Status |
                            |---|---------|-------------|-------|--------|
                            | 1 | [Knowledge Assistant](./1-knowledge-assistant) | RAG document Q&A with source citations | FastAPI · ChromaDB · React | Production |
                            | 2 | [Meeting Intelligence](./2-meeting-intelligence) | Meeting notes → structured action items | FastAPI · Anthropic · React | Production |
                            | 3 | [Eval Dashboard](./3-prompt-eval-dashboard) | Compare prompts/models on cost, quality, latency | FastAPI · Recharts · React | Production |
                            | 4 | [Portfolio Website](./4-portfolio-website) | Full project showcase site | Next.js 15 | Production |
                            | 5 | [Workflows](./5-workflows) | nRn automation + CLI scripts | nRn · Python | Production |

                            ---

                            ## 🚀 Quick Start

                            ```bash
                            # Clone and set up API key
                            git clone https://github.com/Zo-hund/ai-portfolio.git
                            cd ai-portfolio

                            # Each backend needs a .env with ANTHROPIC_API_KEY
                            echo "ANTHROPIC_API_KEY=your_key_here" > 1-knowledge-assistant/backend/.env
                            echo "ANTHROPIC_API_KEY=your_key_here" > 2-meeting-intelligence/backend/.env
                            echo "ANTHROPIC_API_KEY=your_key_here" > 3-prompt-eval-dashboard/backend/.env
                            ```

                            ### Start Backends (separate terminals)
                            ```bash
                            cd 1-knowledge-assistant/backend && python -m venv .venv && source ./venv/Scripts/activate && pip install -r requirements.txt && python main.py

                            cd 2-meeting-intelligence/backend && python -m venv .venv && source ./venv/Scripts/activate && pip install -r requirements.txt && python main.py

                            cd 3-prompt-eval-dashboard/backend && python -m venv .venv && source ./venv/Scripts/activate && pip install -r requirements.txt && python main.py
                            ```

                            ### Start Frontends (separate terminals)
                            ```bash
                            cd 1-knowledge-assistant/frontend && npm install && npm run dev
                            cd 2-meeting-intelligence/frontend && npm install && npm run dev
                            cd 3-prompt-eval-dashboard/frontend && npm install && npm run dev
                            ```

                            ---

                            ## 📊 Agent System

                            The `agent/` directory contains an orchestrator that runs live demos against all three services and writes a markdown report.

                            ```bash
                            # Run full demo (launches services, runs demos, saves report)
                            python agent/run.py

                            # Options
                            python agent/run.py --no-launch   # Services already running
                            python agent/run.py --no-wait     # Skip health check
                            python agent/run.py --no-push     # Skip git push of report
                            ```

                            ---

                            ## 📚 Key Learnings

                            - **Retrieval quality > model size** — The best RAG system has solid chunking, embeddings, and reranking
                            - - **Structured prompts improve consistency** — Template-based outputs beat freestyle generation
                              - - **Evaluation is critical** — You can't improve what you don't measure
                                - - **Workflow automation beats one-off scripts** — Systems thinking scales; hacks don't
                                  - - **Production matters** — A system in production teaches you 10x more than a notebook
                                   
                                    - ---

                                    ## 🔗 Connect

                                    - **Portfolio:** [zohund.dev](https://zohund.dev)
                                    - - **LinkedIn:** [linkedin.com/in/zohund](https://linkedin.com/in/zohund)
                                      - - **GitHub:** [github.com/Zo-hund](https://github.com/Zo-hund)
                                       
                                        - ---

                                        ## 🙌 Built By

                                        **Zohund** — Applied AI Engineer · Louisville, KY

                                        Focused on building AI systems that don't just generate outputs—they deliver measurable, real-world value.

                                        ---

                                        *Last updated: March 2026*
