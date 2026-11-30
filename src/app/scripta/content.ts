/* ═══════════════════════════════════════════════════════════════════
   Scripta — content layer
   Single source of truth for all writings. Structured as typed data so
   the whole section (homepage preview, /scripta index, /scripta/[slug])
   renders from one place. Swap this for an MDX pipeline later without
   touching the UI — the Post shape is the contract.
   ═══════════════════════════════════════════════════════════════════ */

export type Kind = "fabrica" | "ratio" | "quaestio" | "nota" | "meditatio";

export const KIND_META: Record<Kind, { latin: string; en: string }> = {
  fabrica: { latin: "Fabrica", en: "build" },
  ratio: { latin: "Ratio", en: "method" },
  quaestio: { latin: "Quaestio", en: "inquiry" },
  nota: { latin: "Nota", en: "note" },
  meditatio: { latin: "Meditatio", en: "essay" },
};

/* ── Body block model ──
 * Mirrors what an MDX renderer would emit. `html` fields carry authored,
 * trusted markup (inline <code>, <strong>, <em>, <a class="link">). */
export type Block =
  | { type: "p"; html: string }
  | { type: "h2"; id: string; rn: string; text: string }
  /* Sub-section kicker. `layer` (0–2) lights one panel of a tiny triptych
   * glyph — used by the cron/tick/job piece, where every topic has three layers. */
  | { type: "h3"; text: string; layer?: 0 | 1 | 2 }
  | { type: "ul"; items: string[] }
  /* Small reference table. Cells carry trusted inline html. */
  | { type: "table"; head: string[]; rows: string[][]; caption?: string }
  | { type: "code"; cap?: string; html: string }
  | { type: "pull"; text: string }
  | { type: "figure"; schematic: SchematicKey; caption?: string }
  /* Photo/illustration slot. Drop a file under /public and set `src`
   * (e.g. "/scripta/ptr/moods.png"). Until then it renders as a labelled
   * placeholder frame so the layout is finished but the gap is obvious. */
  | { type: "image"; src?: string; alt: string; caption?: string; label?: string }
  /* Small multiples — a set of images in a grid (e.g. sketchbook pages). */
  /* `mono` renders the set in black & white (notebook scans on the site's palette). */
  | { type: "gallery"; caption?: string; mono?: boolean; images: { src: string; alt: string }[] }
  /* Glossary — term / definition pairs. */
  | { type: "defs"; items: { term: string; html: string }[] }
  /* A named theorem, boxed — statement, a line of context, a tiny example. */
  | { type: "theorem"; kicker: string; name: string; statement: string; html?: string; example?: string }
  /* Collapsible worked example. Rows are either a section label or one
   * step: who does it, the expression, the arithmetic, and the result. */
  | { type: "math"; title: string; summary?: string; open?: boolean; rows: MathRow[]; foot?: string }
  /* Hand-built SVG diagram (static or animated) — see Diagram.tsx. */
  | { type: "diagram"; name: DiagramKey; fig: string; caption?: string };

export type MathRow =
  | { sec: string }
  | { who?: string; expr: string; work?: string; val?: string; key?: boolean };

export type DiagramKey =
  | "offload"
  | "paint"
  | "mitm"
  | "signature"
  | "chain"
  | "handshake"
  | "triptych"
  | "ledger"
  | "runners"
  | "eventloop"
  | "guard"
  | "clock"
  | "lifecycle"
  | "lease"
  | "switch";

export type Marginalia = { label: string; html: string };

export type SchematicKey =
  | "tree"
  | "p2p"
  | "pipe"
  | "loop"
  | "cache"
  | "graph"
  | "ptr"
  | "tls"
  | "cron";

export type Post = {
  num: string; // zero-padded ledger number, newest = highest
  slug: string;
  kind: Kind;
  title: string;
  dek: string; // one/two-sentence subtitle, shown on row + article header
  date: string; // display form, e.g. "MAR 2026"
  isoDate: string; // machine date for <time> / OG
  year: string;
  readTime: number; // minutes
  tags: string[];
  schematic: SchematicKey; // ledger-row glyph (always present)
  heroImage?: { src?: string; alt: string; caption?: string }; // hero photo; falls back to `schematic` when absent
  heroDiagram?: { name: DiagramKey; caption?: string }; // animated hero diagram; takes precedence over heroImage
  projectRef?: string; // small meta line, e.g. "ts_git · npm 02_git"
  repo?: string; // source repository URL — surfaced as a GitHub link in the header
  crosspost?: { medium?: string; devto?: string };
  draft?: boolean;
  body: Block[];
  marginalia?: Marginalia[];
};

/* Roman numerals for TOC / h2 kickers (1-indexed). */
const RN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

/* Helper to build an h2 block with a stable id + roman numeral. */
function h2(index: number, id: string, text: string): Block {
  return { type: "h2", id, rn: RN[index], text };
}

/* Inline link to an external visualiser. Leave the URL empty and it renders
 * as a dashed "soon" placeholder instead of a dead link — fill it in later. */
function vis(url: string, text: string): string {
  return url
    ? `<a class="link" href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`
    : `<a class="link ph" aria-disabled="true" title="Link coming soon">${text}</a>`;
}

/* Visualiser links for the TLS piece — paste the URLs here when they're live. */
const TLS_LINKS = {
  diffieHellman: "https://tls-world.vercel.app/",
  eulerProof: "https://en.wikipedia.org/wiki/Euler%27s_theorem#Proofs",
  certChain: "https://tls-world.vercel.app/",
};

/* The triptych visualiser for the cron piece. */
const CRON_LINKS = {
  visualiser: "https://02-triptych-01.vercel.app/",
};

/* "Layer n" sub-heading for the cron piece. */
function layer(n: 0 | 1 | 2, text: string): Block {
  return { type: "h3", layer: n, text };
}

/* ═══════════════════════════════════════════════════════════════════
   The record
   ═══════════════════════════════════════════════════════════════════ */

export const posts: Post[] = [
  {
    num: "03",
    slug: "god-said-let-there-be-light-but-the-cron-didnt-run",
    kind: "ratio",
    title: "God said let there be light, but the cron didn't run",
    dek: "I lost my job… but then, did I ever have a job? What is a job? A triptych of cron, ticks, jobs, workers and threads, three layers at a time.",
    date: "NOV 2026",
    isoDate: "2026-11-29",
    year: "2026",
    readTime: 14,
    tags: ["cron", "bullmq", "os", "nodejs"],
    schematic: "cron",
    projectRef: "cron · tick · job · worker · thread",
    heroDiagram: {
      name: "triptych",
      caption: "The triptych: the clock rings, the job gets written down, a thread does the work. Lose any link and you lose a job.",
    },
    body: [
      {
        type: "p",
        html: "This article was born when I literally lost my job… in a queue (bad, bad pun as usual). But it led me down a rabbit hole of cron, workers, ticks and whatnot. So that the next time I lose a job, it doesn't cost me my actual job (:p).",
      },
      {
        type: "p",
        html: "The structure of this article was inspired by one of the most famous triptychs to ever exist, <em>The Garden of Earthly Delights</em> by Hieronymus Bosch. I have also made a visualiser for it that you should definitely check out if you don't want to bother with the article.",
      },
      {
        type: "p",
        html: `<strong>${vis(CRON_LINKS.visualiser, "PLEASE CHECK OUT THE VISUALISER")}. CHILD OF MY SWEAT AND TEARS AND LABOR.</strong>`,
      },
      {
        type: "p",
        html: "So for each topic we will go through three layers (like a triptych, which has three panels): <mark>layer 0 is the fundamental, physical layer of the concept, layer 1 is the abstraction that's commonly needed to build your own, and layer 2 is the code-level semantics that I could infer.</mark>",
      },

      h2(0, "s1", "Cron — the eternal clock"),
      layer(0, "a receptionist with a ledger"),
      {
        type: "p",
        html: "Cron is older than most of us and simpler than all of us. It's a daemon, <code class=\"inl\">crond</code>, that wakes up once a minute, reads every line of every crontab, compares the five little stars against the wall clock and, for every line that matches, starts a process. That's it. That's the whole job (sorry).",
      },
      {
        type: "p",
        html: "The easiest way I found to hold it in my head is <mark>a hotel receptionist with a ledger of wake-up calls</mark>. Every minute she looks at the clock, runs her finger down the ledger, and rings the rooms whose time has come. She doesn't care what happens after the phone rings. She doesn't know if you woke up. She'll ring again tomorrow.",
      },
      {
        type: "p",
        html: "An important thing to remember is that <mark>this receptionist has amnesia</mark>, i.e. it's a fire-and-forget sort of system. Lowkey like the current tech market.",
      },
      {
        type: "p",
        html: "To throw in a bit of technical jargon: it is a daemon (a background Unix process, that is) titled <code class=\"inl\">crond</code>. The limitation is that, at its best, it can wake up every minute, read every line of every crontab, compare the five little stars against the wall clock and, for every line that matches, start a process.",
      },
      {
        type: "diagram",
        name: "ledger",
        fig: "FIG. II",
        caption: "Every minute: read the ledger, compare it against the clock, spawn a process for every match, and forget. One minute is as fine as she gets.",
      },
      layer(1, "one process per ring, or one person doing everything"),
      { type: "p", html: "There are two very different ways to build “run this at 9am”." },
      {
        type: "defs",
        items: [
          {
            term: "crond",
            html: "The receptionist hires a runner per wake-up call. Each matching line becomes its own process. If that process crashes, only that process crashes. Nobody else in the hotel notices. <mark>Isolation for free, paid for with a process start every time.</mark>",
          },
          {
            term: "node",
            html: "One person does everything. A scheduler inside your Node app runs the callback inside the same process, on the same single JS thread that is also serving your HTTP requests. Cheap, fast, and if the callback blocks, everybody waits. If it throws badly enough, the whole hotel goes down with it.",
          },
        ],
      },
      {
        type: "diagram",
        name: "runners",
        fig: "FIG. III",
        caption: "crond gives every ring its own room; Node puts every ring on the same single thread that is serving your requests.",
      },
      {
        type: "p",
        html: "This is also a good time to refer to the Node event loop, which is what allows async operations in Node and lets <code class=\"inl\">setTimeout</code>s work like they do:",
      },
      {
        type: "defs",
        items: [
          { term: "timers", html: "Run callbacks whose time has come (this is where your cron callback lands)." },
          { term: "pending callbacks", html: "Some deferred system callbacks." },
          { term: "idle / prepare", html: "Internal housekeeping." },
          { term: "poll", html: "Wait for I/O: incoming requests, sockets." },
          { term: "check", html: "<code class=\"inl\">setImmediate</code> callbacks." },
          { term: "close", html: "Sockets and handles being closed." },
        ],
      },
      {
        type: "diagram",
        name: "eventloop",
        fig: "FIG. IV",
        caption: "One lap of the loop. Your timers run in the first phase; blocking work like fs, DNS, crypto and zlib is handed to libuv's pool of four threads.",
      },
      {
        type: "p",
        html: "A good idea to remember for Node is that <mark>cron in Node is <code class=\"inl\">setTimeout</code> and <code class=\"inl\">setInterval</code> with a fancy hood</mark>.",
      },
      layer(2, "the decorator, the re-arm and the guard"),
      { type: "p", html: "Now, this is how you actually implement this in code." },
      {
        type: "p",
        html: "In NestJS land, <code class=\"inl\">@Cron('0 9 * * *')</code> doesn't schedule anything by itself. It just sticks metadata on the method. On startup, the <code class=\"inl\">ScheduleExplorer</code> walks every provider, finds methods with that metadata, builds a <code class=\"inl\">CronJob</code> for each and puts them in a map via <code class=\"inl\">schedulerRegistry.addCronJob(name, job)</code>.",
      },
      {
        type: "p",
        html: "The <code class=\"inl\">CronJob</code> itself is almost disappointingly small: compute the next fire time, <code class=\"inl\">setTimeout(next - now)</code>, fire, compute the next one, set another timeout. <mark>A self re-arming <code class=\"inl\">setTimeout</code>.</mark> (Fun detail: <code class=\"inl\">setTimeout</code> can't wait longer than ~24.8 days, 2<sup>31</sup> − 1 ms, so long gaps are waited out in chunks.)",
      },
      {
        type: "code",
        cap: "what the decorator boils down to (roughly)",
        html: `<span class="k">@Cron</span>(<span class="s">'0 9 * * *'</span>)          <span class="c">// just metadata</span>
sendReport() { … }

<span class="c">// …which the CronJob turns into</span>
<span class="k">function</span> arm() {
  <span class="k">const</span> next = nextFireTime(<span class="s">'0 9 * * *'</span>);
  setTimeout(() =&gt; { sendReport(); arm(); }, next - Date.now());
}`,
      },
      {
        type: "p",
        html: "Now, an interesting problem with any such time-based process is <strong>idempotency</strong>. What if your replicas (copies of the same backend) don't have a way to tell whether some cron has already run or not?",
      },
      {
        type: "p",
        html: "This is where locks, especially Redis locks, come into play. <mark>An arbiter that keeps the childish, amnesiac nature of cron in place.</mark> We will come back to it later.",
      },
      {
        type: "diagram",
        name: "guard",
        fig: "FIG. V",
        caption: "Three replicas, one 9am. Everyone asks Redis for the same key with NX; exactly one gets an OK and runs. The winner keeps a heartbeat going, extending the key only while it still holds its own uuid.",
      },

      h2(1, "s2", "T-ick"),
      layer(0, "a crystal that never stops"),
      {
        type: "p",
        html: "Honestly, there is not much to tick, but it just went well with cron, so that's why it is here.",
      },
      {
        type: "p",
        html: "If cron is the receptionist, the tick is the thing that tells her what a minute is. And it's a rock. <mark>A tiny sliver of quartz on the motherboard</mark> that, when you put a voltage across it, vibrates at a very precise rate. Count the vibrations and you have time.",
      },
      { type: "p", html: "The rest of the clock, as I understood it:" },
      {
        type: "defs",
        items: [
          { term: "Tick", html: "The crystal's steady vibration, the one thing that defines how long a second is." },
          {
            term: "Count",
            html: "Two kinds of counter. A monotonic counter that only goes forward: fast to read, great for “how long did this take”. And a small battery-powered real-time clock that keeps the date while the machine is off: slow to read, used mostly at boot.",
          },
          {
            term: "Compare",
            html: "The OS writes a target number into the hardware: “wake me when the counter reaches X”. Each CPU core has its own, so an 8-core CPU is a hotel with 8 alarm clocks.",
          },
          {
            term: "Ring",
            html: "When the counter hits the target, the hardware raises an interrupt. The core stops what it's doing (finishing the current instruction first), handles the ring, and then carries on.",
          },
          {
            term: "Receptionist",
            html: "Someone has to remember all the alarms people asked for and only program the <em>next</em> one into the hardware. That's a data structure kept sorted by deadline, a min-heap, so the soonest alarm is always on top.",
          },
        ],
      },
      {
        type: "diagram",
        name: "clock",
        fig: "FIG. VI",
        caption: "Quartz ticks, the counter counts, and when it reaches the compare value the core gets a ring. Every alarm anyone asked for waits in a min-heap; only the soonest one is ever written into the hardware.",
      },
      {
        type: "p",
        html: "<mark>Everything in the rest of this article, every timeout, every retry, every “check again in 5 seconds”, is eventually one of these rings.</mark>",
      },
      layer(1, "one hardware alarm, a million software ones"),
      {
        type: "p",
        html: "There aren't a million hardware alarms. There's one per core. Everything else is software multiplexing onto it.",
      },
      {
        type: "p",
        html: "The OS keeps all pending timers in its own structures (Linux uses a timer wheel for the coarse ones and a red-black tree for the high-resolution ones), and <mark>only ever programs the nearest deadline into the compare register</mark>. When it rings, the kernel runs everything that's due, finds the next nearest deadline, and re-arms.",
      },
      {
        type: "p",
        html: "Old kernels ticked at a fixed rate whether anything was due or not (<code class=\"inl\">HZ</code>, 100–1000 times a second). Modern ones are mostly “tickless”: if nothing is due, don't wake the core up. Saves power, and it's why <mark>a timer is a request, not a promise</mark>.",
      },
      {
        type: "p",
        html: "Node does the same trick one level up. Your thousands of <code class=\"inl\">setTimeout</code>s don't become thousands of OS timers. libuv keeps them in a min-heap and asks the OS for one wait: “wake me at the earliest one”.",
      },
      layer(2, "what setTimeout actually is"),
      {
        type: "p",
        html: "In Node, <code class=\"inl\">setTimeout(fn, 100)</code> creates a timer object and files it in a list with every other timer that has the same duration (all the 100 ms timers share one list, in insertion order). The lists themselves sit in a priority queue ordered by their earliest expiry, and that whole structure is backed by a single libuv timer handle.",
      },
      {
        type: "p",
        html: "When the loop reaches the <strong>timers</strong> phase, it pops lists whose time has come and runs their callbacks in order. Then it re-arms the one libuv timer for whatever is next.",
      },
      { type: "p", html: "Which explains the things that confused me:" },
      {
        type: "ul",
        items: [
          "the delay is a <em>minimum</em>, not a schedule. If the one JS thread is busy, your callback waits its turn.",
          "<code class=\"inl\">setTimeout(fn, 0)</code> still waits for the timers phase (and is clamped to 1 ms).",
          "a cron callback that takes 10 seconds holds the whole loop, including every timer behind it.",
        ],
      },
      {
        type: "p",
        html: "And the uncomfortable conclusion: a tick's working memory lives in RAM, inside a process. When the process dies, the tick, the callback and everything it was holding die with it. <mark>Good for firing things. Useless for remembering them.</mark> Hence: jobs.",
      },

      h2(2, "s3", "Job — God's own"),
      layer(0, "Leviathan is no more"),
      {
        type: "p",
        html: "The problem with a tick is that it forgets. Whatever it was doing lives in memory and dies with the process. If you want to retry something, delay it, or survive a deploy, <mark>the work has to outlive the thing that started it</mark>.",
      },
      {
        type: "p",
        html: "So you write it down. A job is just that: the work, serialized into bytes, and put somewhere other processes can find it. Name, payload, how many attempts, when it was created, what happened.",
      },
      {
        type: "p",
        html: "In our case “somewhere” is Redis, and the shape it's written in is a <strong>hash</strong>: a flat bag of fields and values, basically an object or a dictionary in any other language. One hash per job.",
      },
      { type: "p", html: "That's the whole philosophical shift of this section." },
      { type: "pull", text: "A tick is an event. A job is a record." },
      { type: "p", html: "That's what I lost, and that's why I am writing this article." },
      layer(1, "Lord Redis"),
      {
        type: "p",
        html: "<mark>Redis isn't a queue.</mark> It's a server that holds data structures in memory and answers commands over TCP. A queue is something we build out of those structures:",
      },
      {
        type: "defs",
        items: [
          { term: "list", html: "An ordered line. Push on one end, pop from the other. That's your waiting room." },
          {
            term: "sorted set (zset)",
            html: "Members kept ordered by a number. Use a timestamp and you get “run later” (delayed jobs). Use a priority and you get “run first”.",
          },
          { term: "hash", html: "The job record itself." },
          { term: "stream", html: "An append-only log, good for “tell everyone what happened” (events)." },
        ],
      },
      {
        type: "p",
        html: "The other half is how we talk to it. A TCP port is just a number the server listens on. A <strong>socket</strong> is the object your program actually reads and writes. On Unix every socket is a file descriptor, a row in the process's table of open files. <mark>Every socket is a file.</mark> Which is why the limit on connections is mostly memory and how many open files the OS will let you have (<code class=\"inl\">ulimit -n</code>).",
      },
      {
        type: "p",
        html: "The catch: a queue needs moves that are atomic. “Take the job out of waiting <em>and</em> put it in active” can't be two commands, or a crash in between loses the job (hello). So <mark>the moves are written as Lua scripts, which Redis runs as one indivisible step</mark>.",
      },
      layer(2, "the किs that make a q"),
      {
        type: "p",
        html: "Adding a job in BullMQ is one Lua script: increment the queue's id counter to get a job id, write the job hash, push the id onto the wait list (or the delayed/prioritized zset), and append an “added” event to the events stream.",
      },
      {
        type: "p",
        html: "Everything lives under a prefix like <code class=\"inl\">bull:&lt;queue&gt;:</code>. The ones I tried to remember with a mnemonic and failed:",
      },
      {
        type: "table",
        head: ["key", "type", "what it's for"],
        rows: [
          ["<code>id</code>", "string", "counter, <code>INCR</code>ed to mint job ids"],
          ["<code>&lt;jobId&gt;</code>", "hash", "the job record: name, data, opts, attempts, timestamps, result or error"],
          ["<code>wait</code>", "list", "jobs ready to be picked up"],
          ["<code>prioritized</code>", "zset", "ready jobs ordered by priority"],
          ["<code>delayed</code>", "zset", "jobs waiting for their time, scored by timestamp"],
          ["<code>marker</code>", "zset", "a nudge for idle workers: “there's something to do”"],
          ["<code>active</code>", "list", "jobs a worker has claimed"],
          ["<code>&lt;jobId&gt;:lock</code>", "string", "the lease on an active job (token + expiry)"],
          ["<code>stalled</code>", "set", "active jobs suspected of being orphaned"],
          ["<code>stalled-check</code>", "string", "makes sure only one worker runs the stall check per interval"],
          ["<code>completed</code> / <code>failed</code>", "zset", "finished jobs, scored by finish time"],
          ["<code>meta</code>", "hash", "queue settings (paused, concurrency, etc.)"],
          ["<code>events</code>", "stream", "the log of everything that happened"],
        ],
      },
      {
        type: "diagram",
        name: "lifecycle",
        fig: "FIG. VII",
        caption: "The table, drawn as a life: minted, written, waiting, claimed and leased, maybe suspected, finally finished. Every move is one Lua script.",
      },
      {
        type: "p",
        html: "Read the table top to bottom and you can see a job's whole life: <mark>minted, written, waiting, claimed, leased, maybe suspected, finally finished</mark>. The next question is who does the claiming.",
      },

      h2(3, "s4", "Worker — Mazdoor"),
      layer(0, "erryone has to work"),
      {
        type: "p",
        html: "What I eventually understood about workers is that there's nothing special inside one. <mark>A worker is a process (or a thread) running a loop: take a job, do it, report back, take the next one.</mark> The name comes from what it does, not from what it is.",
      },
      {
        type: "p",
        html: "The interesting part isn't the work. It's the handshake: how a worker takes a job without two workers taking the same one, and how the system notices when a worker dies holding a job.",
      },
      layer(1, "wrker wrkng"),
      {
        type: "defs",
        items: [
          {
            term: "Claim",
            html: "Moving the job from <code class=\"inl\">wait</code> to <code class=\"inl\">active</code>. It happens inside a Lua script, as one atomic move, so two workers can never claim the same job. (This is the “ladd or something” from my notes; it's a list move, <code class=\"inl\">RPOPLPUSH</code>, inside the script.)",
          },
          {
            term: "Lease",
            html: "A claim alone isn't enough, because a worker can die mid-job and the job would sit in <code class=\"inl\">active</code> forever. So the worker also takes a lease: a lock key with a random token and an expiry (30 s by default). While it works, it keeps renewing the lease (by default every 15 s, half the duration).",
          },
          {
            term: "Stall check",
            html: "The other side of the lease. Every so often (30 s by default) one worker looks at <code class=\"inl\">active</code> for jobs whose lease has expired. Those are orphans: their worker crashed or froze. They get moved back to <code class=\"inl\">wait</code> to be tried again, and if a job stalls too many times (more than once, by default), it's marked failed instead.",
          },
        ],
      },
      {
        type: "diagram",
        name: "lease",
        fig: "FIG. VIII",
        caption: "Worker A renews its lease every 15 s, then dies. Nobody renews; the lease runs out; the next stall check finds the orphan and puts it back in wait for worker B.",
      },
      {
        type: "p",
        html: "So BullMQ has <mark>two background jobs running inside every worker: the one renewing its own leases, and the one looking for everybody else's dead ones</mark>.",
      },
      layer(2, "what the Worker class actually does"),
      {
        type: "p",
        html: "An idle worker doesn't poll in a busy loop. It blocks on Redis (<code class=\"inl\">BZPOPMIN</code> on the <code class=\"inl\">marker</code> key) until something tells it there's work. Then it runs the move-to-active script, which hands back the job and sets the lock in the same atomic step.",
      },
      {
        type: "p",
        html: "It runs your processor function. When that resolves or throws, the move-to-finished script puts the job in <code class=\"inl\">completed</code> or <code class=\"inl\">failed</code> (or back to <code class=\"inl\">delayed</code> for a retry with backoff), releases the lock, writes an event, and, in the same call, tries to fetch the next job so the worker doesn't have to go back to sleep first.",
      },
      {
        type: "p",
        html: "<code class=\"inl\">concurrency: 10</code> does <em>not</em> mean 10 threads. <mark>It means the same single JS thread juggles up to 10 jobs at once</mark>, which is great when they're mostly waiting on I/O and useless when they're burning CPU.",
      },
      {
        type: "p",
        html: "For CPU-heavy work you give BullMQ a file path instead of a function, and it runs the processor in a separate process, or a worker thread with <code class=\"inl\">useWorkerThreads</code>. Which brings us to the question I kept avoiding: what <em>is</em> a thread?",
      },

      h2(4, "s5", "Thread — ties everything up"),
      layer(0, "a bookmark in the instructions"),
      {
        type: "p",
        html: "A CPU core does one thing, forever: run the instruction at the current address, then move to the next one. It has no idea what a program, a job or a worker is.",
      },
      { type: "p", html: "A thread is a <strong>saved state</strong> that lets that work be paused and picked up later:" },
      {
        type: "defs",
        items: [
          { term: "where I am", html: "The address of the next instruction." },
          { term: "what I was holding", html: "The handful of registers with working values in them." },
          { term: "how I got here", html: "A stack of function calls, each with its local variables." },
        ],
      },
      {
        type: "p",
        html: "So <mark>a thread is the registers, its own stack, and a record at the OS level</mark>. At any instant, one core is running exactly one of them. (Hyper-threading muddies this a little: one physical core presents itself as two, interleaving two threads' instructions.)",
      },
      {
        type: "p",
        html: "Every other “running at the same time” is an illusion made of switching. And what triggers the switch is the first thing in this article: a tick. The timer rings, the core stops, and the OS decides whether someone else should have a turn.",
      },
      layer(1, "the scheduler and the difference from a process"),
      {
        type: "p",
        html: "A context switch: the ring arrives, the kernel saves the current thread's registers into its record, picks the next thread to run, loads <em>its</em> registers and stack pointer, and returns. The core carries on as if nothing happened, except it's now someone else's story.",
      },
      {
        type: "diagram",
        name: "switch",
        fig: "FIG. IX",
        caption: "A context switch in three moves: save A's registers into A's record, pick B, load B's registers. The core never knows it changed stories.",
      },
      {
        type: "p",
        html: "The difference between a thread and a process is what's shared. A process is an address space plus resources (memory, open files, sockets). <mark>Threads are multiple bookmarks inside the same process</mark>: same memory, same open files, separate stacks and registers.",
      },
      {
        type: "p",
        html: "That's what makes threads cheap to talk between, and dangerous: two of them can write to the same memory at once. A process can't corrupt another process's memory; a thread can corrupt its sibling's.",
      },
      {
        type: "p",
        html: "Node's answer is to hide almost all of this: your code runs on one thread, the libuv pool does blocking work on 4 others, and you only meet threads directly when you ask for them.",
      },
      layer(2, "asking for one"),
      {
        type: "p",
        html: "On Linux there's barely a difference underneath: a thread is a task created by <code class=\"inl\">clone()</code> with flags that say “share my memory, my open files, my signal handlers” (<code class=\"inl\">CLONE_VM</code>, <code class=\"inl\">CLONE_FILES</code>, <code class=\"inl\">CLONE_SIGHAND</code>, <code class=\"inl\">CLONE_THREAD</code>). A process is the same call with less shared. <code class=\"inl\">pthread_create</code> is a thin wrapper over that.",
      },
      {
        type: "p",
        html: "In Node, <code class=\"inl\">new Worker('./file.js')</code> from <code class=\"inl\">worker_threads</code> gives you a real OS thread, but with its own V8 isolate and its own event loop, so it doesn't share your JS objects. You talk to it with <code class=\"inl\">postMessage</code> (values are copied), or, if you really want shared memory, a <code class=\"inl\">SharedArrayBuffer</code> plus <code class=\"inl\">Atomics</code> to keep the two threads from stepping on each other.",
      },
      {
        type: "p",
        html: "And that closes the loop. The quartz rings, the kernel switches threads, the event loop's timer fires, cron's guard takes its lock, the job gets written down, the worker leases it, and somewhere a thread actually runs the instructions. <mark>Lose any link and you lose a job.</mark> I would know.",
      },

      h2(5, "s6", "On the idea of a triptych"),
      {
        type: "p",
        html: "On a random Tuesday, while watching Claude take my employment idea, I got the idea of tying the two worlds together: a triptych made of technical topics. Moreover, I wanted to experiment with more immersive UI designs and push the limits of what can be achieved in a web browser.",
      },
      {
        type: "p",
        html: "I designed every triptych, with each panel conveying a layer of meaning, and from there on the religious, cathedral-esque theme came into existence.",
      },
      {
        type: "p",
        html: `<strong>${vis(CRON_LINKS.visualiser, "DO PLEASE CHECK IT OUT")}.</strong>`,
      },
      {
        type: "p",
        html: "I would request you to spend some time with each panel. As usual, below are the sketches. Onto the next one :)",
      },
      {
        type: "gallery",
        mono: true,
        caption: "From the notebook — the idea of descent, designing the triptychs, the panel ideas, how one would move through them, and the BullMQ notes underneath it all.",
        images: [
          { src: "/scripta/cron/sketch-1.jpg", alt: "Notebook page: 'the idea of descent would be apt', 'God said let there be light and there was cron', and a sketch of a cubic structure for the triptych." },
          { src: "/scripta/cron/sketch-2.jpg", alt: "Notebook page: 'what to do? the eternal question', designing the triptychs (paradise, life/earth, hell/purgatory), and first panel ideas for cron, tick and job — a crystal, chronos time, the story of Job." },
          { src: "/scripta/cron/sketch-3.jpg", alt: "Notebook page of panel layouts: Job (biblical, everyday job, stripped of boundary), Worker (saints in the temple, worker drugs soma asleep), and Thread (cosmic thread, the original designer, garden of earthly things)." },
          { src: "/scripta/cron/sketch-4.jpg", alt: "Notebook page: 'how will one interact with the triptych' — a painting in motion, from the creation of the world descending progressively murkier; cron, tick, job, worker, thread." },
          { src: "/scripta/cron/sketch-5.jpg", alt: "Notebook page on BullMQ's two workers — stall check every 30 seconds and lock renewal for its own job — zsets, and the list of keys that make a queue." },
          { src: "/scripta/cron/sketch-6.jpg", alt: "Notebook page: serializing a job byte by byte, the Redis keyspace (bull:email-queue:jobid as a hash), and an atomic list move from wait to active." },
        ],
      },
    ],
  },
  {
    num: "02",
    slug: "tls-offloading-by-a-dummy",
    kind: "ratio",
    title: "TLS offloading by a dummy",
    dek: "An LB is a lifeboat for requests. But before it can steer them anywhere, it has to speak their language — a dummy's tour of Diffie–Hellman, RSA, and certificates, i.e. how the S in HTTPS actually works.",
    date: "SEP 2026",
    isoDate: "2026-09-25",
    year: "2026",
    readTime: 7,
    tags: ["tls", "openstack", "cryptography"],
    schematic: "tls",
    projectRef: "Octavia · TLS offloading",
    heroDiagram: {
      name: "offload",
      caption: "TLS offloading — encryption ends at the lifeboat; the members behind it only ever see plain HTTP.",
    },
    body: [
      h2(0, "s1", "LB stands for Life Boat"),
      {
        type: "p",
        html: "I mean, ofc not literally (duh). But I often like to imagine an LB as a <strong>lifeboat for my requests</strong>: to which island (i.e. server) it should be directed, whether the weather is stormy or not (health monitors), or if there is no island left after all (bad gateway).",
      },
      {
        type: "p",
        html: "In a nutshell, a load balancer balances load (genius). But there are some terms to keep in mind that helped me sound educated enough :p. They are as follows:",
      },
      {
        type: "defs",
        items: [
          { term: "Octavia", html: "Used for providing the load-balancing service." },
          { term: "Barbican", html: "Stores secrets, i.e. keys." },
          { term: "Neutron", html: "The networking service from OpenStack. Responsible for subnets and security groups." },
          { term: "Amphora", html: "Octavia's default way of implementing a load balancer. It boots a small VM running HAProxy." },
          { term: "Keystone", html: "Identity / auth token service." },
        ],
      },
      {
        type: "p",
        html: "A good thing to keep in mind is that <mark>a load balancer is a specific function that a proxy can perform. A reverse proxy is a role.</mark>",
      },
      {
        type: "p",
        html: "Now, these are mostly jargon. But then, jargon sells. The key idea that I kept in mind while building TLS offloading is that <mark>the LB is a lifeboat with desperate requests on it, trying to reach their server</mark>.",
      },
      { type: "pull", text: "Now the question was: how would my lifeboat know where to lead these requests?" },

      h2(1, "s2", "If you know, you know"),
      {
        type: "p",
        html: `Before we actually get into TLS offloading, we need to understand a very pretty idea: the <strong>Diffie–Hellman</strong> algo. I have created a visualisation for it that you can find ${vis(TLS_LINKS.diffieHellman, "here")}. It has some really beautiful mathematics that allows us to <mark>telepathically agree on a key</mark>. A basic version of it is here:`,
      },
      {
        type: "diagram",
        name: "paint",
        fig: "FIG. II",
        caption: "Diffie–Hellman as paint: mixing is easy, un-mixing is not — so both sides end up with the same colour, and it never once crossed the wire.",
      },
      {
        type: "math",
        title: "The maths, gently",
        summary: "p = 23, g = 5 — two strangers, one secret",
        rows: [
          { sec: "public · everyone sees this" },
          { who: "both", expr: "<i>p</i> = 23, <i>g</i> = 5", work: "a prime, and a base" },
          { sec: "private · never leaves home" },
          { who: "alice", expr: "picks <i>a</i> = 4" },
          { who: "bob", expr: "picks <i>b</i> = 3" },
          { sec: "exchange · sent in the open" },
          { who: "alice", expr: "<i>A</i> = <i>g</i><sup><i>a</i></sup> mod <i>p</i>", work: "5<sup>4</sup> mod 23 = 625 mod 23", val: "4" },
          { who: "bob", expr: "<i>B</i> = <i>g</i><sup><i>b</i></sup> mod <i>p</i>", work: "5<sup>3</sup> mod 23 = 125 mod 23", val: "10" },
          { sec: "shared secret · computed, never sent" },
          { who: "alice", expr: "<i>s</i> = <i>B</i><sup><i>a</i></sup> mod <i>p</i>", work: "10<sup>4</sup> mod 23 = 10000 mod 23", val: "18", key: true },
          { who: "bob", expr: "<i>s</i> = <i>A</i><sup><i>b</i></sup> mod <i>p</i>", work: "4<sup>3</sup> mod 23 = 64 mod 23", val: "18", key: true },
        ],
        foot: "Why they match: <i>B</i><sup><i>a</i></sup> = (<i>g</i><sup><i>b</i></sup>)<sup><i>a</i></sup> = <i>g</i><sup><i>ab</i></sup> = (<i>g</i><sup><i>a</i></sup>)<sup><i>b</i></sup> = <i>A</i><sup><i>b</i></sup> (mod <i>p</i>). An eavesdropper sees <i>p</i>, <i>g</i>, <i>A</i> and <i>B</i> — getting <i>s</i> means digging <i>a</i> or <i>b</i> back out (the discrete log problem). Trivial for 23. Hopeless for a 2048-bit <i>p</i>.",
      },
      {
        type: "p",
        html: "The key idea to keep in mind is that <mark>Diffie–Hellman solves the problem of encrypting data, and not identity</mark>. A person in the middle (called the <strong>man in the middle</strong>) can impersonate the server you are talking to. And just like any other situationship, there is no way to know what you mean to the person :p",
      },
      {
        type: "diagram",
        name: "mitm",
        fig: "FIG. III",
        caption: "DH will happily complete two handshakes — one with you, one with the server. It hands you a secret, not a name.",
      },

      h2(2, "s3", "RSA: Real Shit Algorithm"),
      {
        type: "p",
        html: "One of the most gratifying experiences I had was learning about the RSA algorithm (and no, its full form is not Real Shit. It's Rivest–Shamir–Adleman). It's an <strong>asymmetric</strong> encryption algorithm that allows our browser to verify the certificate and the certificate chain, and <mark>ultimately solves the problem of identity</mark>.",
      },
      { type: "p", html: "RSA relies on a very beautiful theorem by Euler:" },
      {
        type: "theorem",
        kicker: "Theorem",
        name: "Euler's theorem",
        statement: "if gcd(<i>m</i>, <i>n</i>) = 1, then <i>m</i><sup>φ(<i>n</i>)</sup> ≡ 1 (mod <i>n</i>)",
        html: "φ(<i>n</i>) counts the numbers below <i>n</i> that share no factor with it. For an <i>n</i> = <i>p</i>·<i>q</i> built from two primes, that's simply (<i>p</i> − 1)(<i>q</i> − 1).",
        example: "n = 10 → φ(10) = 4 {1, 3, 7, 9} → 3<sup>4</sup> = 81 = 8·10 + 1 ≡ 1 (mod 10)",
      },
      {
        type: "p",
        html: `You can check out the proof ${vis(TLS_LINKS.eulerProof, "here")}. But this very idea — <mark>being able to decrypt a hash signed by a private key, and then individually compare and verify the hash</mark> — is the very foundation of TLS.`,
      },
      {
        type: "diagram",
        name: "signature",
        fig: "FIG. IV",
        caption: "Hash it, sign the hash with the private key — and anyone holding the public key can check the two hashes match.",
      },
      { type: "p", html: "I have added a simple derivation of how RSA works below." },
      {
        type: "math",
        title: "RSA, derived with tiny numbers",
        summary: "p = 3, q = 11 — keys, encrypt, decrypt, sign",
        rows: [
          { sec: "1 · make the keys" },
          { who: "pick", expr: "<i>p</i> = 3, <i>q</i> = 11", work: "two primes — kept secret" },
          { expr: "<i>n</i> = <i>pq</i>", work: "public", val: "33" },
          { expr: "φ(<i>n</i>) = (<i>p</i> − 1)(<i>q</i> − 1)", work: "= <i>pq</i> − <i>p</i> − <i>q</i> + 1 = 2 · 10", val: "20" },
          { who: "public", expr: "<i>e</i>: 1 &lt; <i>e</i> &lt; φ(<i>n</i>), gcd(<i>e</i>, φ(<i>n</i>)) = 1", work: "shares no factor with 20", val: "7" },
          { who: "private", expr: "<i>d</i>: <i>e</i>·<i>d</i> ≡ 1 (mod φ(<i>n</i>))", work: "7 · 3 = 21 = 20 + 1", val: "3" },
          { sec: "2 · encrypt & decrypt" },
          { who: "encrypt", expr: "<i>c</i> = <i>m</i><sup><i>e</i></sup> mod <i>n</i>", work: "<i>m</i> = 4 → 4<sup>7</sup> mod 33 = 16384 mod 33", val: "16" },
          { who: "decrypt", expr: "<i>m</i> = <i>c</i><sup><i>d</i></sup> mod <i>n</i>", work: "16<sup>3</sup> mod 33 = 4096 mod 33", val: "4 ✓", key: true },
          { sec: "3 · why it works" },
          { expr: "<i>c</i><sup><i>d</i></sup> = (<i>m</i><sup><i>e</i></sup>)<sup><i>d</i></sup> = <i>m</i><sup><i>ed</i></sup>" },
          { expr: "<i>ed</i> = 1 + <i>k</i>·φ(<i>n</i>)", work: "that's exactly how <i>d</i> was picked" },
          { expr: "<i>m</i><sup><i>ed</i></sup> = <i>m</i> · (<i>m</i><sup>φ(<i>n</i>)</sup>)<sup><i>k</i></sup> ≡ <i>m</i> · 1<sup><i>k</i></sup> = <i>m</i> (mod <i>n</i>)", work: "Euler: <i>m</i><sup>φ(<i>n</i>)</sup> ≡ 1", key: true },
          { sec: "4 · flip it around → a signature" },
          { who: "sign", expr: "sig = <i>h</i><sup><i>d</i></sup> mod <i>n</i>", work: "hash <i>h</i> = 5 → 5<sup>3</sup> mod 33 = 125 mod 33 · only the private key can", val: "26" },
          { who: "verify", expr: "sig<sup><i>e</i></sup> mod <i>n</i>", work: "26<sup>7</sup> mod 33 · anyone with the public key can", val: "5 = h ✓", key: true },
        ],
        foot: "Toy numbers, obviously — real keys use primes hundreds of digits long, which is what makes factoring <i>n</i> back into <i>p</i> and <i>q</i> hopeless. (Strictly, Euler needs gcd(<i>m</i>, <i>n</i>) = 1; the result holds for every <i>m</i> anyway — that bit's in the proof.)",
      },

      h2(3, "s4", "Give me a certificate"),
      {
        type: "p",
        html: "I think I deserve a certificate for writing this article and making the visualiser, if I'm being honest. And so thinks every domain on the internet. Think of a certificate as your Aadhaar card. And you only trust an Aadhaar card because it is signed by the Government of India (or whoever signs that white plastic). CA certs work the same way: <mark>a chain of trust and validity which, if broken at any point, is easily detectable</mark> (due to our beloved RSA), and moreover prevents the man-in-the-middle attack (and situationships and identity crises).",
      },
      {
        type: "p",
        html: `For a better visualisation of the chain, you can visit ${vis(TLS_LINKS.certChain, "my visualiser")} (cool stuff onli).`,
      },
      {
        type: "diagram",
        name: "chain",
        fig: "FIG. V",
        caption: "Checking starts from the bottom up — each signature is verified with its issuer's public key, until you reach a root your browser already trusts.",
      },

      h2(4, "s5", "The final rescue"),
      {
        type: "p",
        html: "Once the TLS handshake is done and the DH keys are exchanged, our humans (requests) are able to talk to the lifeboat (LB) and can inform it where they want to be headed. <mark>Finally, they have a common language</mark>, and voila — my requests are saved.",
      },
      {
        type: "diagram",
        name: "handshake",
        fig: "FIG. VI",
        caption: "One round trip of handshake; after that the LB decrypts, picks a member, and forwards plain HTTP. That's the offloading.",
      },
      {
        type: "p",
        html: "Honestly, it was one of the more interesting pieces of work that I had the fortune of implementing, and more importantly, I got a much deeper understanding of <mark>how the S in HTTPS actually works</mark>. Super fun stuff. I highly recommend you check it out and play around with it on your own.",
      },

      h2(5, "s6", "Scratchpad"),
      {
        type: "p",
        html: "As usual with anything I make, a lot of pages were filled with ideation, proofs, and wrapping my head around stuff. A couple of pages from that.",
      },
      {
        type: "gallery",
        mono: true,
        caption: "From the notebook — the outline, paint mixing, Diffie–Hellman, the RSA derivation, and the certificate chain.",
        images: [
          { src: "/scripta/tls/scratch-1.jpg", alt: "Notebook outline for this article: LB as a lifeboat, if you know you know, why I don't have a certificate, RSA, my guides, photos." },
          { src: "/scripta/tls/scratch-2.jpg", alt: "Paint-mixing sketch of the encryption technique (B+Y, Y+O, Y+O+B) and the Diffie–Hellman public values g^a mod p and g^b mod p." },
          { src: "/scripta/tls/scratch-3.jpg", alt: "Working out the Diffie–Hellman shared secret, then the RSA setup: n = pq, φ(n) = (p−1)(q−1), e = 17, ed ≡ 1 mod φ(n)." },
          { src: "/scripta/tls/scratch-4.jpg", alt: "The RSA derivation: C = M^e mod n, M = C^d mod n, and φ(n) expanded as pq − p − q + 1." },
          { src: "/scripta/tls/scratch-5.jpg", alt: "A GitHub certificate as data plus a signature made with the CA's private key, the root CA, and 'check starts from bottom up'." },
        ],
      },
    ],
  },
  {
    num: "01",
    slug: "ptr-a-pointer-to-your-cursor-indulgence",
    kind: "fabrica",
    title: "*ptr — a pointer to your Cursor indulgence",
    dek: "Cursor hid the one number that kept me honest — my dollar usage. So I built a little creature that lives on it, and dies if I overspend.",
    date: "AUG 2026",
    isoDate: "2026-08-13",
    year: "2026",
    readTime: 5,
    tags: ["cursor", "llm", "browser-extension"],
    schematic: "ptr",
    projectRef: "*ptr · cursor extension",
    repo: "https://github.com/02-davinci-01/_ptr",
    heroImage: {
      src: "/scripta/ptr/moods.png",
      alt: "*ptr in its seven moods — chill, happy, mid, sad, angry, sick, and the null-ptr dead state, each mapped to a budget ratio.",
      caption: "Budget ratio in, mood out — from chill (B-)) all the way down to the null-ptr ghost.",
    },
    body: [
      h2(0, "s1", "Premise"),
      {
        type: "p",
        html: "A long time ago (a month ago, that is), I was tasked with delivering a gargantuan task (to create a replica of AWS Lambda) in the mere span of 14 days. And, just like any rational person, I cranked the model up to the Anthropic family and began. My struggles and plight while building the new module deserve another article (hopefully soon enough), but I was confronted by a much more sinister and sneakier problem — my Cursor usage.",
      },
      h2(1, "s2", "The Cursor curse"),
      {
        type: "p",
        html: "Ever since the advancement of AI models, agentic coding has been the norm. And I'm no godlike entity to write code by hand. But with agentic coding comes the API cost. Now, up until a few months prior, Cursor's usage tab (in the enterprise team plan) — like a good, reasonable service — showcased my general liability score to the company, i.e. my dollar usage. And that kept me reasonably in check and let me plan accordingly. But due to some wicked, ill-thought sorcery, the very arbiter keeping me in check was stripped of the one entity that made me reconsider my career choices — the dollar usage I burn through. All I was left with was the % API usage and % plan usage. Which, granted, are data in and of themselves, but not as clear nor as fearsome to look at. For what good is a 100% API stat if I can still run the best models seamlessly? (I was burning through the team pool.)",
      },
      h2(2, "s3", "The exorcism and aftermath"),
      {
        type: "p",
        html: "The amount of dollars consumed by each team member was showcased only to the TLs and managers, which meant multiple reminders from their end that I'm costing the company way more than my utility (ouch). Then I regained my lost IQ points through a miracle of God and realised that all my agentic workflows were using MAX mode by default, due to a misconfigured md file 😃😃. I fixed it and — voila! — I was no longer a credit-burning machine. But the very experience instilled a need for some form of monetary monitoring (intended alliteration) for my overall Cursor usage. And that's how *ptr (pointer, that is) was born.",
      },
      h2(3, "s4", "*ptr"),
      {
        type: "p",
        html: "I made pointer to solve the two problems that I had with Cursor: I couldn't see my dollar usage, and the usage page itself was unappealing (just like seeing your bank balance towards the end of the month).",
      },
      {
        type: "image",
        src: "/scripta/ptr/dashboard.jpg",
        alt: "The *ptr dashboard showing dollar usage against a monthly budget, first- vs third-party split, an end-of-month projection, and a weekly spend chart.",
        label: "*ptr dashboard — usage, projection, budget",
        caption: "The numbers Cursor stopped showing — dollar usage, an end-of-month projection, and your budget goal.",
      },
      {
        type: "p",
        html: "*ptr works on a simple mechanism, really. It just uses the data that Cursor was already sending over its network (but which somehow the UI was too shy to show), and uses the stored application cookie in your browser to access it. Along with that, it has projection and budget-setting capabilities — i.e. if you want to be more economical and less of a liability to a company, you can set a budget and track the projected end of the month.",
      },
      {
        type: "p",
        html: "The only downside is the refreshing of the token in case of logout — although that can be solved by hitting the cURL with your creds, but then it kind of falters for Google sign-in.",
      },
      {
        type: "p",
        html: "To make the data less jarring, I made my own little entity, *ptr (a bad pun on cursor, honestly). You can pet him, and his mood changes depending on your discipline. As you indulge, he suffers, and finally dies if you exceed the budget — how poetic.",
      },
      {
        type: "image",
        src: "/scripta/ptr/nullptr.jpg",
        alt: 'The null-ptr dead state — *ptr faded into smoke with a calm little smile, a speech bubble reading "I am a null ptr :P".',
        label: "the null-ptr (dead) state",
        caption: 'Overshoot the budget and *ptr goes null — fading into smoke with an eerie little smile: "I am a null ptr :P".',
      },
      {
        type: "p",
        html: "That's really pretty much the reason for making this little extension. I have <a class=\"link\" href=\"https://github.com/02-davinci-01/_ptr\" target=\"_blank\" rel=\"noopener noreferrer\">uploaded the binary and the relevant JS on GitHub</a>, so perhaps you can extend it and make your own.",
      },
      {
        type: "p",
        html: "Have fun with *ptr, and try not to get him killed :p",
      },
      h2(4, "s5", "From the sketchbook"),
      {
        type: "p",
        html: "Before any of it was code, *ptr was just a face I kept redrawing in the margins — figuring out whether he needed a mouth, how he should die, and which budget ratio mapped to which mood.",
      },
      {
        type: "gallery",
        caption: "Early *ptr — deciding on a face, a ghost, and the chill → happy → sick → dead → null-ptr ladder.",
        images: [
          { src: "/scripta/ptr/sketch-1.jpg", alt: "Notebook sketches of *ptr's triangular body and first face iterations." },
          { src: "/scripta/ptr/sketch-2.jpg", alt: "Sketches exploring *ptr as a ghost and whether it needs a mouth or expresses through eyes." },
          { src: "/scripta/ptr/sketch-3.jpg", alt: "The mood-ladder sketch: chill → happy → mid → angry → sick → dead → null ptr, 'a pointer to your cursor indulgence'." },
        ],
      },
    ],
  },
];

/* ═══════════════════════════════════════════════════════════════════
   Query helpers
   ═══════════════════════════════════════════════════════════════════ */

const isPublished = (p: Post) => !p.draft || process.env.NODE_ENV !== "production";

/** All published posts, newest first (highest num). */
export function getAllPosts(): Post[] {
  return posts
    .filter(isPublished)
    .slice()
    .sort((a, b) => Number(b.num) - Number(a.num));
}

export function getPostBySlug(slug: string): Post | null {
  const p = posts.find((x) => x.slug === slug);
  if (!p || !isPublished(p)) return null;
  return p;
}

/** Prev = older, next = newer — matches reading order in the ledger. */
export function getAdjacentPosts(slug: string): { prev: Post | null; next: Post | null } {
  const all = getAllPosts();
  const i = all.findIndex((p) => p.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return { prev: all[i + 1] ?? null, next: all[i - 1] ?? null };
}

/** Distinct years present, newest first — for the year filter chips. */
export function getYears(): string[] {
  return Array.from(new Set(getAllPosts().map((p) => p.year))).sort((a, b) => Number(b) - Number(a));
}

/** TOC entries (h2 blocks) for an article. */
export function getToc(post: Post): { id: string; rn: string; text: string }[] {
  return post.body
    .filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2")
    .map(({ id, rn, text }) => ({ id, rn, text }));
}
