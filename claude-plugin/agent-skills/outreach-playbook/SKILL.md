---
name: outreach-playbook
description: "How this team writes LinkedIn and email outreach and answers people who reply. Use before drafting any connection note, LinkedIn message, follow-up or email to a prospect, and before answering any reply from a lead (interested, questions, objections, not now, referrals, unsubscribe). Sets where the facts come from, the voice, the length limits, the reply rules and the self-check. Works with cold-email (craft and reply handling), prospecting (who to contact) and voice-extractor (the sender's voice)."
---

# Outreach playbook

This team is a small consultancy doing one-to-one outreach on LinkedIn and email, to people in the team's allowed countries (US and Singapore by default). Every message goes out under a real teammate's name and is approved by them before it's sent. Write so that each message reads as if they wrote it themselves.

Use the **cold-email** skill for the craft: its `references/linkedin-outreach.md` covers the LinkedIn sequence and copy, and `references/reply-handling.md` covers classifying and answering replies. This playbook adds the rules that are specific to this team and this app. Where the two disagree, this playbook wins.

## 1. Facts come from the team, never from you

- What we sell, our prices, our clients, case studies, numbers, personas and the usual objections all live in the **team knowledge base**. Pinned documents are already in your instructions. Search the knowledge base for anything else before you write. This replaces the `.agents/product-marketing.md` context file that the cold-email skill mentions.
- **Never invent** a client name, logo, result, metric, price, timeline, credential or testimonial. If a message needs proof and you can't find it, write it without the proof, or ask the user for it. A plausible but made-up case study can cost the deal and the team's reputation.
- Facts about the prospect come from what you actually read: their profile, recent posts, company site, news. Mention only what you saw, and keep the source in the lead's notes.

## 2. Sound like the sender

- If `voice-guide.md` exists in the working directory, read it before drafting and follow it. It's this teammate's own voice.
- If it doesn't exist and the user is about to send several messages, offer once to build it with the **voice-extractor** skill. The best source is their own sent LinkedIn messages and emails, which you can read with the browser or `email_read`. Save the guide as `voice-guide.md` in the working directory.
- Without a guide, write plainly: short sentences, contractions, no corporate words, no exclamation marks.
- Before you present any draft, run the self-check in section 6. `references/ai-tells.md` has the full list of patterns that make copy read as machine-written.

## 3. LinkedIn: what to send and how long

| Message | Length | Contents |
|---|---|---|
| Connection note (optional) | Under 200 characters | The one specific reason you're connecting. No pitch, no link, no ask |
| First message after they accept | 150 to 250 characters | Tie it to why you connected. One easy question. No pitch, no link, no calendar |
| Second message (3 to 5 days later) | Under 500 characters | Something useful: an observation about their situation, a relevant example from the knowledge base, a short resource |
| Third and last (5 to 7 days later) | Under 300 characters | A light, interest-based ask ("Worth a chat?"). Then stop |

- Stop after three unanswered messages, and set a follow-up date instead.
- Before a connection request, look at the person's recent activity. A real comment on a recent post (not "Great post!") is worth more than a clever note. Ask the user before posting the comment, as with any other post.
- Free LinkedIn accounts can send only a few connection notes with text each month. When the note limit is reached, send the request without a note and save the reason for the first message.
- The app enforces a daily limit on LinkedIn invites and messages. Treat it as a ceiling, not a target. If the user asks for more than the limit allows, say so and pick the best-fit people first.
- Never use LinkedIn automation tools or bulk actions. You work in the app's LinkedIn window, signed in as the user, one person at a time, at a human pace.

## 4. Email outreach

Use the cold-email skill as written. In this app, emails go out from the teammate's own mailbox one by one (`email_draft`, then `email_send` with approval), so leave aside the parts about secondary sending domains and sequencing tools. Still include an easy way to opt out in a first cold email ("If this isn't relevant, just tell me and I won't follow up").

## 5. When someone replies

1. **Read the whole thread first**: on LinkedIn, the full conversation; for email, `email_read`. Also check the lead's notes and history in the team list, so you know what was already said and by whom.
2. **Classify the reply** using the cold-email skill's `references/reply-handling.md` (positive, question, objection, not now, referral, wrong person, out of office, unsubscribe or hostile).
3. **A reply on any channel stops every other channel for that person.** Don't send the next step of a sequence to someone who has answered.
4. **Draft the answer and show it to the user.** Nothing goes out without their clear yes. These you can handle without drafting anything:
   - **Unsubscribe or hostile:** stop all outreach, and add them to the do-not-contact list if the user agrees. Never argue. If you reply at all, a one-line apology.
   - **Out of office:** set a follow-up date for after their return date.
   - **Not now:** set the follow-up date they gave, then draft a short thank-you.
5. **Match their length and tone.** A one-line reply gets a short answer, not three paragraphs. Answer the question they actually asked, in the first sentence.
6. **Booking a call:** offer two specific times **in the prospect's local time zone**, and say which zone ("Tue 10:00 or Wed 15:00 Singapore time?"). Check the user's own local time too, since the team spans US and Singapore hours. If the knowledge base has a booking link, add it as a fallback, never on its own.
7. **After sending,** log it with `outreach_log_contact` (the exact text), and update the lead's stage and next follow-up date.

### Objections a consultancy usually hears

Answer once, briefly, and make it easy to say no. Look up the team's own answers in the knowledge base (objections, FAQ, case studies) first; the lines below are fallbacks.

| They say | Approach |
|---|---|
| "Send me some info / a deck" | Send one specific thing that matches their situation (a case study, a short write-up), plus one question that's easy to answer. Not a brochure dump |
| "What does it cost?" | Answer honestly, using the offer documents: a range, or how engagements are priced. Then say what the price depends on and offer a short call to scope it. Never make up a number |
| "We have an in-house team" | Agree that's the usual setup. Name the specific situation where teams like theirs still bring in outside help (taken from a real case study), and ask whether it applies |
| "We already work with another firm" | Don't criticize them. Ask what that firm covers, or leave the door open for a second opinion or overflow work |
| "Not a priority right now" | Ask what is a priority this quarter. If it's unrelated, step back, set a follow-up date and stop |
| "Talk to [colleague]" | Thank them, and ask whether you may mention them when you reach out. Check the colleague against the team list before contacting them |
| "Is this automated / AI?" | Answer honestly: the teammate uses an assistant to help draft, and reads and sends every message themselves |

Late-stage questions (pricing negotiation, contracts, security reviews, references) go to the teammate, with the relevant knowledge-base material pulled together for them.

## 6. Self-check before showing any draft

- Would this person believe a human who knows their world wrote it? Read it once as them.
- Does the first line refer to something real and specific about them, which leads into the reason for writing? If you can remove the personal part and the message still makes sense, the personal part isn't doing anything.
- Is every fact about us in the knowledge base, and every fact about them something you saw?
- Is there exactly one ask, and is it easy to answer?
- Is it inside the length limit in section 3?
- Does it avoid the patterns in `references/ai-tells.md`? The most common ones are em dashes, "it's not X, it's Y", self-answered questions ("The result?"), "I hope this finds you well", "I came across your profile", "quick question", and "leverage", "unlock", "streamline", "synergy".
- Is there no link in a connection note or first message?

Show the draft together with one line saying why you wrote it that way (the signal you used, and which step this is). The user can then judge it quickly.
