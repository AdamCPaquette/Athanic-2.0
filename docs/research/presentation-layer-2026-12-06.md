# Presentation-layer research: who makes DTC email, what they use, and what the app must do

Research date: 2026-12-06. Web research only.

## How to read this

Every finding carries one of these labels:

- **sourced**: I opened the page and read it there.
- **sourced (snippet)**: the claim appeared in a search-result summary of the page; I did not open the page, or it failed to load. Treat as weaker.
- **several sources agree**: two or more independent pages say the same thing.
- **my inference**: my reading of the evidence, not something a source states.

Three limits apply to the whole document:

1. **Reddit could not be read.** The domain blocks this crawler, so there are no r/Klaviyo, r/Emailmarketing or r/ecommerce threads here. X and LinkedIn posts were also not reachable. Practitioner voice comes from the Klaviyo Community forum, the Shopify Community forum, agency blogs and job postings instead.
2. **G2 pages returned 403** and Capterra detail was thin. Review evidence for the newer AI email designers is close to nonexistent anyway (see section 2).
3. **Most pages in this market are written by vendors or agencies selling something.** I flag bias where it matters. Numbers from vendors are claims, not measurements.

---

## 1. Who makes marketing emails at DTC brands on Klaviyo

### Findings that matter most

1. **The dominant production pipeline is Figma design, then image slices, then assembly in Klaviyo.** Agencies and brands design in Figma, review there with clients, then a separate person slices and builds in Klaviyo. A whole category of 14 Figma-to-Klaviyo tools exists to remove the rebuild step. *Several sources agree*: Klaviyo Community thread, 2024-03 with a 2026-04 reply (https://community.klaviyo.com/marketing-30/figma-and-klaviyo-yay-or-nay-11026); Magnet Monster customer story, undated (https://www.figma.com/customers/figma-fast-tracked-projects-magnet-monster/); Carvr roundup, 2026-10-07 (https://carvr.ai/blog/best-figma-to-klaviyo-tools).
2. **Email is a team sport with a handoff at every seam, and approvals are the stated bottleneck.** One agency runs each email through 12 phases with three internal QA reviews and three client approval checkpoints. *Sourced*: Brafton case study, undated, footer 2026 (https://www.brafton.com/case-studies/scaling-email-across-four-dtc-brands-for-33-threads/). Litmus data, as compiled by Knak (2026-01-23), says 35% of teams name feedback and approvals as their main bottleneck and 53% find review too burdensome; the year of the Litmus data is not stated and I did not verify it against Litmus (https://knak.com/blog/email-creation-ai-statistics-trends/).
3. **Volume is a few campaigns a week per brand, and a designer handles several per day across brands.** Guidance clusters at 2 to 5 campaigns per week per brand. *Several sources agree, mostly snippets*: Darkroom (2026-12-04) puts 3 to 4 campaigns a week in its starter tier (https://www.darkroomagency.com/observatory/retention-marketing-cost-email-sms-2026); Netalico packages are 4, 8 or 16 emails a month (https://www.fingerlakes1.com/2026/09/24/what-a-klaviyo-agency-costs-in-2026/). I found **no benchmark report that publishes per-brand send frequency**; Klaviyo's and Omnisend's 2026 reports publish revenue and rate data, not campaign counts.
4. **Below roughly $5M revenue the maker is the founder or an agency; an in-house owner appears from $5M to $20M; a full in-house lead above $20M.** *Sourced, vendor-authored*: Retention Harbor, 2026-08-20 (https://www.retentionharbor.com/blog-posts/in-house-vs-agency-email-marketing-dtc). The in-house hire is usually one person covering every role with freelance design support. *Sourced*: Darkroom, same URL as above.
5. **Production time has collapsed industry-wide, which raises expectations.** Litmus State of Email 2026 (500 marketers; US, UK, Australia, New Zealand): 78% now produce and deploy an email in three days or less, against 62% needing two weeks or more in 2024. *Sourced* (https://www.litmus.com/landing-page/state-of-email-2026). This survey is not DTC-specific.

### Personas

**A. Solo founder or operator (roughly under $2M revenue)**

- Responsible for everything; email competes with packing orders. *My inference*, supported by a Judge.me case study quoted in search results (snippet: founder found it "hard to find the time and mental bandwidth" for Klaviyo) (https://judge.me/success-stories/good-wash-day-email-marketing).
- Time and frustration: a store owner of two years said holiday emails took "hours every month"; a replier said "the only thing that helped me is hiring someone". *Sourced*: Shopify Community, 2025-09-12 (https://community.shopify.com/t/email-marketing-is-killing-me/565095). Thin evidence: one thread, and the poster was promoting a tool.
- Tools: Klaviyo templates and its section-level Email AI, Canva (the Canva-to-Klaviyo HTML template push launched 2026-04-22 and is open to free Canva users), Shopify Email with Sidekick. *Sourced (snippet)*: https://www.klaviyo.com/blog/canva-klaviyo-email-design-integration.
- Volume: **no evidence found.** I could not find a survey of how many emails solo founders send or how long each takes.

**B. In-house retention or lifecycle marketer (roughly $5M to $20M and up)**

- Owns the calendar, flows, segments, testing and reporting. Does not usually design. A Nécessaire Retention Manager posting ($90k to $100k, 3 to 4 years' experience) asks the person to manage "a robust campaign calendar" while "coordinating with Creative and Copy teams to ensure assets are delivered on time and on brand". *Sourced*: posting closed, "6+ months ago" (https://jobs.maveron.com/companies/necessaire/jobs/73879015-retention-manager).
- Cost context: average salary about $87,000, loaded cost $110,000 to $140,000. *Sourced*: Retention Harbor, URL above.
- Frustrations: waiting on creative and approvals (finding 2); Klaviyo's editor (one Shopify app-store reviewer called it "outdated, clunky, and honestly exhausting", *snippet*, https://apps.shopify.com/klaviyo-email-marketing/reviews); dark-mode and rendering QA.
- Tools: Klaviyo, Shopify, Asana or Notion, increasingly Claude or ChatGPT connected to Klaviyo. Klaviyo's own blog ran two practitioner posts on this in August 2026 (https://www.klaviyo.com/blog/scale-email-production-claude-klaviyo, https://www.klaviyo.com/blog/email-marketing-brief-ai). *Sourced.*

**C. Email designer (in-house, freelance or offshore agency staff)**

- Designs in Figma from a brief, often builds and QAs too. Offshore job postings ask for 6 to 10 email designs per day, or "up to 8". *Sourced (snippet)*: OnlineJobs.ph listings; one listing returned HTTP 410 when opened, so the figures are unverified (https://www.onlinejobs.ph/jobseekers/job/Email-Marketing-Designer-Klaviyo-Figma-1617537).
- A part-time Klaviyo technician posting spells out the build step: slice approved Figma designs with "one slice per link, max 750px height per image", compress, build from a blank template, then "Run a full self-QA checklist on every build before handoff" and "Send a test email to yourself and the founder". The deadline is three days before send. *Sourced*: updated 2026-07-29 (https://www.onlinejobs.ph/jobseekers/job/klaviyo-email-technician-part-time-campaign-flow-builder-for-dtc-e-commerce-agency-1697123).
- Time per email: vendor claims range from 10 to 15 minutes for the manual rebuild alone (Figaviyo, *snippet*) to "2-3 hours rebuilding in Klaviyo's editor" (Email Love, *snippet*) to "about an hour" per email end to end (consultant on Klaviyo's blog, *sourced*, 2026-08-26, URL above). No independent measurement found.
- Frustration: dark mode. A Klaviyo Champion wrote on 2026-06-22 that she has spent "more time than I'd like" troubleshooting it, and lists logo visibility, text contrast, buttons, images on dark backgrounds, mobile and alt text as her pre-send checks (https://community.klaviyo.com/strategic-advice-27/how-i-design-emails-that-survive-dark-mode-and-what-i-actually-test-before-sending-19467). *Sourced.*

**D. Agency retention pod (strategist, copywriter, designer, Klaviyo technician, QA, account lead)**

- Brafton's four-brand account: 700+ emails in 10 months, about 74 a month, a baseline of 8 to 10 weekly campaigns, and **51 reusable templates in five categories** (General, Color Story, Sock Feature, Sales, Testimonials). Figma replaced Photoshop; AI imagery fills gaps when the client lacks photography. *Sourced*, URL above.
- An agency founder on Klaviyo's blog (2026-08-04) describes a 30-brief monthly calendar and states plainly: "Claude doesn't design the visual template. A designer still owns that." His gains came from encoded client knowledge, "voice rules, segment logic, naming conventions", not model quality. *Sourced* (https://www.klaviyo.com/blog/email-marketing-brief-ai).
- Frustrations named by a brand-side source: "the senior person who sold you is not the person doing the work". *Sourced*: Retention Harbor, URL above.
- Multi-brand handling is a first-class need: Klaviyo's Figma plug-in lets users "Authenticate once, switch accounts in the plug-in sidebar". *Sourced*: 2026-08-06 (https://www.klaviyo.com/blog/klaviyo-figma-integrations-design-to-inbox).

**E. Approver: brand or creative lead, founder, or agency client**

- Reviews for brand and offer accuracy; usually does not hold a seat in the production tool. Today they comment in Figma or receive a test email. *Several sources agree*: Klaviyo Community thread and the technician posting, both above.
- **I found no direct evidence of what approvers themselves want.** Everything here is seen through the maker's eyes.

### What the evidence does not show

No source gave a breakdown of where a retention marketer's hours go. No source measured hours per email independently. The split of Klaviyo brands between founder-run, in-house and agency-run is not published anywhere I could find.

---

## 2. Competing and adjacent tools

### Findings that matter most

1. **Klaviyo now ships its own brief-to-email agent, Composer, and independent reviewers call its creative output generic.** Public beta 2026-06-30 (https://www.klaviyo.com/blog/klaviyo-composer-customer-agent-launch). Four hands-on reviews agree: strong at audits and data, weak at brand-specific copy and layout. *Several sources agree* (details below).
2. **Composer cannot learn from image-based emails, which is how most designed DTC email is built.** "Emails built as image slices in Figma or Canva are unreadable to Klaviyo." *Sourced*: Joy Joya, updated 2026-07-06 (https://joyjoya.com/blogs/podcast/klaviyo-ai-composer-honest-review-from-real-email-marketer). Klaviyo's own help page says website styling "does not guarantee an exact match, particularly for image-heavy designs or text embedded in images" (updated 2026-11-06, https://help.klaviyo.com/hc/en-us/articles/58304884564507). This is the gap Athanic's "studies real past emails" claim addresses. *My inference.*
3. **A crowded tier of small AI email designers already offers the same product shape as Athanic**: brand from URL, one-line brief, chat plus click-to-edit, version history, push to Klaviyo. R10N, Letro, Migma, Ripple, Backstroke, SendKite, Marv, Ypsómetro, DesignLumo, Olivia. *Sourced*, each below. **None has meaningful independent reviews.** The largest review count I found is Ripple's 20 on the Shopify App Store.
4. **Every one of them generates in seconds to a few minutes.** Athanic's 10 to 20 minutes is the slowest in the field by a wide margin. The closest is Email Love AI Studio at 5 to 10 minutes. *Sourced* times below; the comparison is *my inference*.
5. **Output format is the unresolved fault line.** Tools either push image slices (R10N, Carvr and the slicers), which arrive as native drag-and-drop templates but lose live text, or push HTML (Email Love, Letro, Canva), which Klaviyo cannot convert into drag-and-drop blocks. Practitioners still advise building natively "so you keep live text and dynamic blocks". *Several sources agree* (section 3, handoff).

### Klaviyo's own features

| Feature | What it does | Source and label |
|---|---|---|
| Composer | Chat agent. Brief in plain language; it builds audience, copy, layout and timing, then stages a draft. User asks for changes in chat, then "Create draft", which "does not send or schedule". Editing continues in the normal drag-and-drop editor. | *Sourced*: https://help.klaviyo.com/hc/en-us/articles/40992879084059 |
| Composer pricing | Free plan with $10 of capacity (1,000 credits) per cycle; plans at $20, $100 and $1,000; overage in $10 increments; "Create a campaign $0.10-$10.00 each". No exact cost is shown before an action runs. | *Sourced*: updated 2026-10-25 (https://help.klaviyo.com/hc/en-us/articles/55587298026395). Third-party posts quote older figures; an earlier model was 10,000 credits for 90 days. |
| Brand kit from URL | Composer reads a public page and lists colours, fonts, button styling and logo for the user to check; saving to the shared brand kit is a separate explicit step. | *Sourced*: URL in finding 2 |
| Skills and scheduled tasks | Saved brand rules and QA checks; recurring reports. Announced at K:BOS, September 2026. | *Sourced*: Everboost, updated 2026-11-04 (https://everboost.co.uk/insights/what-is-klaviyo-composer/); Flowium, 2026-10-15 (https://flowium.com/blog/klaviyo-new-features-2026/) |
| Email AI (in editor) | Section-level: click the sparkle icon, describe a section, pick from several drafts "within seconds". Pulls fonts and colours from the template. Included in every paid plan. | *Sourced*: https://www.klaviyo.com/blog/email-ai |
| Remix | Prompt-based image editing inside the editor, with multiple variations. | *Sourced (snippet)*: https://www.klaviyo.com/blog/remix-ai-image-editor-for-marketing |
| Figma plug-in | Free. Pushes sections into Klaviyo "as image blocks"; batch export; multiple accounts. | *Sourced*: 2026-08-06, URL above |
| Canva integration | Pushes a Canva Email design into the template library as HTML. One page per publish. | *Sourced (snippet)*: 2026-04-22, URL above |
| MCP server | "More than 260 tools" covering campaigns, templates, segments and more, callable from Claude or ChatGPT. | *Sourced*: Flowium, URL above |

**Reception of Composer** (*several sources agree*; all reviewers have a commercial angle):

- "Composer can be accurate and still be generic"; the design "didn't quite hang together"; fixing a draft can take longer than writing it. Joy Joya, URL above.
- An agency demo flagged off-brand messaging, weak hierarchy, mobile issues and slow editing through the chat box. Kleanify, 2026-07-29; the author notes the tester sells a competing tool (https://kleanifyinsights.substack.com/p/klaviyo-composer-an-honest-hands).
- "Composer raises the floor rather than the ceiling." Generated output "can carry more markup", raising rendering risk. Everboost, URL above.
- Praised: send-time advice grounded in the account's own history, flow-collision audits across 100+ flows, the visible checklist of what it is reading, and the approval gate. Kleanify and Sticky Digital, 2026-07-15 (https://stickydigital.io/blogs/direct-to-consumer-retention-topics/what-klaviyo-composer-actually-does-a-real-look-at-the-new-ai-feature).

### AI email design generators for ecommerce (found by search, not from memory)

All details are **vendor-stated** unless marked. Treat capability claims as unverified.

| Product | Flow | Brand setup | Editing | Output and Klaviyo sync | Speed | Price | Source |
|---|---|---|---|---|---|---|---|
| **R10N** | One-line brief, review, connect ESP, Schedule or save as template | Paste website; reads colours, font files, logo, products, headline casing, voice | Chat redesigns one section and leaves the rest; click in to retype, drag, restyle; version history with restore | Drawn at 2x, "cut into linked images"; arrives in Klaviyo as a drag-and-drop template; Figma export; MCP server | "about 3 minutes" | $99 to $999 a month by credits; unlimited brands and seats; credits roll over | *Sourced*: https://r10n.app/ |
| **Letro** | One-line brief; "AI campaign strategist" plans sections; design pass builds | Add website (logo, colours, fonts); upload catalog and offers; "uses only the offers you give it" | Click a block to edit, or select a block and ask chat to change only that block | "Send to Klaviyo" creates a draft campaign, or export HTML; "Later edits do not sync" | Not stated | Not found (pricing page 404) | *Sourced*: undated (https://letro.ai/blog/klaviyo-email-design-ai) |
| **Migma** | Type or speak a goal; generates copy, layout, imagery, dark and light modes, variants | "Reads your website, campaigns, and brand book" | Visual editor; Pro adds real-time team editing, comments and roles | Sends natively or one-click export to Klaviyo and others | "in seconds" | $13.30, $69.30, $349.30 a month on annual billing; 30, 125, 600 AI credits; 1, 2, 5 seats; 1, 3, 5 brands then $10 each; extra credits $1 | *Sourced*: https://migma.ai/pricing; https://migma.ai/blog/15-best-ai-email-marketing-tools-to-try-in-2026 |
| **Ripple** | Describe what you are running; it plans a calendar and builds campaigns from products, images, reviews | Not described | Editor and templates | "Publish finished emails straight to Klaviyo in one click"; checks sends for "broken links, wrong prices, and off-brand copy" | Not stated | Conflicting: the listing shows a free Standard plan today; search snapshots of the same listing show $199 a month with unlimited users and emails | *Sourced*: https://apps.shopify.com/ripple (4.0 from 20 reviews; launched 2024-10-07) |
| **Backstroke** | Brand configuration, templates converted to "agent-compatible" versions, audience clusters | "Agents learn what makes you, you" | Not described | Segments synced with ESP | "less than five minutes" | Not published; proof-of-concept trials | *Sourced*: https://www.backstroke.com/ |
| **Email Love AI Studio** | Upload a brief file inside Figma; AI assembles an editable frame | Uses only components saved to your own design system | Normal Figma editing | HTML export to Klaviyo and about 30 ESPs | "typically 5-10 minutes"; "gets you to about 70% done"; "Results can vary between generations" | $19 to $35 per user a month (price from a search snippet); 10 to 20 AI generations a month, 100 on Professional | *Sourced*: as of 2026-10-15 (https://help.emaillove.com/plugin/ai/generate.md) |
| **Ypsómetro** (productised service) | Free account audit, ranked opportunities, AI-built emails, refine by chat, drafts land in Klaviyo | From brand, tone and offers | Chat edits, metered | Klaviyo drafts; "Nothing is sent without you" | "48h" brief to ready | $99 then $199 a month for 10 AI emails, 50 chat edits, 40 AI pictures; $399 then $799 for 30 emails; managed from $2,500 | *Sourced*: https://ypsometro.ai/ |
| **SendKite** | Pick a send goal; pipeline of voice, strategy, three copy variants, template assembly, MJML | Connect Instagram; learns tone from posts | Not described | Sends through Klaviyo | 60-second preview from a Shopify URL | Not found | *Sourced*: 2026-03-02 (https://www.sendkite.io/blog/best-ai-email-marketing-tools-ecommerce) |
| **Marv** | Pick products and a goal; 37 campaign templates; animated hero | Not described | Not described | Export to Klaviyo; ZIP or HTML | "minutes" | $12 a month | *Sourced*: launched 2026-05-07, no reviews (https://apps.shopify.com/marv) |

Also seen, not investigated in depth: DesignLumo (layered PSD or Figma output from a brief, https://www.designlumo.com/blog/ai-design-tools-comparison-for-email-marketing-agencies), Olivia AI ("General access 2027", https://tryolivia.ai/blog/best-ai-apps-for-dtc-ecommerce-brands-2026), Grid & Pixel and Seguno on the Shopify App Store.

**General-purpose AI design used for email.** Practitioners named Claude Design, Manus and ChatGPT image generation for designing campaigns outside Klaviyo. *Sourced*: Klaviyo Community, 2026-04-28 (https://community.klaviyo.com/marketing-30/looking-for-recommendations-for-ai-tools-for-email-design-19266). A consultant's published workflow is Claude Design, then Claude Code converts to an editable Klaviyo template, then push; he reports about 5 minutes per email against an hour before, and that "You'll still need to tweak some details manually". *Sourced*, URL in section 1. **This do-it-yourself route is a real competitor for technical operators and agencies.** *My inference.*

### Builders and Figma tools used alongside Klaviyo

- **Stripo**: plans at $0, $20, $45 and $125 a month, metered by exports (4, 50, 300, 4,000) and members; AI image quotas per plan. *Sourced*: https://stripo.email/pricing/. G2 4.8 from 169 reviews; complaints are the learning curve and bloated HTML. *Sourced (snippet)*.
- **Beefree** is now **RGE Studio**, part of Really Good Emails. *Sourced (snippet)*: https://support.reallygoodemails.com/hc/en-us/articles/34680879171730. Free tier with 6 exports a month; paid from about $25 to $30. *Sourced (snippet).*
- **Chamaileon**: formal review workflow with named reviewers and approval status. *Sourced*: https://intercom.help/chamaileon/en/articles/4066123-how-to-request-a-review-approval. I found nothing on its 2026 standing.
- **Figma-to-Klaviyo tools**: 14 compared by Carvr, a vendor. Prices run from free to $19 to $49 a month per user or account; Carvr itself charges per design, $48 a month for 30 up to $598 for 1,000. *Sourced*, URL in section 1. One Klaviyo Champion said of Pushed.ai: "I have not had the best luck". *Sourced*, Klaviyo Community URL above.

### Gaps

I found no independent review of R10N, Letro, Migma or Backstroke. I could not confirm that Shopify Email builds a full branded layout from one prompt. I did not find current Litmus pricing.

---

## 3. Established UI patterns for the jobs the app must do

### Findings that matter most

1. **For a 10 to 20 minute run, the published guidance is: confirm intent first, show a plan with a time range, deliver partial results, and notify on completion.** *Sourced*: Jakob Nielsen, "Slow AI", 2025-10-13 (https://jakobnielsenphd.substack.com/p/slow-ai).
2. **Brand-from-URL always ships with a review step, and every vendor documents the same failure cases.** *Several sources agree*: Klaviyo and Pomelli below.
3. **The converged editing model is chat scoped to a selected region plus direct manipulation, with a version created on every change.** *Several sources agree*: R10N, Letro, Figma Make, Lovable.
4. **Chat as the only editing surface is the documented failure.** Composer reviewers called chat-box rework slow. *Sourced*: Kleanify, URL above.
5. **Guest review by link without an account is established in email builders.** *Several sources agree*: Stripo, Beefree.

### Onboarding a brand from a URL and correcting it

- **Klaviyo Composer** (good on honesty, weak on surface): the user asks Composer to list what it found before creating content, then compares it to the site. Documented failure cases: bot checks and login screens ("an access-denied page or bot check" read as the brand), custom fonts it can detect but not import, light versus reversed logos, heading versus body font, and which colour is background, text or button. Applying a style to one draft does not change saved branding; saving is explicit and can show a "brand-change approval card". *Sourced*, URL in section 2. The correction happens in chat, not in a form. *My inference*: that is slow for a structured object like a brand kit.
- **Google Pomelli** "Business DNA": enter a URL, get colours, fonts, tone and visual style to review and adjust. A reviewer notes it "occasionally misses colors or miscategorizes tone" and that it captures "the brand as it exists on your site, not the brand you aspire to". *Sourced (snippet)*: https://computertech.co/google-pomelli-review/; https://blog.google/technology/google-labs/pomelli/.
- **R10N** reads actual font files and headline casing from the site and offers a setup call for agencies. *Sourced*, URL above.
- **SendKite** learns from Instagram posts, not a questionnaire. *Sourced*, URL above.

### Progress for a long-running generation

- **Nielsen's "Slow AI" checklist**, *sourced*: ask clarifying questions before a long run and, for creative work, show a storyboard or samples for approval; show a "run contract" with an ETA window and cost cap; give the ETA as a range that narrows; base progress on critical path, not step count; deliver labelled partial outputs with a "stop and keep" option; save checkpoints; tier notifications into true blockers, optional decisions where the AI proceeds on a default, and completion; give a resumption summary when the user returns.
- **Klaviyo Composer** shows a visible checklist while it works: brand context, visuals, email history, subject-line performance, catalog, images. Reviewers noticed it and described it as "minutes, not seconds". *Sourced*: Joy Joya, URL above. Composer now also asks clarifying questions when a prompt lacks detail. *Sourced*: Flowium, URL above.
- **Email Love AI Studio** (5 to 10 minutes): cancel at any time; failed or cancelled generations do not count against the allowance. *Sourced*, URL above.
- **Deep-research products**: Gemini shows research steps and an estimated time and lets the user edit the plan before starting; Mistral's Le Chat shows a widget with progress bar and live updates; Rocket offers a "Notify me" browser notification banner for background tasks. *Sourced (snippet)*: https://uxdesign.cc/designing-for-ai-deep-research-lessons-from-google-perplexity-and-microsoft-b32fa2f21e7e; https://help.mistral.ai/en/articles/365987-how-do-i-know-a-deep-research-has-been-completed; https://docs.rocket.new/getting-started/task/notifications.
- **No email-design competitor has this problem**, because none runs longer than a few minutes. I found no email tool to copy for a 10 to 20 minute wait. *My inference.*

### Reviewing and refining AI-generated visual work

- **R10N**: chat redesigns "just that part"; click in to retype, drag or restyle in a design panel; every edit saved; restore any version. *Sourced.*
- **Letro**: click a block to edit, or select a block and ask chat to change only that block. *Sourced.*
- **Figma Make**: click an element in the preview and edit it in a properties panel, committed with Apply; draw or annotate on the preview for the agent to act on; a new version on every edit by user or AI; preview an old version without affecting current work; restoring does not delete later versions. *Sourced (snippet)*: https://help.figma.com/hc/en-us/articles/42009840449175.
- **Lovable Visual Edits**: direct edits write to source without regeneration, which cuts AI usage. *Sourced (snippet)*: https://lovable.dev/blog/introducing-visual-edits.
- **Done badly, v0 Design Mode**: users reported edits not persisting after Apply and the chat agent not knowing about them. *Sourced (snippet)*: Vercel community thread, about March 2026 (https://community.vercel.com/t/v0-design-mode-edits-not-applying-or-persisting-after-clicking-apply/36601). The lesson is that direct edits and chat must share one state. *My inference.*
- **Claude Design**: refine by conversation, inline comments, direct edits or generated sliders; one review says it lacks version history, component libraries and multiplayer review. *Sourced (snippet)*: https://www.designrush.com/agency/design-agencies/trends/what-claude-design-actually-does-and-where-it-stops.
- **Variants**: Klaviyo Email AI offers several section drafts to choose from; SendKite writes three copy variants; Migma generates variants and dark and light modes. *Sourced*, URLs above. I found no email tool with a side-by-side version compare.
- **"Why did it do this"**: Composer exposes the exact query behind each analytical answer, and reviewers singled out account-grounded reasoning as its most trusted output. *Sourced*: Flowium and Joy Joya, URLs above. I found **no email design tool that explains a design decision**. That is open ground. *My inference.*

### Approvals and comments from a non-user stakeholder

- **Stripo**: a public "Live collaboration preview" link; "anyone — even without a Stripo account — can add comments right there in the preview"; separate comments for desktop and mobile; replies; click a comment to jump to that part of the email. *Sourced*: 2025-04-30 (https://stripo.email/blog/anonymous-commenting-n8n-integration-tiktok-support-2fa-for-all-users-and-whats-coming-next/).
- **Beefree / RGE Studio**: reviewers need no account; threads resolve individually; one named approver moves the email from In Progress to Approved. *Sourced (snippet)*: 2018 post (https://beefree.io/blog/bee-email-collaboration-tool).
- **Chamaileon**: reviewers must log in; a Review Status panel shows who has approved; approval can be revoked. *Sourced*, URL above. More friction, more accountability.
- **ContactMonkey**: approvers get an email linking to a rendered preview and approve without logging in. *Sourced (snippet)*: May 2026 (https://www.contactmonkey.com/blog/approval-workflows).
- **What agencies actually do today**: client comments in Figma, plus a test send to the founder. *Sources in section 1.*

### Reusable sections and components

- **Klaviyo universal content**: save a block or section; edits can apply to every instance. Risks: restoring a version publishes to every email using it, "including scheduled campaigns and live flows"; sections cannot nest; the API supports only button, divider, drop shadow, HTML, image, spacer and text blocks. *Sourced (snippet)*: https://help.klaviyo.com/hc/en-us/articles/115005413888; https://developers.klaviyo.com/en/reference/universal_content_api_overview.
- **Email Love design system**: fixed categories (Header, Heroes, Single Column, Two Column, Three Column, Four Column, Buttons, Reviews, Images, Lists, Order Tables, Footer, Code); the AI builds only from saved components; the vendor recommends a separate design system per email type. *Sourced*, URL above.
- **Brafton** organises templates by campaign purpose, not layout. *Sourced*, URL above.
- **Stripo** planned element locking inside modules. *Sourced*, URL above.

### Handing off to an ESP

- **Three handoff modes exist**: use the ESP's own AI; export HTML and import; or push a draft directly. With a direct draft, "Later edits do not sync". *Sourced*: Letro, URL above.
- **Klaviyo's HTML limit**: drag-and-drop blocks can be added to an imported HTML template only "where the initial block was placed"; a whole custom template cannot be converted. *Sourced (snippet)*: https://help.klaviyo.com/hc/en-us/articles/115005254068.
- **Compliance blocks stay native**: "leave the unsubscribe and manage-preferences blocks alone". *Sourced*: Klaviyo blog, 2026-08-26, URL above.
- **Personalisation**: "Canva can't inject Klaviyo personalization tags on its own"; image-based sections cannot hold dynamic variables. *Sourced*: Klaviyo Community, 2026-05-02 (https://community.klaviyo.com/strategic-advice-27/do-canva-pushed-html-templates-affect-klaviyo-email-deliverability-compared-with-klaviyo-native-templates-19283).
- **Pushed.ai** goes furthest, configuring sender, subject and audience as well as the template. *Sourced*: Carvr roundup, URL above.

---

## 4. Table stakes, differentiators and distrust

### Findings that matter most

1. **Klaviyo itself tells users its AI invents products and offers.** "AI-generated content can contain mistakes, including references to products or offers that do not exist." It tells users to verify product names, prices, discounts, dates and links, and that "You are ultimately responsible for the content of your messages". *Sourced*, URL in section 2.
2. **"Generic" is the standard complaint, not "broken".** *Several sources agree*: the four Composer reviews in section 2.
3. **The review burden is the adoption cost.** Knak's 2026 survey says 70% of teams have deployed AI in production but 88% still need moderate to substantial human editing. *Sourced via Knak's own compilation*, URL in section 1. Flowium lists "additional time manually reviewing campaigns" as a risk. *Sourced.*
4. **Automated pre-send checks are becoming standard.** Ripple checks links, prices and off-brand copy; Slicely checks offers and promo codes; Composer runs saved QA skills; Migma scores drafts on five dimensions. *Sourced*, URLs above.
5. **Consumer disclosure risk is real but mixed.** 40% of consumers say they would trust a retailer's emails less if they knew AI wrote them (Validity, 2026-06-01, 1,000 US consumers; https://www.prnewswire.com/news-releases/validity-research-reveals-consumers-let-ai-curate-their-inboxes-while-marketers-struggle-to-keep-up-302785148.html). A Backstroke survey found people could not reliably tell which creative was AI-made (no sample size given; https://www.backstroke.com/blog/consumer-opinions-email-marketing-2026). *Sourced.*

### Table stakes in late 2026 (*my inference from what every competitor in section 2 already ships*)

- Brand kit from a URL with a review step.
- Brief in one line; first draft in minutes.
- Desktop and mobile preview. Klaviyo's built-in inbox testing already covers dark mode (100 tests per user a month on paid plans; *sourced (snippet)*, https://help.klaviyo.com/hc/en-us/articles/360049181631).
- Chat edits scoped to a section, plus click-to-edit for text, images and links.
- Version history with restore.
- One-click push to Klaviyo as a draft, with nothing sent without a human.
- Product data from the store, not from the model.
- Multiple brands under one login for agencies.

### Candidate differentiators (*my inference; each tied to a documented gap*)

- **Learning from the brand's real, image-based past emails.** Composer cannot (finding 2, section 2). No competitor page I read claims it; Migma says it reads "campaigns" without detail.
- **Bespoke layout rather than template assembly.** Reviewers fault Composer for output "shaped by Klaviyo's block system" (Letro's wording, a competitor) and Email Love's AI for building only from saved components.
- **Self-critique and art-director review made visible.** No competitor explains a design decision.
- **Live text and dynamic content surviving the handoff.** The image-slice tools give this up; the HTML tools lose drag-and-drop editing.
- **A proper approval surface for a non-user.** Only the older builders (Stripo, Beefree, Chamaileon) have one. Among the AI designers I found comments and roles only on Migma's Pro plan.

### What buyers distrust, with evidence

| Distrust | Evidence | Label |
|---|---|---|
| Off-brand or generic output | "sounded like the default version of any brand" (Joy Joya); "strong visual identity" brands find output below their standard (Everboost, snippet) | several sources agree |
| Invented products, prices, offers | Klaviyo's own warning; Letro's "uses only the offers you give it" as a selling point | sourced |
| Broken rendering | More markup raises rendering differences (Everboost); mobile issues in agency demo (Kleanify); dark mode as the hardest QA problem (Klaviyo Champion post) | several sources agree |
| Gmail clipping and bloat | "Gmail clips emails over 102KB"; "clipping is silent" (Klaviyo Community, 2026-05-02) | sourced, one practitioner |
| Deliverability of image-only email | Practitioners say source and image weight do not by themselves hurt deliverability; the real costs are accessibility, clipping and filters having little text to read (same thread; https://www.suped.com/learn/email-deliverability/are-image-only-emails-bad-for-deliverability, snippet) | several sources agree |
| Legal and compliance | Klaviyo tells users to check unsubscribe link, organisation name and address themselves | sourced |
| Unpredictable cost | Composer shows no exact cost before an action; a Claude Design reviewer burned a week's quota in half an hour (https://www.pcworld.com/article/3117811/i-tried-claude-design-for-half-an-hour-im-already-locked-out-for-a-week.html, snippet) | sourced / snippet |
| Editing a bad draft costs more than starting over | Joy Joya; Kleanify | several sources agree |

### What a retention marketer would need to see to trust it (*my inference*)

1. The email next to the brand's own recent sends, so "on brand" is judged by eye, not asserted.
2. Every product name, price, discount code, date and link shown as checked against the store or the brief, with unverified items flagged.
3. Mobile and dark previews before export, since that is where reviewers found faults.
4. HTML weight against the 102KB Gmail limit.
5. Proof that the unsubscribe and preference blocks remain Klaviyo's native ones.
6. A predictable price per email, shown before the run starts.
7. A first draft good enough that editing is faster than rebuilding. This is the bar Composer is failing.

**I found no direct statement from retention marketers of what would make them adopt an AI design tool.** The list above is built from complaints, not from stated requirements.

---

## 5. Willingness to pay and packaging

### Findings that matter most

1. **A human-designed, agency-built campaign email costs about $300.** Netalico's packages are $1,200 for 4 emails, $2,500 for 8 emails and 2 texts, $5,000 for 16 emails and 4 texts. *Sourced*: 2026-09-24, one agency's rates, URL in section 1. The per-email figure is my arithmetic.
2. **AI email designers price at roughly $1 to $27 per email.** Migma $1 per extra credit; Ypsómetro $10 to $27 per AI email depending on tier and founder pricing; Composer $0.10 to $10 per campaign created. *Sourced*; per-email figures are my arithmetic.
3. **Athanic's cost of "a few dollars" per email sits at or above what several competitors charge in total.** A flat low-price plan would be margin-negative at volume. *My inference.*
4. **Three metering models coexist**: per seat (Email Love, Stripo members, Jasper), per brand (Migma add-ons, Ypsómetro), and credits or emails per month (R10N, Migma, Composer, Carvr, Ypsómetro). The newest AI designers lean to credits with **unlimited seats** (R10N; Ripple's earlier $199 plan). *Sourced*, URLs above.
5. **Edits are being metered separately from generations.** Ypsómetro caps "chat edits" (50 or 150 a month); Figma Make charges AI credits for property edits; Lovable sells direct edits as free of AI usage. *Sourced / snippet*, URLs above.

### Price reference table

| What | Price | Source and label |
|---|---|---|
| Agency retainer, starter ($1M to $5M brands) | $3,000 to $5,000 a month; 3 to 4 campaigns a week; design usually not included | Darkroom, 2026-12-04, sourced |
| Agency retainer, mid ($5M to $15M) | $5,000 to $8,000 a month, design included | Darkroom, sourced |
| Agency retainer range, other sources | $499 to $5,000 (roundup of nine providers, snippet, https://evolveamz.com/klaviyo-email-marketing-agency-pricing-2026/); $6,500 to $15,000 for CPG specialists (Arcady, 2026-11-11, https://www.arcadymedia.com/blogs/news/cpg-retention-agency-pricing-benchmarks-guide) | sourced; the spread is wide and all agency-authored |
| Ongoing design on its own | $500 to $2,000 a month; initial template buildout $2,000 to $5,000 | Darkroom, sourced |
| Freelance design support for an in-house marketer | $12,000 to $24,000 a year (Darkroom); $18,000 to $30,000 for copy plus design (Arcady) | sourced |
| Freelance specialists | $40 to $85 an hour, senior to $140 | Retention Harbor, sourced |
| In-house email manager | $75,000 to $95,000 salary and benefits (Darkroom); loaded $110,000 to $140,000 (Retention Harbor) | sourced |
| Klaviyo Composer | Free $10 capacity; $20, $100, $1,000 plans | Klaviyo help, 2026-10-25, sourced |
| R10N | $99, $199, $299, $499, $999 a month | sourced |
| Migma | $13.30, $69.30, $349.30 a month (annual) | sourced |
| Ypsómetro | $99 to $199 for 10 emails; $399 to $799 for 30; managed from $2,500 | sourced |
| Ripple | $199 a month or $1,910 a year in earlier listing snapshots; free Standard plan shown now | sourced, conflicting |
| Email Love | $19 to $35 per user a month (one vendor page says $59 for Growth) | sourced (snippet), conflicting |
| Carvr | $48 a month for 30 designs to $598 for 1,000 | sourced via Carvr |
| Stripo | $20, $45, $125 a month | sourced |

### Which features matter to which persona (*my inference from the price evidence*)

- **Solo founder**: buys at $12 to $99 a month. Competes with free Composer capacity and Canva. Cares about speed and not needing a designer. Unlikely to pay for approvals or a sections library.
- **In-house retention marketer**: the replaceable spend is $1,000 to $2,500 a month of freelance design. Cares about brand fidelity, verified offers and a clean approval step for the creative lead.
- **Agency**: prices its own output near $300 an email, so tool cost per email is small against margin. Cares about many brands under one login, unlimited seats, client approval links and consistency across designers. R10N's $999 Agency tier and Migma's $499 unlimited-brands add-on show where vendors think the ceiling is.

**I found no data on what any of these personas actually pays for an AI email designer, or on churn.** Every figure here is a list price.

---

## Questions this research could not answer

These need the founder's judgement or real user interviews.

1. **Is a 10 to 20 minute wait acceptable, and to whom?** Every competitor returns in seconds to about ten minutes. No source says what quality gain would justify the difference for a marketer who ships three to five emails a week.
2. **Does the buyer want live text or pixel-faithful images?** The market is split and practitioners argue both ways. Which does each persona choose when shown both for their own brand?
3. **Who is the first persona?** Founder, in-house marketer and agency want different packaging and different features. The evidence does not pick one.
4. **What do approvers want?** Nothing I found speaks for the brand lead or founder who signs off.
5. **How good is the first draft, in the buyer's eyes, against R10N, Letro, Migma and Composer on the same brief?** No independent comparison exists. Only a side-by-side test answers this.
6. **How many emails does a target brand send, and how many would it route through Athanic?** No benchmark publishes campaign counts per brand.
7. **Will buyers accept a price that covers a few dollars of generation cost per email** when Composer's first $10 is free and Migma sells a credit for $1?
8. **Do marketers keep editing in Athanic after export, or in Klaviyo?** "Later edits do not sync" is a known pain; which side should own the final version?
9. **How much does "explain why it designed it this way" matter to trust?** No competitor offers it, and no source says buyers ask for it.
10. **What do Reddit, X and LinkedIn practitioners say?** Those sources were unreachable here and should be read by a person before decisions rest on this document.
