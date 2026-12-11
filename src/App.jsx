import { useEffect, useState } from "react";
import { Brand } from "./components/Brands.jsx";
import { Butterflies } from "./components/Butterflies.jsx";
import { Flow } from "./components/Flow.jsx";
import { Meadow } from "./components/Meadow.jsx";
import { Screens } from "./components/Screens.jsx";
import { CONTACT_EMAIL, LINKS } from "./links.js";

const NAV = [
  { key: "h", href: "#top", label: "home" },
  { key: "f", href: "#features", label: "features" },
  { key: "p", href: "#privacy", label: "privacy" },
  { key: "d", href: "#deal", label: "deal" },
  { key: "q", href: "#faq", label: "faq" },
];

const OS_NAME = { mac: "macOS", windows: "Windows", linux: "Linux" };

function detectOs() {
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return "windows";
  if (/Mac OS X|Macintosh/i.test(ua) && !/iPhone|iPad/i.test(ua)) return "mac";
  if (/Linux/i.test(ua) && !/Android/i.test(ua)) return "linux";
  return null;
}

/** A link to `LINKS[kind]` when it's set, else to a section on this page. */
function Out({ kind, fallback, children, ...rest }) {
  const url = kind ? LINKS[kind] : null;
  const external = !!url && kind === "appsumo";
  return (
    <a href={url ?? fallback} {...(external ? { target: "_blank", rel: "noopener" } : {})} {...rest}>
      {children}
    </a>
  );
}

/** [h] [f] [p] [d] [q]: press a key to jump; the nav marks where you are. */
function useSections() {
  const [current, setCurrent] = useState("#top");
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const item = NAV.find((n) => n.key === e.key.toLowerCase());
      if (!item) return;
      e.preventDefault();
      document.querySelector(item.href)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", item.href);
    };
    document.addEventListener("keydown", onKey);
    const seen = new IntersectionObserver(
      (entries) => {
        for (const en of entries) if (en.isIntersecting) setCurrent(`#${en.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach((n) => {
      const el = document.querySelector(n.href);
      if (el) seen.observe(el);
    });
    return () => {
      document.removeEventListener("keydown", onKey);
      seen.disconnect();
    };
  }, []);
  return current;
}

export default function App() {
  const current = useSections();
  const [os, setOs] = useState(null);
  useEffect(() => setOs(detectOs()), []);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Butterflies />

      <header className="nav">
        <nav className="nav__inner" aria-label="Sections">
          <a className="nav__brand" href="#top">
            <img src="/assets/logo.svg" alt="" width="18" height="18" />
            <span className="nav__name">wavely.manul.si</span>
          </a>
          <div className="nav__links">
            {NAV.map((n) => (
              <a key={n.key} href={n.href} aria-current={current === n.href}>
                <span className="key">[{n.key}]</span>
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main id="main">
        {/* ───────────── hero */}
        <section id="top" className="hero">
          <h1 className="title" data-perch>
            <img className="title__logo" src="/assets/logo.svg" alt="" width="26" height="26" />
            Wavely <span className="title__note">by manul</span>
          </h1>

          <Flow line={0}>finds people asking for what you sell, and has the reply ready.</Flow>
          <Flow line={1}>
            writes from what you <span className="u">actually</span> offer, asks before it sends, and never contacts anyone twice.
          </Flow>
          <Flow line={2}>
            one app for <Brand kind="li">LinkedIn</Brand>, <Brand kind="wa">WhatsApp</Brand>, <Brand kind="mail">Email</Brand>,{" "}
            <Brand kind="ig">Instagram</Brand> and <Brand kind="x">X</Brand>, right on your computer.
          </Flow>

          <div className="cta">
            <Out kind="appsumo" fallback="#deal" className="btn btn--primary" data-perch>
              Get the lifetime deal
            </Out>
            <Out kind={os} fallback="#download" className="btn" data-perch>
              Download {os ? `for ${OS_NAME[os]}` : "for your computer"}
            </Out>
          </div>
          <p className="tiny">macOS, Windows and Linux. Pay once, no subscription.</p>

          <blockquote className="quote" data-perch>
            <p>
              someone asks a WhatsApp group for exactly what you do. Wavely notices, scores it, drafts the answer from your own case studies, and{" "}
              <b>asks before sending anything</b>.
            </p>
            <p>it remembers who's been contacted, by whom, and when to follow up. your team shares one lead list, so nobody falls through the cracks and nobody gets the same message twice.</p>
          </blockquote>

          {/* the real app, with demo data */}
          <Screens />
        </section>

        {/* ───────────── features */}
        <section id="features">
          <h2 data-perch>what it does</h2>
          <ul className="list">
            <li>
              <b>works LinkedIn for you.</b> searches, reads profiles, sends invites and messages in its own LinkedIn window, signed in as you, with a
              daily limit to keep your account safe.
            </li>
            <li>
              <b>researches every new lead.</b> who they are, what the company does, why now, and the angle to open with, written into the lead's notes.
            </li>
            <li>
              <b>watches your WhatsApp groups.</b> only the groups you pick. each message worth answering becomes an opportunity with a score, a reason and a drafted reply.
            </li>
            <li>
              <b>works in your own mailbox.</b> emails from leads carry their stage and local time, replies are drafted for you, and everything is logged on the lead.
            </li>
            <li>
              <b>knows your business.</b> your offers, prices, case studies and objections live in a knowledge base. it only states facts that are in there.
            </li>
            <li>
              <b>keeps a team honest.</b> each person exists once, one teammate claims them, and a do-not-contact list nobody (and no agent) can get around.
            </li>
          </ul>
        </section>

        <section id="how">
          <h2 data-perch>how it works</h2>
          <ol className="steps">
            <li>
              <span className="n">1</span>
              <span>
                <b>install and activate.</b> download the app, open the link from AppSumo, done. no terminal, no server.
              </span>
            </li>
            <li>
              <span className="n">2</span>
              <span>
                <b>teach it your playbook.</b> drop in your offer, a few case studies and how you like to write.
              </span>
            </li>
            <li>
              <span className="n">3</span>
              <span>
                <b>let it work, you approve.</b> it drafts, you send. automatic replies and autonomous mode are off until you switch them on.
              </span>
            </li>
          </ol>
        </section>

        {/* ───────────── claude */}
        <section id="claude">
          <h2 data-perch>use it from claude</h2>
          <p>
            already work in Claude? connect it to Wavely with one click. Claude Code, Claude Desktop, ChatGPT, Codex and Cursor get the same tools as
            Wavely's own agent: your lead list, mailbox, knowledge base and LinkedIn. every send still waits for your yes in Wavely.
          </p>
          <ol className="steps">
            <li>
              <span className="n">1</span>
              <span>
                <b>open Wavely</b> and finish setup. keep it open while you use Claude.
              </span>
            </li>
            <li>
              <span className="n">2</span>
              <span>
                <b>connect it</b> in Setup › <i>Claude and other AI assistants</i>: press Connect next to your assistant. any other assistant with MCP
                support works by pasting the settings shown there.
              </span>
            </li>
            <li>
              <span className="n">3</span>
              <span>
                <b>just ask</b>: “which of my leads replied and need a follow-up?”
              </span>
            </li>
          </ol>
        </section>

        {/* ───────────── privacy */}
        <section id="privacy">
          <h2 data-perch>your name is on every message</h2>
          <ul className="list">
            <li>
              <b>it asks before it sends.</b> LinkedIn invites and messages wait for you and count against a daily limit you set. questions about money,
              times or commitments always come to you.
            </li>
            <li>
              <b>mail goes from your own mailbox.</b> it connects to the provider you already use. nothing is sent from our servers in your name.
            </li>
            <li>
              <b>only the WhatsApp groups you pick.</b> private chats and other groups are dropped unread. you never show as online and no read receipts go
              out.
            </li>
            <li>
              <b>keys in your keychain.</b> passwords and API keys are encrypted by your operating system. you sign in to LinkedIn yourself, once.
            </li>
            <li>
              <b>one shared memory for the team.</b> leads and the knowledge base live on your team's server, so everyone, and every agent, works from the
              same facts.
            </li>
          </ul>
        </section>

        {/* ───────────── deal + download */}
        <section id="deal">
          <h2 data-perch>pay once, keep it</h2>
          <p>
            Wavely is launching as a <b>lifetime deal on AppSumo</b>. one payment, every update, no monthly fee. plans differ by how many computers, how
            much daily LinkedIn and WhatsApp it handles, and how many AI credits are included.
          </p>
          <div className="cta">
            <Out kind="appsumo" fallback="#deal" className="btn btn--primary">
              See the deal on AppSumo
            </Out>
          </div>
          {!LINKS.appsumo && <p className="tiny">the AppSumo page goes live at launch.</p>}

          <h3 id="download">download</h3>
          <ul className="downloads">
            {[
              ["mac", "macOS", "Apple silicon and Intel"],
              ["windows", "Windows", "10 and 11, x64 and ARM"],
              ["linux", "Linux", "Debian and Ubuntu"],
            ].map(([kind, name, note]) => (
              <li key={kind}>
                <Out kind={kind} fallback="#download" data-current={os === kind}>
                  <span className="os">{name}</span>
                  <span className="muted">{note}</span>
                </Out>
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── faq */}
        <section id="faq">
          <h2 data-perch>questions</h2>
          {[
            [
              "will it get my LinkedIn or WhatsApp account in trouble?",
              "Wavely keeps a daily limit on LinkedIn invites and messages, waits between WhatsApp replies, and asks before it sends unless you switch that off. still, LinkedIn and WhatsApp don't love automation and can restrict accounts that behave like bots. go slow, and keep a human eye on it.",
            ],
            [
              "do I need a server or any technical setup?",
              "no. install the app and open your activation link. there's nothing to host or run yourself.",
            ],
            [
              "which AI does it use?",
              "Google's Gemini. bring your own key from Google AI Studio, or use the AI credits included with your plan. it tells you clearly when a key stops working or credits run out.",
            ],
            ["where is my data?", "your leads and knowledge base are shared with your team through the team server. your mail stays in your own mailbox, and your passwords and keys stay in your computer's keychain."],
            ["can I use it on more than one computer?", "yes, depending on your plan. sign one computer out in Setup to free its place for another."],
            ["what if it's not for me?", "AppSumo deals come with a refund window: 60 days unless the deal page says otherwise."],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </section>

        <p className="ps">p.s. the best outreach doesn't feel like outreach. it feels like answering someone who asked. that's the whole idea.</p>
      </main>

      {/* ───────────── footer + meadow */}
      <footer className="footer">
        <div className="footer__links">
          <span className="footer__brand">
            <img src="/assets/logo.svg" alt="" width="14" height="14" /> Wavely <span className="muted">by Manul</span>
          </span>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          <a href="/privacy">privacy</a>
          <a href="/terms">terms</a>
          <a href="https://manul.si">manul.si</a>
          <span className="muted">© {new Date().getFullYear()} Manul</span>
        </div>
      </footer>
      <Meadow />
    </>
  );
}
