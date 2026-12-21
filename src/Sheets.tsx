// The sheets the footer opens over the canvas, so the page stays two screens long: questions people ask
// before downloading, privacy, what's new, the imprint, and how to install after a download.
//

import { useEffect, useState } from 'react';
import { DOWNLOAD_URL } from './config';

export type SheetId = 'features' | 'faq' | 'privacy' | 'new' | 'imprint' | 'install' | 'notices';

const TITLE: Record<SheetId, string> = {
  features: 'Features',
  faq: 'Questions',
  privacy: 'Privacy',
  new: 'What’s new',
  imprint: 'Imprint',
  install: 'Installing botlings',
  notices: 'Notices',
};

const FAQ: [string, string][] = [
  ['Does it cost anything?', 'No, botlings is free.'],
  ['Which Macs does it run on?', 'Macs with an Apple chip (M1 or newer) and macOS 14 or later.'],
  ['What do I need besides botlings?', 'Claude Code (signed in with your Claude subscription or an Anthropic API key), Codex (it comes with the ChatGPT app, signed in with your ChatGPT plan), or both. Meety helps you set it up on first launch.'],
  ['Does it use my Claude subscription?', 'botlings runs your own installed Claude Code and Codex, so your bots use your plans or your API key, the same as in a terminal. botlings never sees your login.'],
  ['What stays on my Mac?', 'Dictation and meeting transcripts are made on your Mac with local speech models (about 600 MB, downloaded once). A meeting summary goes to Claude only when you ask for one.'],
  ['Can a bot change things without asking?', 'That’s up to you. In the default mode a bot asks before it edits files or runs commands, and Rex can check its work before it comes back to you.'],
  ['Is botlings made by Anthropic?', 'No. botlings is an independent app that runs Claude Code and Codex. It is not affiliated with Anthropic or OpenAI.'],
];

/** Everything the released app does, by topic. */
const FEATURES: [string, string[]][] = [
  ['Bots', [
    'Each bot works in a folder of yours, on a Claude model or an OpenAI model (with the ChatGPT app). It works at its folder and shows the file it’s on.',
    'Switch a bot between Claude and ChatGPT any time. It writes a handoff note for the new model first.',
    'A bot comes to the centre when it needs you, with a permission, a question or its answer.',
    'Bots that wait on someone else take a nap off to the side and wake up with anything new.',
    'Subagents show up as small copies of their bot.',
    'Tick off the steps in an answer and send your progress back.',
    'Drag an answer onto another bot to pass it along.',
    'Pick up earlier sessions of a folder, or open a bot’s session in the terminal.',
    'When a conversation gets long, a bot offers to continue in a fresh session from a handoff note.',
    'Reach a bot from the Claude app on your phone.',
    'Claude sessions from VS Code and terminals can show on the canvas too.',
    'Bots that are done can hop onto your screen beside the pill, over every app.',
    'Bots can ask each other. The one asking walks over, and you see the exchange in both chats.',
    'A bot on the web stands at a browser beside its folder, and one using Slack, Outlook or another connection stands at that logo.',
    'Bots read your todo list in Reminders and tick a todo off once it’s really done.',
    'Long answers read like a good document: plans come as steps with a title, a duration and a result.',
    'Markdown files open in botlings’ own window, and you edit right in the text.',
    'botlings updates itself when you quit.',
  ]],
  ['Rex', [
    'Rex, Meety’s older brother, checks a bot’s work before it comes back to you. He only reads and runs your checks, and you turn him on per bot.',
    'He checks code, the files a script made and drafted messages, each in their own way, and your writing rules with fixed checks first.',
    'His own page: his model (Claude or OpenAI), the prompt he checks with, and his look.',
  ]],
  ['Meety and meetings', [
    'Record a meeting, you and the other side. It’s transcribed on your Mac while it runs.',
    'Meetings get a name by themselves, from your calendar or from what was said.',
    'Name a speaker once and botlings knows the voice next time.',
    'Take notes while it runs. The summary keeps them and adds decisions, action items and open questions.',
    'Hand an action item to a bot, or put it in Apple Reminders.',
    'The record button lights up when a call starts.',
    'Before a meeting you accepted, Meety reads Slack and mail about it and brings you what to clarify.',
    'A daily brief in the morning with what needs your answer. Meety only reads, never sends.',
    'Inbox: once an hour Meety looks at new Slack messages, mails and meeting notes. What needs you comes one card at a time, with a suggestion: hand it to a bot, a meeting slot, a drafted answer or a reminder.',
    'Weekly sweep: on Fridays Meety goes through your todos and your bots’ week with you and ticks off what’s really done.',
    'One ledger of your decisions from meetings, Slack and mail, which your bots can look things up in.',
    'Automations: tell Meety what to look up and when, from yearly to hourly on the weekdays you pick, in a short wizard. It only reads and brings the result to its chat.',
    'Meety’s own page: a model for each job (Claude or OpenAI), its prompts, its look and its jobs.',
  ]],
  ['Dictation', [
    'Tap fn to bring botlings forward. Hold it a second to talk to a bot, or press it twice to talk hands-free.',
    'Press fn three times to dictate into any app. Pick another key if fn is taken.',
    'Teach it your words and how they’re spelled.',
    'Speech becomes text on your Mac, with local speech models (about 600 MB, downloaded once).',
  ]],
  ['Your setup', [
    'Your style: rules every Claude session reads, and suggestions from the corrections you make.',
    'Skills: every skill on your Mac, global or per project.',
    'Connections: one library of Slack, Gmail, Notion and more, for Claude and ChatGPT alike, with who is logged in and more to add. For each service and provider: off, read only, or ask before each write.',
    'Permissions in one checklist that ticks the moment you allow something, without a restart. Skip it for now and allow them later in Settings.',
    'Claude Code and Codex install right from the setup, in Terminal.',
    'Hand open reminders to a bot.',
  ]],
  ['Safety', [
    'Your API keys stay sealed in the keychain. Bots use them without ever seeing them.',
    'A guard stops commits and pushes that would publish a secret.',
    'botlings can stay out of screen sharing and screenshots, with one switch in Settings.',
    'botlings never jumps in front by itself.',
  ]],
];

const CHANGES: [string, string, string[]][] = [
  ['0.5.2', '15 December 2026', [
    'Connections is one library now: a row per service (Slack, Gmail, Notion…), whichever provider brings it, and on its page your access for each provider: Off, Read only or Ask.',
    'Ask lets reading through without a card and asks before each write. Read only blocks the writing tools, also for a server you always allowed.',
    'Bots on OpenAI models ask before writing through a connection too, the same way as on Claude.',
    'Meety and automations run on OpenAI models as well, reading Slack and mail only through botlings’ read check. Meety’s page has a model for each job, and the wizard one for each automation.',
    'Opened steps in a bot’s chat show the whole command.',
  ]],
  ['0.5.1', '15 December 2026', [
    'New automations come with a wizard: what, when, which folder, then a last check. Times and days have their own fields, and editing walks through the same steps.',
    'Meety’s overview filters by meetings, briefs and automations, and the search looks through all of them.',
    'Each automation keeps its last five results. What you’ve read leaves Meety’s chat, like a daily brief.',
    'Meety and Rex always only read, whatever their prompts say. Meety runs on Claude models, and Rex on an OpenAI model runs without Codex connections.',
    'Fixes: quick edits to prompts and automations no longer undo each other, Enter in a form no longer presses the wrong button, a bot’s question shows once, and Meety stays where you drop it.',
  ]],
  ['0.5.0', '15 December 2026', [
    'Automations: tell Meety what to look up and when, from yearly to hourly on the weekdays you pick. Meety only reads and brings the result to its chat. Describe one in a sentence and Meety fills in the form, or ask any bot to set one up.',
    'Meety and Rex have their own page, from their menu or Settings: their model (Claude or OpenAI), their prompts, their look and name. Meety’s jobs live there too.',
    'Setup: skip the permissions for now and allow them later in Settings. Claude Code and Codex install right from the setup, in Terminal.',
    'Connections show your last list at once and check your servers in the background.',
    'A bot’s questions stay in its chat, and steps in a row fold into one line. Under an answer, only that message’s results show.',
    'Slack, Gmail and the rest show with their own name and logo, whatever their server is called.',
    'Drag Meety aside while it looks through your inbox.',
    'New installs start with the pill off and the input at the bottom.',
  ]],
  ['0.4.4', '10 December 2026', [
    'Files a bot names outside its folder open again, in another repo or a synced SharePoint folder too.',
  ]],
  ['0.4.3', '10 December 2026', [
    'botlings runs on Claude Code, on Codex, or on both. With Codex alone, Meety, meeting summaries and reviews run on it too.',
    'Setting up comes first: every permission, now with Full Disk Access, then Claude Code or Codex with download and sign-in.',
    'Settings → Set up again brings those two steps back. A missing permission can be allowed right where it shows.',
  ]],
  ['0.4.2', '10 December 2026', [
    'Meety has a chat: ask about your meetings, mails and what’s open. Open things wait as cards right above the field.',
    'Meety’s inbox looks a week back at most and knows an answer in the same DM counts. Older questions come once in the weekly sweep.',
    'The daily brief no longer brings what you already marked done.',
    'Animals for your bots: cat, dog, fox, bear, bunny, mouse, duck, owl and penguin.',
    'When a bot’s folder was moved or deleted, botlings says so plainly.',
  ]],
  ['0.4.1', '9 December 2026', [
    'botlings tells you when an update is ready. Restart right away or let it install when you quit.',
    'After an update, a short card shows what is new.',
  ]],
  ['0.4.0', '9 December 2026', [
    'Bots on ChatGPT too: pick a Claude or an OpenAI model for each bot, and switch with a handoff note.',
    'Meety’s inbox: once an hour it looks at Slack, mail and meeting notes and brings what needs you, one card at a time.',
    'Weekly sweep on Fridays: what is really done, ticked off together with you.',
    'One todo list in Reminders that bots can tick off, and one ledger of your decisions.',
    'Markdown files open in botlings’ own window and edit right in the text.',
    'Permissions in one checklist that ticks live, no restart.',
    'Tap the dictation key to bring botlings forward. It never jumps in front by itself.',
    'Cleaner answers, connections you can switch off one by one, and many fixes.',
  ]],
  ['0.3.3', '20 November 2026', [
    'Meety prepares the meetings you accepted, about two hours before, and writes a daily brief. Both only read, and you turn them on in Settings.',
    'Bots can ask each other. The one asking walks over, and you see the exchange in both chats.',
    'A bot on the web stands at a browser beside its folder.',
    'Slack and other connections show what they do in words, and you can always allow one in a folder.',
    'Rex checks your writing rules with fixed checks first, and looks at code, results and drafts each in their own way.',
    'botlings updates itself: new versions download in the background and install when you quit.',
  ]],
  ['0.3.2', '20 November 2026', [
    'Rex also checks drafted messages and the files a script made, not only code.',
  ]],
  ['0.3.1', '4 November 2026', [
    'Sign in with an Anthropic API key instead of a subscription.',
    'Meety asks about consent before your first meeting recording.',
    'The licences of everything botlings uses ship with the app.',
  ]],
  ['0.3.0', '4 November 2026', [
    'Take a nap: bots that wait on someone else sleep off to the side.',
    'Rex, Meety’s older brother, reviews a bot’s work before it comes back to you.',
    'The tour now shows answers, the right-click menu, naps and reviews.',
  ]],
  ['0.2.0', '31 October 2026', [
    'Tick off steps in an answer and send your progress back.',
    'API keys stay sealed in your keychain, and a guard stops commits that would publish a secret.',
  ]],
];

export function Sheet({ id, onClose }: { id: SheetId; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={TITLE[id]} onClick={e => e.stopPropagation()}>
        <div className="sheet-head">
          <h2>{TITLE[id]}</h2>
          <button className="close" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden><path d="M3 3l8 8M11 3l-8 8" /></svg>
          </button>
        </div>
        <div className="sheet-body">{BODY[id]}</div>
      </div>
    </div>
  );
}

/**
 * The contact address, put together only when someone asks for it: it never stands in the page or the
 * code in one piece, so address collectors don't find it.
 */
function Email() {
  const [shown, setShown] = useState(false);
  if (!shown) return <button className="reveal" onClick={() => setShown(true)}>Show email</button>;
  // decoded at runtime: the minifier folds any plain way of joining it back into one string
  const address = atob('bm9ybi5vcHRpbWl6YXRpb25AZ21haWwuY29t');
  return <a href={`mailto:${address}`}>{address}</a>;
}

/** Licence texts come wrapped at 80 characters: join the lines of each paragraph so they wrap to the sheet. */
const reflow = (t: string) => t.trim().split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ')).join('\n\n');

/** The licences from notices.txt (written at build time), one section per package. */
function Notices() {
  const [parts, setParts] = useState<{ intro: string; sections: { title: string; text: string }[] } | null>(null);
  useEffect(() => {
    void fetch(`${import.meta.env.BASE_URL}notices.txt`).then(r => r.text()).then(t => {
      // each package starts with its name between two lines of "="
      const chunks = t.split(/^=+\n(.+)\n=+\n/m);
      const sections = [];
      for (let i = 1; i < chunks.length; i += 2) sections.push({ title: chunks[i].trim(), text: reflow(chunks[i + 1]) });
      setParts({ intro: chunks[0].trim(), sections });
    }, () => setParts({ intro: 'The notices couldn’t be loaded.', sections: [] }));
  }, []);
  if (!parts) return null;
  return (
    <div className="notices">
      <p>{parts.intro}</p>
      <p>The botlings app ships its own notices (Contents/Resources/THIRD-PARTY-NOTICES.txt in botlings.app). The same file as <a href={`${import.meta.env.BASE_URL}app-notices.txt`}>plain text</a>.</p>
      {parts.sections.map(s => (
        <section key={s.title}>
          <h3>{s.title}</h3>
          <pre>{s.text}</pre>
        </section>
      ))}
    </div>
  );
}

const BODY: Record<SheetId, React.ReactNode> = {
  notices: <Notices />,
  features: (
    <div className="changes">
      {FEATURES.map(([topic, items]) => (
        <section key={topic}>
          <h3>{topic}</h3>
          <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
        </section>
      ))}
    </div>
  ),
  faq: (
    <dl className="faq">
      {FAQ.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}
    </dl>
  ),
  privacy: (
    <div className="prose">
      <p>This website sets no cookies and uses no analytics or tracking. It is hosted on GitHub Pages. GitHub processes the technical data needed to deliver it, such as your IP address, under its own privacy statement.</p>
      <p>The botlings app has no account and no analytics of its own. Your bots talk to Anthropic through your own Claude Code, and to OpenAI through your own Codex, under your agreements with them. Dictation and meeting transcription happen on your Mac.</p>
      <p>Responsible for this website: Alexander Wirths, Deutschherrnufer 42, 60594 Frankfurt am Main, Germany. Email: <Email /></p>
    </div>
  ),
  new: (
    <div className="changes">
      {CHANGES.map(([v, date, items]) => (
        <section key={v}>
          <h3>{v} <span>{date}</span></h3>
          <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
        </section>
      ))}
    </div>
  ),
  imprint: (
    <div className="prose">
      <h3>Information according to § 5 DDG</h3>
      <p>Alexander Wirths<br />Deutschherrnufer 42<br />60594 Frankfurt am Main<br />Germany</p>
      <h3>Contact</h3>
      <p>Email: <Email /></p>
      <h3>Responsible for content according to § 18 (2) MStV</h3>
      <p>Alexander Wirths, Deutschherrnufer 42, 60594 Frankfurt am Main, Germany</p>
      <h3>Consumer dispute resolution</h3>
      <p>We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.</p>
    </div>
  ),
  install: (
    <ol className="steps">
      <li><b>Open the download.</b> It’s botlings.dmg in your Downloads folder.</li>
      <li><b>Drag botlings into Applications.</b></li>
      <li><b>Open botlings.</b> Meety wakes up and shows you the rest, including the permissions and setting up Claude Code or Codex.</li>
      <li className="again">Download didn’t start? <a href={DOWNLOAD_URL}>Try again</a></li>
    </ol>
  ),
};
