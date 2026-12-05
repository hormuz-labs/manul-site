# Outreach for Claude (plugin)

Use [Outreach by Manul](https://outreach.manul.si) from Claude Code. Claude gets the same tools as the app's own agent, with the same rules and approvals:

- your lead list (`outreach_*`)
- your mailbox (`email_*`)
- the knowledge base (`kb_*`)
- the app's LinkedIn window (`linkedin_*`)
- Instagram (`instagram_*`)

It also brings Outreach's skills for prospecting, cold email and LinkedIn.

## Set it up

1. Install the Outreach app, open it and finish **Setup**.
2. In a terminal:

   ```bash
   claude plugin marketplace add hormuz-labs/manul-site
   claude plugin install outreach@manul
   ```

3. Start Claude Code and type `/mcp`. `outreach` should show as connected. If it doesn't, open the app and reconnect it there.

You need [Node.js](https://nodejs.org) installed: the plugin runs a small bridge with it.

## Use it

Ask Claude in plain words, for example:

- "Find 10 Heads of Data at Series A fintechs in Singapore on LinkedIn and add the good fits as leads."
- "Who replied this week? Draft follow-ups using our offer from the knowledge base."
- "Send Priya Raman a connection request with a short note."

## Safe by design

- **Nothing sends without your yes.** When Claude wants to send an email or a LinkedIn message, the app comes to the front with the exact text and **Approve** / **Don't send**. (In the app's Autonomous mode it sends by itself, as the app's own agent does.)
- **The app does the work, on your computer.** The plugin talks to the running app over a local socket only your user account can open. Nothing listens on the network.
- **Claude never sees your passwords or tokens.** The app uses your own sign-ins.

## Update

```bash
claude plugin marketplace update manul
```

Questions: hello@manul.si
