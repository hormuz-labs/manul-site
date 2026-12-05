# Agent skills

Skills the outreach app gives its agent (`omp`). The app adds this folder to omp's `skills.customDirectories` in the config overlay it writes for each run (see `src/main/agent.ts`). Every teammate's agent gets the same skills, whatever is installed on their machine.

| Skill | What it's for | Source |
|---|---|---|
| `linkedin` | How to use the `linkedin_*` tools: which one for what, search tips, LinkedIn's own limits, what each result means | Ours |
| `outreach-playbook` | This team's rules: facts only from the knowledge base, the sender's voice, LinkedIn lengths and cadence, reply handling, booking across time zones, self-check | Ours |
| `cold-email` | How to write outreach: LinkedIn sequence and copy, follow-ups, reply classification, early objections | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) @ `5b2b400`, MIT |
| `prospecting` | Who to contact: ICP, buying signals, qualification and scoring, compliance (no scraping) | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) @ `5b2b400`, MIT |
| `voice-extractor` | Builds a teammate's voice guide from their own messages, so drafts sound like them | [BrianRWagner/ai-marketing-claude-code-skills](https://github.com/BrianRWagner/ai-marketing-claude-code-skills) @ `4925f84`, MIT |
| `linkedin-profile-optimizer` | One-off rewrite of a teammate's LinkedIn profile, which every prospect looks at | [BrianRWagner/ai-marketing-claude-code-skills](https://github.com/BrianRWagner/ai-marketing-claude-code-skills) @ `4925f84`, MIT |

`outreach-playbook/references/ai-tells.md` comes from the `copywriting` skill in coreyhaines31/marketingskills (MIT). The third-party skills are unchanged except that their `evals/` folders were left out.

## What we left out, and why

- **louisblythe/Sales-Skills**: most of its skills are about *building* sales bots ("tone matching for sales bots", "appointment booking for sales bots"). They would make the agent talk about bot design rather than write replies. The rest overlap `cold-email` and open with coaching questions for the user.
- **cold-outreach-sequence** (BrianRWagner): overlaps `cold-email`, and recommends volume templates for prospects with no research signal, which goes against how this team works.
- **copywriting, sales-enablement, social, marketing-psychology** (coreyhaines31): written for web pages, SaaS sales decks, posting content and general persuasion. Each one would add another description for the agent to choose between, for little gain in one-to-one outreach.

Keep this set small. Every skill's description goes into the agent's context, and the more there are, the less reliably it picks the right one.

## Licenses

MIT License, Copyright (c) 2025 Corey Haines (cold-email, prospecting, ai-tells.md).
MIT License, Copyright (c) 2026 Brian Wagner (voice-extractor, linkedin-profile-optimizer).

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
