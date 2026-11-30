import type { CSSProperties, ReactNode } from "react";

/* ═══════════════════════════════════════════════════════════════════
   Figures — hand-drawn SVG diagrams for Scripta articles.
   Drawn narrow-first (~340 user units wide) so the text stays legible
   on a phone; the wrapper caps their width on desktop.

   Motion vocabulary (styles in scripta.css, driven by Diagram.tsx):
     .rv  fades/rises in at --d once the figure is on screen
     .pop scales in at --d
     .mv  is drawn at its FINAL spot and travels in from (-dx, -dy),
          so with motion off it simply sits where it ends up
     .pk  looping traffic (hero only)
   ═══════════════════════════════════════════════════════════════════ */

type Vars = CSSProperties & Record<`--${string}`, string>;

const r2 = (n: number) => Math.round(n * 100) / 100;

function R({ at, pop, children }: { at: number; pop?: boolean; children: ReactNode }) {
  return (
    <g className={pop ? "pop" : "rv"} style={{ "--d": `${at}s` } as Vars}>
      {children}
    </g>
  );
}

function Mv({
  at,
  dx = 0,
  dy = 0,
  dur = 1.2,
  linear,
  children,
}: {
  at: number;
  dx?: number;
  dy?: number;
  dur?: number;
  linear?: boolean;
  children: ReactNode;
}) {
  const style: Vars = { "--d": `${at}s`, "--dx": `${dx}px`, "--dy": `${dy}px`, "--dur": `${dur}s` };
  if (linear) style["--ease"] = "linear";
  return (
    <g className="mv" style={style}>
      {children}
    </g>
  );
}

/* text — c: t (body) · s (small/faint) · k (kicker caps) · h (heading) · a (accent) · i (inverse)
 *        g (gilt — time, the clock) · ok (sage — healthy, done) · bad (terracotta — crashed, failed) */
function T({
  x,
  y,
  c = "t",
  a = "middle",
  children,
}: {
  x: number;
  y: number;
  c?: "t" | "s" | "k" | "h" | "a" | "i" | "g" | "ok" | "bad";
  a?: "start" | "middle" | "end";
  children: ReactNode;
}) {
  return (
    <text x={x} y={y} className={`dg-${c}`} textAnchor={a}>
      {c === "k" && typeof children === "string" ? children.toUpperCase() : children}
    </text>
  );
}

/* superscript that returns to the baseline for whatever follows it */
function Sup({ children }: { children: ReactNode }) {
  return (
    <>
      <tspan dy={-4} className="dg-sup">
        {children}
      </tspan>
      <tspan dy={4}>{"\u200a"}</tspan>
    </>
  );
}

function Ar({
  x1,
  y1,
  x2,
  y2,
  dash,
  strong,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dash?: boolean;
  strong?: boolean;
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const L = 6;
  const W = 3.2;
  const bx = x2 - L * Math.cos(ang);
  const by = y2 - L * Math.sin(ang);
  const px = -Math.sin(ang) * W;
  const py = Math.cos(ang) * W;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={r2(bx)}
        y2={r2(by)}
        className={dash ? "dg-dash" : strong ? "dg-ln dg-strong" : "dg-ln"}
      />
      <path
        d={`M${x2} ${y2} L${r2(bx + px)} ${r2(by + py)} L${r2(bx - px)} ${r2(by - py)} Z`}
        className="dg-head"
      />
    </g>
  );
}

type Tone = "gilt" | "sage" | "rose";

function Box({
  x,
  y,
  w,
  h,
  soft,
  danger,
  tone,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  soft?: boolean;
  danger?: boolean;
  tone?: Tone;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={2}
      className={danger ? "dg-box dg-danger" : tone ? `dg-box dg-${tone}` : soft ? "dg-box dg-soft" : "dg-box"}
    />
  );
}

/* padlock, body centred on (x, y) */
function Lock({ x, y, open, filled }: { x: number; y: number; open?: boolean; filled?: boolean }) {
  return (
    <g className="dg-lock">
      <path
        d={
          open
            ? `M${x - 4.5} ${y - 5} V${y - 10} a4.5 4.5 0 0 1 9 0 V${y - 8}`
            : `M${x - 4.5} ${y - 5} V${y - 9} a4.5 4.5 0 0 1 9 0 V${y - 5}`
        }
        className="dg-ln"
      />
      <rect x={x - 7} y={y - 5} width={14} height={11} rx={1.5} className={filled ? "dg-fill" : "dg-box"} />
    </g>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. I — TLS offloading (hero, looping traffic)
   ───────────────────────────────────────────────────────────────── */

const PERIOD = 3.6; // one client → member trip; three clients staggered evenly

export function OffloadWide() {
  const rows = [58, 118, 178];
  const target = [1, 2, 0]; // client i is balanced onto member target[i]
  return (
    <svg viewBox="0 0 480 236" className="dg-svg dg-wide" role="img" aria-label="Three clients send encrypted HTTPS traffic to a load balancer, which terminates TLS and forwards plain HTTP to three backend members.">
      {rows.map((cy) => (
        <Ar key={`l${cy}`} x1={100} y1={cy} x2={180} y2={cy} strong />
      ))}
      {rows.map((cy) => (
        <Ar key={`r${cy}`} x1={300} y1={cy} x2={380} y2={cy} dash />
      ))}

      {rows.map((cy, i) => (
        <g key={`c${cy}`}>
          <Box x={8} y={cy - 19} w={92} h={38} />
          <T x={54} y={cy - 1} c="h">client {i + 1}</T>
          <T x={54} y={cy + 12} c="s">https://</T>
        </g>
      ))}

      <Box x={180} y={24} w={120} h={188} />
      <T x={240} y={48} c="h">LB</T>
      <T x={240} y={63} c="s">VIP · :443</T>
      <line x1={194} y1={78} x2={286} y2={78} className="dg-hair" />
      <circle cx={240} cy={112} r={20} className="pk pk-ring" style={{ "--delay": `${PERIOD * 0.4}s` } as Vars} />
      <Lock x={240} y={114} open />
      <T x={240} y={146} c="t">TLS ends here</T>
      <line x1={194} y1={160} x2={286} y2={160} className="dg-hair" />
      <T x={240} y={180} c="s">cert + key</T>
      <T x={240} y={195} c="s">← Barbican</T>

      {rows.map((cy, i) => (
        <g key={`m${cy}`}>
          <Box x={380} y={cy - 19} w={92} h={38} soft />
          <T x={426} y={cy - 1} c="h">member</T>
          <T x={426} y={cy + 12} c="s">10.0.0.{i + 1}:80</T>
        </g>
      ))}

      {rows.map((cy, i) => {
        const delay = `${(i * PERIOD) / 3}s`;
        const ty = rows[target[i]];
        return (
          <g key={`p${cy}`}>
            <rect x={160} y={cy - 5} width={14} height={10} rx={1.5} className="pk pk-enc" style={{ "--dx": "58px", "--dy": "0px", "--delay": delay } as Vars} />
            <rect x={304} y={ty - 5} width={14} height={10} rx={1.5} className="pk pk-pln" style={{ "--dx": "56px", "--dy": "0px", "--delay": delay } as Vars} />
          </g>
        );
      })}
    </svg>
  );
}

export function OffloadTall() {
  const cols = [50, 150, 250];
  const target = [1, 2, 0];
  return (
    <svg viewBox="0 0 300 354" className="dg-svg dg-tall" role="img" aria-label="Three clients send encrypted HTTPS traffic to a load balancer, which terminates TLS and forwards plain HTTP to three backend members.">
      {cols.map((cx) => (
        <Ar key={`l${cx}`} x1={cx} y1={50} x2={cx} y2={120} strong />
      ))}
      {cols.map((cx) => (
        <Ar key={`r${cx}`} x1={cx} y1={236} x2={cx} y2={304} dash />
      ))}

      {cols.map((cx, i) => (
        <g key={`c${cx}`}>
          <Box x={cx - 44} y={10} w={88} h={40} />
          <T x={cx} y={28} c="h">client {i + 1}</T>
          <T x={cx} y={42} c="s">https://</T>
        </g>
      ))}

      <Box x={14} y={120} w={272} h={116} />
      <T x={30} y={146} c="h" a="start">LB</T>
      <T x={30} y={161} c="s" a="start">VIP · :443</T>
      <circle cx={150} cy={168} r={20} className="pk pk-ring" style={{ "--delay": `${PERIOD * 0.4}s` } as Vars} />
      <Lock x={150} y={170} open />
      <T x={150} y={214} c="t">TLS ends here</T>
      <T x={270} y={146} c="s" a="end">cert + key</T>
      <T x={270} y={161} c="s" a="end">← Barbican</T>

      {cols.map((cx, i) => (
        <g key={`m${cx}`}>
          <Box x={cx - 44} y={304} w={88} h={40} soft />
          <T x={cx} y={322} c="h">member</T>
          <T x={cx} y={336} c="s">10.0.0.{i + 1}:80</T>
        </g>
      ))}

      {cols.map((cx, i) => {
        const delay = `${(i * PERIOD) / 3}s`;
        const tx = cols[target[i]];
        return (
          <g key={`p${cx}`}>
            <rect x={cx - 5} y={100} width={10} height={14} rx={1.5} className="pk pk-enc" style={{ "--dx": "0px", "--dy": "48px", "--delay": delay } as Vars} />
            <rect x={tx - 5} y={240} width={10} height={14} rx={1.5} className="pk pk-pln" style={{ "--dx": "0px", "--dy": "48px", "--delay": delay } as Vars} />
          </g>
        );
      })}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. II — Diffie–Hellman as paint
   yellow = g (public) · orange = a (Alice) · blue = b (Bob)
   ───────────────────────────────────────────────────────────────── */

const PAINT = {
  g: "#d9b54a",
  a: "#c9733a",
  b: "#4f73a0",
  A: "#d39445", // g + a
  B: "#7b9a5c", // g + b
  s: "#86693f", // g + a + b
};

function Blob({ x, y, fill, secret }: { x: number; y: number; fill: string; secret?: boolean }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={fill} className={secret ? "dg-blob dg-secret" : "dg-blob"} />
    </g>
  );
}

export function Paint() {
  return (
    <svg viewBox="0 0 340 322" className="dg-svg" role="img" aria-label="Paint-mixing analogy for Diffie–Hellman. Alice and Bob share a public yellow paint, each mixes in a secret colour, they swap the mixtures in public, then each adds their own secret again — both end up with the same brown, which never crossed the wire.">
      <R at={0}>
        <T x={62} y={14} c="k">alice</T>
        <T x={170} y={14} c="k">public</T>
        <T x={278} y={14} c="k">bob</T>
      </R>

      {/* 1 — common paint */}
      <R at={0.15} pop>
        <Blob x={170} y={46} fill={PAINT.g} />
      </R>
      <R at={0.35}>
        <T x={170} y={74} c="t">g, p</T>
        <line x1={157} y1={52} x2={30} y2={112} className="dg-dash" />
        <line x1={183} y1={52} x2={310} y2={112} className="dg-dash" />
      </R>

      {/* 2 — mix in a secret */}
      <R at={0.8} pop>
        <Blob x={22} y={124} fill={PAINT.g} />
        <Blob x={318} y={124} fill={PAINT.g} />
      </R>
      <R at={1.2}>
        <T x={41} y={128} c="t">+</T>
        <T x={81} y={128} c="t">=</T>
        <T x={255} y={128} c="t">=</T>
        <T x={297} y={128} c="t">+</T>
        <T x={170} y={121} c="s">mix in</T>
        <T x={170} y={133} c="s">a secret</T>
      </R>
      <R at={1.2} pop>
        <Blob x={60} y={124} fill={PAINT.a} secret />
        <Blob x={276} y={124} fill={PAINT.b} secret />
      </R>
      <R at={1.7} pop>
        <Blob x={104} y={124} fill={PAINT.A} />
        <Blob x={236} y={124} fill={PAINT.B} />
      </R>
      <R at={1.7}>
        <T x={22} y={152} c="s">g</T>
        <T x={60} y={152} c="a">a</T>
        <T x={104} y={152} c="t">A</T>
        <T x={236} y={152} c="t">B</T>
        <T x={276} y={152} c="a">b</T>
        <T x={318} y={152} c="s">g</T>
      </R>

      {/* 3 — swap in the open */}
      <R at={2.3}>
        <line x1={112} y1={134} x2={228} y2={240} className="dg-dash" />
        <line x1={228} y1={134} x2={112} y2={240} className="dg-dash" />
        <T x={150} y={185} c="s" a="end">swapped</T>
        <T x={150} y={197} c="s" a="end">in public</T>
        <T x={190} y={185} c="s" a="start">eve sees A, B —</T>
        <T x={190} y={197} c="s" a="start">can&apos;t un-mix</T>
      </R>
      <Mv at={2.6} dx={132} dy={126} dur={1.3}>
        <Blob x={236} y={250} fill={PAINT.A} />
      </Mv>
      <Mv at={2.6} dx={-132} dy={126} dur={1.3}>
        <Blob x={104} y={250} fill={PAINT.B} />
      </Mv>

      {/* 4 — add your own secret again */}
      <R at={4.0}>
        <T x={41} y={254} c="t">=</T>
        <T x={81} y={254} c="t">+</T>
        <T x={255} y={254} c="t">+</T>
        <T x={297} y={254} c="t">=</T>
        <T x={60} y={278} c="a">a</T>
        <T x={104} y={278} c="t">B</T>
        <T x={236} y={278} c="t">A</T>
        <T x={276} y={278} c="a">b</T>
      </R>
      <R at={4.0} pop>
        <Blob x={60} y={250} fill={PAINT.a} secret />
        <Blob x={276} y={250} fill={PAINT.b} secret />
      </R>
      <R at={4.6} pop>
        <Blob x={22} y={250} fill={PAINT.s} />
        <Blob x={318} y={250} fill={PAINT.s} />
      </R>

      {/* 5 — the reveal */}
      <R at={5.2}>
        <T x={22} y={278} c="h">s</T>
        <T x={318} y={278} c="h">s</T>
        <path d="M22 286 V300 H318 V286" className="dg-ln" fill="none" />
        <T x={170} y={316} c="a">same colour → shared secret s</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. III — man in the middle
   ───────────────────────────────────────────────────────────────── */

export function Mitm() {
  return (
    <svg viewBox="0 0 340 150" className="dg-svg" role="img" aria-label="Man in the middle: you run a Diffie–Hellman handshake with Mallory, and Mallory runs a separate one with the server. Both succeed; Mallory decrypts, reads, and re-encrypts everything.">
      <R at={0}>
        <path d="M40 76 Q170 8 300 76" className="dg-dash" fill="none" />
        <T x={170} y={34} c="s">what you think is happening</T>
      </R>
      <R at={0.3}>
        <Box x={4} y={80} w={72} h={32} />
        <T x={40} y={100} c="h">you</T>
        <Box x={264} y={80} w={72} h={32} />
        <T x={300} y={100} c="h">server</T>
      </R>
      <R at={0.8}>
        <Box x={132} y={80} w={76} h={32} danger />
        <T x={170} y={100} c="h">mallory</T>
        <line x1={76} y1={96} x2={132} y2={96} className="dg-ln" />
        <line x1={208} y1={96} x2={264} y2={96} className="dg-ln" />
        <T x={104} y={89} c="a">key s₁</T>
        <T x={236} y={89} c="a">key s₂</T>
      </R>
      <R at={1.4}>
        <T x={40} y={130} c="s">DH ✓</T>
        <T x={300} y={130} c="s">DH ✓</T>
        <T x={170} y={130} c="s">decrypts, reads,</T>
        <T x={170} y={142} c="s">re-encrypts</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. IV — sign with the private key, verify with the public one
   ───────────────────────────────────────────────────────────────── */

export function Signature() {
  return (
    <svg viewBox="0 0 340 300" className="dg-svg" role="img" aria-label="The CA hashes the certificate data and signs the hash with its private key. Your browser hashes the data itself, opens the signature with the CA's public key, and checks both hashes match.">
      <R at={0}>
        <T x={4} y={12} c="k" a="start">① sign — the CA, once</T>
        <Box x={4} y={26} w={74} h={30} />
        <T x={41} y={45} c="t">data</T>
        <Ar x1={78} y1={41} x2={118} y2={41} />
        <T x={98} y={34} c="s">hash</T>
      </R>
      <R at={0.4}>
        <circle cx={132} cy={41} r={14} className="dg-box" />
        <T x={132} y={45} c="t">h</T>
        <Ar x1={146} y1={41} x2={250} y2={41} />
        <T x={198} y={34} c="s">
          h<Sup>d</Sup> mod n
        </T>
        <T x={198} y={55} c="a">private key</T>
      </R>
      <R at={0.8}>
        <Box x={250} y={26} w={86} h={30} />
        <T x={293} y={45} c="t">sig</T>
      </R>
      <R at={1.2}>
        <path d="M41 56 V74 H111 V98 M293 56 V74 H229 V98" className="dg-ln" fill="none" />
        <Box x={60} y={88} w={220} h={44} soft />
        <T x={170} y={148} c="k">certificate</T>
        <Box x={72} y={98} w={78} h={24} />
        <T x={111} y={114} c="t">data</T>
        <Box x={190} y={98} w={78} h={24} />
        <T x={229} y={114} c="t">sig</T>
      </R>

      <R at={1.8}>
        <T x={4} y={158} c="k" a="start">② verify</T>
        <Ar x1={111} y1={132} x2={111} y2={200} />
        <T x={103} y={170} c="s" a="end">hash it</T>
        <T x={103} y={182} c="s" a="end">yourself</T>
        <circle cx={111} cy={214} r={14} className="dg-box" />
        <T x={111} y={218} c="t">h′</T>
      </R>
      <R at={2.2}>
        <Ar x1={229} y1={132} x2={229} y2={200} />
        <T x={237} y={164} c="s" a="start">
          sig<Sup>e</Sup> mod n
        </T>
        <T x={237} y={177} c="a" a="start">public key</T>
        <circle cx={229} cy={214} r={14} className="dg-box" />
        <T x={229} y={218} c="t">h</T>
      </R>
      <R at={2.8}>
        <path d="M121 224 L158 258 M219 224 L182 258" className="dg-ln" fill="none" />
        <circle cx={170} cy={268} r={16} className="dg-fill" />
        <T x={170} y={272} c="i">=?</T>
        <T x={194} y={266} c="a" a="start">match → untouched,</T>
        <T x={194} y={279} c="a" a="start">and really the CA ✓</T>
        <T x={146} y={266} c="s" a="end">differ →</T>
        <T x={146} y={279} c="s" a="end">tampered ✗</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. V — the chain of trust, checked bottom-up
   ───────────────────────────────────────────────────────────────── */

function Cert({ y, title, issuer, note }: { y: number; title: string; issuer: string; note: string }) {
  return (
    <g>
      <Box x={10} y={y} w={196} h={64} />
      <T x={22} y={y + 21} c="h" a="start">{title}</T>
      <T x={22} y={y + 38} c="t" a="start">{issuer}</T>
      <T x={22} y={y + 53} c="s" a="start">{note}</T>
    </g>
  );
}

function Tick({ y, label, at }: { y: number; label: string; at: number }) {
  return (
    <R at={at} pop>
      <circle cx={250} cy={y} r={9} className="dg-fill" />
      <path d={`M245.5 ${y} l3 3 l5.5 -6`} className="dg-tick" fill="none" />
      <T x={264} y={y + 4} c="a" a="start">{label}</T>
    </R>
  );
}

export function Chain() {
  return (
    <svg viewBox="0 0 340 340" className="dg-svg" role="img" aria-label="Certificate chain: github.com is signed by an intermediate CA, which is signed by a root CA that ships in your browser's trust store. Verification starts at the leaf and walks up.">
      <R at={0}>
        <rect x={2} y={24} width={212} height={92} rx={3} className="dg-store" />
        <T x={4} y={16} c="k" a="start">trust store · ships with your browser</T>
        <Cert y={40} title="Root CA" issuer="issuer: itself" note="self-signed" />
        <Cert y={156} title="Intermediate CA" issuer="issuer: Root CA" note="signed w/ Root's private key" />
        <Cert y={272} title="github.com" issuer="issuer: Intermediate CA" note="signed w/ Int's private key" />
        <Ar x1={58} y1={272} x2={58} y2={220} />
        <T x={66} y={250} c="s" a="start">signed by</T>
        <Ar x1={58} y1={156} x2={58} y2={104} />
        <T x={66} y={134} c="s" a="start">signed by</T>
      </R>

      <R at={0.5}>
        <line x1={250} y1={304} x2={250} y2={72} className="dg-rail" />
        <T x={250} y={324} c="s">↑ start here</T>
      </R>
      <Mv at={0.9} dy={-232} dur={2.6} linear>
        <circle cx={250} cy={72} r={4} className="dg-dot" />
      </Mv>
      <Tick y={246} label="leaf sig ok" at={1.55} />
      <Tick y={130} label="int sig ok" at={2.85} />
      <Tick y={72} label="root known" at={3.5} />
      <R at={3.9}>
        <Lock x={256} y={30} filled />
        <T x={270} y={34} c="h" a="start">trusted</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. VI — the handshake, then the offload
   ───────────────────────────────────────────────────────────────── */

export function Handshake() {
  const C = 38;
  const L = 170;
  const M = 302;
  return (
    <svg viewBox="0 0 340 380" className="dg-svg" role="img" aria-label="Sequence diagram: ClientHello, ServerHello with the certificate and key share, both sides derive the same key, Finished. Then an encrypted GET reaches the LB, which decrypts it and forwards plain HTTP to a member; the response returns the same way.">
      <R at={0}>
        <Box x={4} y={6} w={68} h={28} />
        <T x={C} y={24} c="h">client</T>
        <Box x={122} y={6} w={96} h={28} />
        <T x={L} y={24} c="h">LB</T>
        <Box x={268} y={6} w={68} h={28} soft />
        <T x={M} y={24} c="h">member</T>
        <line x1={C} y1={34} x2={C} y2={372} className="dg-life" />
        <line x1={L} y1={34} x2={L} y2={372} className="dg-life" />
        <line x1={M} y1={34} x2={M} y2={372} className="dg-life" />
      </R>

      <R at={0.3}>
        <T x={104} y={58} c="t">ClientHello</T>
        <T x={104} y={70} c="s">SNI · key share</T>
        <Ar x1={C} y1={78} x2={L} y2={78} />
      </R>
      <R at={0.9}>
        <T x={104} y={102} c="t">ServerHello</T>
        <T x={104} y={114} c="s">cert chain · key share</T>
        <Ar x1={L} y1={122} x2={C} y2={122} />
      </R>
      <R at={1.5}>
        <circle cx={C} cy={148} r={6} className="dg-fill" />
        <circle cx={L} cy={148} r={6} className="dg-fill" />
        <T x={104} y={146} c="a">same key,</T>
        <T x={104} y={158} c="a">never sent</T>
      </R>
      <R at={2.0}>
        <T x={104} y={180} c="t">Finished</T>
        <Ar x1={C} y1={188} x2={L} y2={188} />
        <path d="M186 50 H192 V194 H186" className="dg-ln" fill="none" />
        <T x={200} y={112} c="h" a="start">handshake</T>
        <T x={200} y={126} c="s" a="start">one round trip</T>
        <T x={200} y={140} c="s" a="start">the member never</T>
        <T x={200} y={152} c="s" a="start">sees any of it</T>
      </R>

      <R at={2.6}>
        <T x={104} y={228} c="t">GET /cart</T>
        <Ar x1={C} y1={236} x2={L - 8} y2={236} strong />
      </R>
      <Mv at={2.6} dx={110} dur={0.8}>
        <rect x={142} y={231} width={14} height={10} rx={1.5} className="dg-fill" />
      </Mv>
      <R at={3.3}>
        <rect x={L - 7} y={224} width={14} height={26} rx={2} className="dg-fill" />
        <T x={L - 10} y={266} c="a" a="end">TLS ends here</T>
        <T x={236} y={228} c="t">GET /cart</T>
        <T x={236} y={252} c="s">plain HTTP</T>
        <Ar x1={L + 8} y1={236} x2={M} y2={236} dash />
      </R>
      <Mv at={3.3} dx={104} dur={0.8}>
        <rect x={282} y={231} width={14} height={10} rx={1.5} className="dg-box" />
      </Mv>

      <R at={4.1}>
        <T x={236} y={296} c="t">200 OK</T>
        <Ar x1={M} y1={304} x2={L + 8} y2={304} dash />
      </R>
      <R at={4.6}>
        <rect x={L - 7} y={292} width={14} height={24} rx={2} className="dg-fill" />
        <T x={104} y={338} c="t">200 OK</T>
        <Ar x1={L - 8} y1={346} x2={C} y2={346} strong />
        <Lock x={104} y={362} filled />
      </R>
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   God said let there be light, but the cron didn't run
   cron · tick · job · worker · thread — a triptych, three layers deep
   ═══════════════════════════════════════════════════════════════════ */

/* A pointed (lancet) arch: springs from the sides at `rise` below the apex.
   Each side is an arc of radius r centred on the opposite springer line. */
function archPath(x: number, w: number, top: number, bottom: number, r: number) {
  const half = w / 2;
  const rise = Math.sqrt(r * r - (r - half) * (r - half));
  const spring = r2(top + rise);
  return `M${x} ${bottom} V${spring} A${r} ${r} 0 0 1 ${r2(x + half)} ${top} A${r} ${r} 0 0 1 ${x + w} ${spring} V${bottom} Z`;
}

/* a small quartz point, tip at (x, y) */
function Quartz({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const p = (dx: number, dy: number) => `${r2(x + dx * s)},${r2(y + dy * s)}`;
  return (
    <g>
      <polygon points={[p(0, 0), p(10, 12), p(10, 48), p(-10, 48), p(-10, 12)].join(" ")} className="dg-box dg-gilt" />
      <path d={`M${p(-10, 12)} L${p(0, 18)} L${p(10, 12)} M${p(0, 18)} L${p(0, 48)}`.replace(/,/g, " ")} className="dg-ln dg-ln-gilt" opacity={0.6} />
    </g>
  );
}

/* a chip with pins, centred on (x, y) */
function Chip({ x, y, w = 44, label }: { x: number; y: number; w?: number; label: string }) {
  const h = w;
  const pins = [0.25, 0.5, 0.75];
  return (
    <g>
      {pins.map((f) => (
        <g key={f}>
          <line x1={x - w / 2 + w * f} y1={y - h / 2 - 6} x2={x - w / 2 + w * f} y2={y - h / 2} className="dg-ln" />
          <line x1={x - w / 2 + w * f} y1={y + h / 2} x2={x - w / 2 + w * f} y2={y + h / 2 + 6} className="dg-ln" />
          <line x1={x - w / 2 - 6} y1={y - h / 2 + h * f} x2={x - w / 2} y2={y - h / 2 + h * f} className="dg-ln" />
          <line x1={x + w / 2} y1={y - h / 2 + h * f} x2={x + w / 2 + 6} y2={y - h / 2 + h * f} className="dg-ln" />
        </g>
      ))}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={2} className="dg-box" />
      <T x={x} y={y + 4} c="t">{label}</T>
    </g>
  );
}

/* an interrupt burst centred on (x, y) */
function Burst({ x, y, r = 9 }: { x: number; y: number; r?: number }) {
  const spokes = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <g>
      {spokes.map((a) => (
        <line
          key={a}
          x1={r2(x + Math.cos(a) * (r * 0.75))}
          y1={r2(y + Math.sin(a) * (r * 0.75))}
          x2={r2(x + Math.cos(a) * (r * 1.35))}
          y2={r2(y + Math.sin(a) * (r * 1.35))}
          className="dg-ln dg-ln-gilt"
        />
      ))}
      <circle cx={x} cy={y} r={r * 0.5} className="dg-fill-gilt" />
    </g>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. I — the triptych (hero, looping)
   the clock rings → the job is written down → a thread does the work
   ───────────────────────────────────────────────────────────────── */

const TRI = [
  { x: 6, w: 100, top: 40, r: 62, cx: 56, delay: 0, tint: "gilt" },
  { x: 118, w: 124, top: 16, r: 77, cx: 180, delay: 1.8, tint: "steel" },
  { x: 254, w: 100, top: 40, r: 62, cx: 304, delay: 3.6, tint: "sage" },
];
const TRI_BOTTOM = 198;

export function Triptych() {
  return (
    <svg viewBox="0 0 360 252" className="dg-svg dg-tri" role="img" aria-label="A triptych of three arched panels. Left, the clock: a quartz crystal rings at 09:00. Centre, the record: the job is written down as a hash in Redis. Right, the labour: a thread runs it on a core. A pulse travels from panel to panel.">
      {TRI.map((p, i) => (
        <g key={i}>
          <path d={archPath(p.x, p.w, p.top, TRI_BOTTOM, p.r)} className={`dg-arch dg-arch-${p.tint}`} />
          <path d={archPath(p.x, p.w, p.top, TRI_BOTTOM, p.r)} className={`pk hx-glow hx-glow-${p.tint}`} style={{ "--delay": `${p.delay}s` } as Vars} />
          <path d={archPath(p.x + 6, p.w - 12, p.top + 9, TRI_BOTTOM - 6, p.r - 6)} className="dg-arch-in" />
        </g>
      ))}
      <rect x={2} y={TRI_BOTTOM} width={356} height={7} rx={1} className="dg-box dg-gilt" />

      {/* I — the clock */}
      <circle cx={56} cy={124} r={24} className="pk hx-ring hx-ring-gilt" style={{ "--delay": "0s" } as Vars} />
      <Quartz x={56} y={100} s={0.9} />
      <path d="M72 112 q5 10 0 20 M78 106 q8 16 0 32" className="dg-ln dg-ln-gilt pk hx-wave" />
      <path d="M40 112 q-5 10 0 20 M34 106 q-8 16 0 32" className="dg-ln dg-ln-gilt pk hx-wave" />
      <T x={56} y={168} c="g">09:00 · ring</T>
      <T x={56} y={182} c="s">tick, tick…</T>

      {/* II — the record */}
      <Box x={134} y={92} w={92} h={72} />
      <T x={180} y={108} c="t">bull:mail:42</T>
      <line x1={142} y1={115} x2={218} y2={115} className="dg-hair" />
      <T x={144} y={129} c="s" a="start">name</T>
      <T x={216} y={129} c="s" a="end">send</T>
      <T x={144} y={142} c="s" a="start">attempts</T>
      <T x={216} y={142} c="s" a="end">0</T>
      <T x={144} y={155} c="s" a="start">state</T>
      <T x={216} y={155} c="a" a="end">wait</T>
      <T x={180} y={80} c="k">hash</T>
      <T x={180} y={182} c="s">written down</T>

      {/* III — the labour */}
      <Chip x={304} y={124} w={40} label="core" />
      <rect x={284} y={104} width={40} height={40} rx={2} className="pk hx-glow" style={{ "--delay": "3.6s", fill: "rgba(107,138,90,0.32)" } as Vars} />
      <T x={304} y={168} c="ok">PC → 0x4f2</T>
      <T x={304} y={182} c="s">runs the job</T>

      {/* the pulse, hopping panel to panel along the sill */}
      <rect x={174} y={188} width={12} height={6} rx={1.5} className="pk hx-hop" style={{ "--dx": "124px", "--delay": "0.4s" } as Vars} />
      <rect x={298} y={188} width={12} height={6} rx={1.5} className="pk hx-hop" style={{ "--dx": "124px", "--delay": "2.2s" } as Vars} />

      <T x={56} y={226} c="k">I · the clock</T>
      <T x={180} y={226} c="k">II · the record</T>
      <T x={304} y={226} c="k">III · the labour</T>
      <T x={56} y={242} c="s">cron · tick</T>
      <T x={180} y={242} c="s">job</T>
      <T x={304} y={242} c="s">worker · thread</T>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. II — the receptionist's ledger
   ───────────────────────────────────────────────────────────────── */

const LEDGER: { expr: string; cmd: string; pid?: number }[] = [
  { expr: "0 9 * * *", cmd: "backup.sh", pid: 811 },
  { expr: "*/5 * * * *", cmd: "ping.sh", pid: 812 },
  { expr: "30 2 * * 1", cmd: "report.sh" },
  { expr: "0 9 * * 1-5", cmd: "standup.sh", pid: 813 },
];

export function Ledger() {
  const rowY = (i: number) => 74 + i * 28;
  return (
    <svg viewBox="0 0 340 222" className="dg-svg" role="img" aria-label="A crontab with four lines checked against the clock at Monday 09:00. Three lines match and each gets its own new process; the 2:30am line is skipped. Cron never checks what happened after.">
      <R at={0}>
        <T x={4} y={14} c="k" a="start">crontab · the ledger</T>
        <Box x={4} y={24} w={212} h={140} />
        <T x={16} y={44} c="s" a="start">m h dom mon dow</T>
        <T x={204} y={44} c="s" a="end">command</T>
        <line x1={12} y1={52} x2={208} y2={52} className="dg-hair" />
        {LEDGER.map((l, i) => (
          <g key={l.cmd}>
            <T x={16} y={rowY(i)} c="t" a="start">{l.expr}</T>
            <T x={204} y={rowY(i)} c="s" a="end">{l.cmd}</T>
          </g>
        ))}
      </R>
      <R at={0.3}>
        <T x={336} y={12} c="k" a="end">now</T>
        <Box x={252} y={20} w={84} h={32} tone="gilt" />
        <T x={294} y={35} c="h">09:00</T>
        <T x={294} y={47} c="s">monday</T>
      </R>

      {/* her finger, running down the ledger */}
      <Mv at={0.6} dy={3 * 28} dur={2.2} linear>
        <rect x={8} y={rowY(3) - 13} width={204} height={18} rx={2} className="dg-store dg-store-gilt" />
      </Mv>

      {LEDGER.map((l, i) => {
        const y = rowY(i);
        const at = 0.8 + i * 0.7;
        if (!l.pid)
          return (
            <R at={at} key={l.cmd}>
              <T x={256} y={y} c="s" a="start">· not now</T>
            </R>
          );
        return (
          <R at={at} key={l.cmd}>
            <Ar x1={216} y1={y - 4} x2={252} y2={y - 4} />
            <Box x={252} y={y - 15} w={84} h={22} tone="sage" />
            <T x={294} y={y} c="t">pid {l.pid}</T>
          </R>
        );
      })}

      <R at={3.6}>
        <T x={294} y={182} c="s">did you wake up?</T>
        <T x={294} y={194} c="s">she won&apos;t know</T>
        <T x={110} y={186} c="a">read → compare → spawn → forget</T>
        <T x={110} y={202} c="s">every minute · nothing finer</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. III — one runner per ring vs one person doing everything
   ───────────────────────────────────────────────────────────────── */

export function Runners() {
  const procs = [
    { y: 26, pid: "pid 811", job: "backup.sh ✓", bad: false },
    { y: 76, pid: "pid 812", job: "ping.sh ✗ crashed", bad: true },
    { y: 126, pid: "pid 813", job: "standup.sh ✓", bad: false },
  ];
  return (
    <svg viewBox="0 0 340 224" className="dg-svg" role="img" aria-label="Left, crond: three separate processes; the middle one crashes and the other two are unaffected. Right, Node: one process with one JS thread running requests and a long cron callback in sequence, so the requests behind it wait.">
      <R at={0}>
        <T x={4} y={14} c="k" a="start">crond · a runner per ring</T>
        <T x={184} y={14} c="k" a="start">node · one person</T>
      </R>
      {procs.map((p, i) => (
        <R at={0.25 + i * 0.3} key={p.pid}>
          <Box x={4} y={p.y} w={150} h={38} danger={p.bad} tone={p.bad ? undefined : "sage"} />
          <T x={16} y={p.y + 16} c="h" a="start">{p.pid}</T>
          <T x={16} y={p.y + 30} c={p.bad ? "bad" : "ok"} a="start">{p.job}</T>
        </R>
      ))}
      <R at={1.3}>
        <T x={79} y={186} c="a">a crash stays in its room</T>
        <T x={79} y={200} c="s">a process start per ring</T>
      </R>

      <R at={0.4}>
        <Box x={184} y={26} w={152} h={150} />
        <T x={196} y={44} c="s" a="start">one process, one thread</T>
      </R>
      <R at={0.8}>
        <Box x={196} y={54} w={128} h={18} tone="sage" />
        <T x={206} y={67} c="ok" a="start">GET /a ✓</T>
      </R>
      <R at={1.3} pop>
        <rect x={196} y={78} width={128} height={44} rx={2} className="dg-fill-gilt" />
        <T x={260} y={98} c="i">cron callback</T>
        <T x={260} y={113} c="i">
          <tspan className="dg-s" style={{ fill: "#fbf3df" }}>blocks for 10 s</tspan>
        </T>
      </R>
      <R at={1.9}>
        <Box x={196} y={128} w={128} h={18} soft />
        <T x={206} y={141} c="s" a="start">GET /b · waiting</T>
        <Box x={196} y={150} w={128} h={18} soft />
        <T x={206} y={163} c="s" a="start">GET /c · waiting</T>
      </R>
      <R at={2.4}>
        <T x={260} y={192} c="a">blocks → everybody waits</T>
        <T x={260} y={206} c="s">throws → hotel goes down</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. IV — the event loop, one lap
   ───────────────────────────────────────────────────────────────── */

const PHASES = [
  { name: "timers", hint: "cron lands here", key: true },
  { name: "pending", hint: "deferred sys cbs" },
  { name: "idle · prepare", hint: "housekeeping" },
  { name: "poll", hint: "wait for I/O" },
  { name: "check", hint: "setImmediate" },
  { name: "close", hint: "sockets closing" },
];

export function EventLoop() {
  const cx = 170;
  const cy = 134;
  const r = 94;
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return { x: r2(cx + r * Math.cos(a)), y: r2(cy + r * Math.sin(a)) };
  };
  return (
    <svg viewBox="0 0 340 300" className="dg-svg" role="img" aria-label="The Node event loop as a circle of six phases, in order: timers, pending callbacks, idle and prepare, poll, check, close. Timers is where a cron callback runs. Below, libuv's pool of four threads handles fs, DNS, crypto and zlib.">
      <R at={0}>
        <circle cx={cx} cy={cy} r={r} className="dg-dash" />
        {[-60, 0, 60, 120, 180, 240].map((deg) => {
          const a = at(deg - 4);
          const b = at(deg + 4);
          return <Ar key={deg} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
        })}
        <T x={cx} y={cy - 2} c="h">one JS thread</T>
        <T x={cx} y={cy + 12} c="s">round and round</T>
      </R>
      {PHASES.map((p, i) => {
        const c = at(-90 + i * 60);
        return (
          <R at={0.3 + i * 0.35} key={p.name}>
            <Box x={c.x - 54} y={c.y - 16} w={108} h={32} tone={p.key ? "gilt" : undefined} />
            {p.key && <rect x={c.x - 54} y={c.y - 16} width={3} height={32} className="dg-fill-gilt" />}
            <T x={c.x} y={c.y - 2} c="h">{p.name}</T>
            <T x={c.x} y={c.y + 11} c={p.key ? "g" : "s"}>{p.hint}</T>
          </R>
        );
      })}
      <R at={2.6}>
        <line x1={cx} y1={cy + r + 16} x2={cx} y2={262} className="dg-dash" />
        <Box x={44} y={262} w={252} h={30} soft />
        <T x={cx} y={274} c="t">libuv pool × 4 threads</T>
        <T x={cx} y={286} c="s">fs · dns.lookup · crypto · zlib</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. V — the guard: one 9am, three replicas, one winner
   ───────────────────────────────────────────────────────────────── */

export function Guard() {
  const reps = [
    { y: 30, name: "replica A", reply: "OK → runs", win: true },
    { y: 96, name: "replica B", reply: "nil → skip", win: false },
    { y: 162, name: "replica C", reply: "nil → skip", win: false },
  ];
  return (
    <svg viewBox="0 0 340 214" className="dg-svg" role="img" aria-label="Three replicas fire the same cron at 09:00 and each sends SET lock:report with its own uuid, NX and a 60 second expiry to Redis. Replica A gets OK and runs; B and C get nil and skip. A keeps a heartbeat that extends the key only while the value is still its own uuid.">
      {reps.map((r, i) => (
        <R at={i * 0.15} key={r.name}>
          <Box x={4} y={r.y} w={96} h={38} tone={r.win ? "sage" : undefined} soft={!r.win} />
          <T x={52} y={r.y + 16} c="h">{r.name}</T>
          <T x={52} y={r.y + 30} c="s">09:00 tick</T>
        </R>
      ))}
      <R at={0.5}>
        <Box x={200} y={76} w={136} h={74} />
        <T x={268} y={96} c="h">redis</T>
        <T x={268} y={116} c="t">SET lock:report</T>
        <T x={268} y={131} c="s">&lt;uuid&gt; NX PX 60s</T>
      </R>
      <R at={0.9}>
        {reps.map((r) => (
          <Ar key={r.name} x1={100} y1={r.y + 19} x2={200} y2={113} />
        ))}
      </R>
      {reps.map((r, i) => (
        <R at={1.6 + i * 0.2} key={`r${r.name}`}>
          <T x={106} y={r.y + (i === 0 ? 8 : i === 1 ? 10 : 38)} c={r.win ? "ok" : "s"} a="start">
            {r.reply}
          </T>
        </R>
      ))}
      <R at={2.5}>
        <path d="M52 30 Q160 -10 268 76" className="dg-dash dg-dash-rose" />
        <T x={196} y={16} c="bad" a="start">♥ heartbeat</T>
        <T x={268} y={170} c="ok">one winner per tick</T>
        <T x={268} y={186} c="s">heartbeat: still my uuid?</T>
        <T x={268} y={198} c="s">→ extend the expiry</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. VI — the clock: tick, count, compare, ring (+ the receptionist)
   ───────────────────────────────────────────────────────────────── */

export function Clock() {
  const heap = [
    { x: 276, y: 64, v: "576" },
    { x: 244, y: 112, v: "900" },
    { x: 308, y: 112, v: "1.2k" },
    { x: 226, y: 158, v: "4k" },
    { x: 262, y: 158, v: "9k" },
    { x: 308, y: 158, v: "2k" },
  ];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
  ];
  return (
    <svg viewBox="0 0 340 252" className="dg-svg" role="img" aria-label="Hardware on the left: a quartz crystal ticks, a counter counts up to 1 048 571, a compare register holds 1 048 576, and when they meet the core gets an interrupt. A battery-powered RTC keeps the date while off. Software on the right: a min-heap of every alarm, with only the soonest one programmed into the compare register.">
      <R at={0}>
        <T x={4} y={14} c="k" a="start">hardware · per core</T>
        <Quartz x={34} y={26} s={0.9} />
        <T x={34} y={84} c="s">quartz</T>
      </R>
      <R at={0.3}>
        <path d="M50 38 q4 8 0 16 M56 34 q6 12 0 24" className="dg-ln dg-ln-gilt" />
        <Ar x1={64} y1={46} x2={96} y2={46} />
        <T x={80} y={40} c="g">tick</T>
        <Box x={96} y={28} w={92} h={36} />
        <T x={142} y={42} c="s">count</T>
        <T x={142} y={56} c="t">1 048 571</T>
      </R>
      <R at={0.8}>
        <Box x={4} y={104} w={76} h={36} soft />
        <T x={42} y={119} c="s">RTC · battery</T>
        <T x={42} y={132} c="s">date when off</T>
      </R>
      <R at={0.9}>
        <Ar x1={142} y1={64} x2={142} y2={94} />
        <T x={148} y={83} c="s" a="start">== ?</T>
        <Box x={96} y={94} w={92} h={36} tone="gilt" />
        <T x={142} y={108} c="s">compare</T>
        <T x={142} y={122} c="t">1 048 576</T>
      </R>

      <R at={1.4}>
        <T x={336} y={14} c="k" a="end">software · receptionist</T>
        {edges.map(([a, b]) => (
          <line key={`${a}${b}`} x1={heap[a].x} y1={heap[a].y} x2={heap[b].x} y2={heap[b].y} className="dg-ln" />
        ))}
        {heap.map((n, i) => (
          <g key={n.v}>
            <circle cx={n.x} cy={n.y} r={14} className={i === 0 ? "dg-fill-gilt" : "dg-box"} />
            <T x={n.x} y={n.y + 4} c={i === 0 ? "i" : "s"}>
              {i === 0 ? <tspan style={{ fontSize: 10 }}>{n.v}</tspan> : n.v}
            </T>
          </g>
        ))}
        <T x={268} y={192} c="s">min-heap of every alarm</T>
        <T x={268} y={204} c="s">soonest on top</T>
      </R>
      <R at={2.0}>
        <Ar x1={262} y1={66} x2={190} y2={110} dash />
        <T x={268} y={226} c="g">only the top one</T>
        <T x={268} y={240} c="g">goes into compare</T>
      </R>

      <R at={2.6}>
        <Ar x1={142} y1={130} x2={142} y2={150} />
      </R>
      <R at={2.8} pop>
        <Burst x={142} y={162} />
      </R>
      <R at={2.9}>
        <T x={126} y={166} c="g" a="end">ring · IRQ</T>
        <Ar x1={142} y1={176} x2={142} y2={196} />
        <Box x={96} y={196} w={92} h={40} />
        <T x={142} y={213} c="h">core 0</T>
        <T x={142} y={227} c="s">handles ring</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. VII — one job's life through the keys
   ───────────────────────────────────────────────────────────────── */

function Key({
  x,
  y,
  w,
  name,
  note,
  soft,
  danger,
  tone,
}: {
  x: number;
  y: number;
  w: number;
  name: string;
  note: string;
  soft?: boolean;
  danger?: boolean;
  tone?: Tone;
}) {
  return (
    <g>
      <Box x={x} y={y} w={w} h={36} soft={soft} danger={danger} tone={tone} />
      <T x={x + w / 2} y={y + 15} c="s">{name}</T>
      <T x={x + w / 2} y={y + 29} c="t">{note}</T>
    </g>
  );
}

export function Lifecycle() {
  return (
    <svg viewBox="0 0 340 318" className="dg-svg" role="img" aria-label="A BullMQ job's life through its Redis keys: add() increments id to mint job 42 and writes its hash; the id goes on the wait list, or on delayed until due; a worker claims it into active with RPOPLPUSH and takes a lock; it finishes in completed or failed; if the lock expires it is caught in stalled and sent back to wait. Every move is appended to the events stream.">
      <R at={0}>
        <T x={4} y={12} c="k" a="start">bull:mail: · one job&apos;s life</T>
        <Key x={4} y={22} w={64} name="you" note="add()" soft />
        <Ar x1={68} y1={40} x2={92} y2={40} />
      </R>
      <R at={0.3}>
        <Key x={92} y={22} w={80} name="id · string" note="INCR → 42" />
        <Ar x1={172} y1={40} x2={196} y2={40} />
      </R>
      <R at={0.6}>
        <Key x={196} y={22} w={140} name="42 · hash" note="name · data · opts" />
      </R>

      <R at={1.0}>
        <Ar x1={232} y1={58} x2={204} y2={96} />
        <Key x={140} y={96} w={92} name="wait · list" note="ready" />
        <line x1={232} y1={114} x2={252} y2={114} className="dg-dash" />
        <Key x={252} y={96} w={84} name="marker · zset" note="nudge" soft />
      </R>
      <R at={1.4}>
        <Key x={4} y={96} w={100} name="delayed · zset" note="run later" tone="gilt" />
        <Ar x1={104} y1={114} x2={140} y2={114} />
        <T x={122} y={108} c="s">due</T>
      </R>

      <R at={1.9}>
        <Ar x1={186} y1={132} x2={186} y2={170} strong />
        <T x={194} y={150} c="a" a="start">claim</T>
        <T x={194} y={162} c="s" a="start">RPOPLPUSH</T>
      </R>
      <R at={2.2}>
        <Key x={140} y={170} w={92} name="active · list" note="claimed" />
      </R>
      <R at={2.5}>
        <line x1={232} y1={188} x2={252} y2={188} className="dg-dash" />
        <Key x={252} y={170} w={84} name="42:lock · str" note="token · 30s" tone="gilt" />
      </R>

      <R at={2.9}>
        <Ar x1={140} y1={188} x2={104} y2={188} dash />
        <Key x={4} y={170} w={100} name="stalled · set" note="orphans?" danger />
        <path d="M30 170 V150 H156" className="dg-dash" />
        <Ar x1={156} y1={150} x2={156} y2={134} dash />
        <T x={36} y={146} c="s" a="start">lease gone → back</T>
      </R>

      <R at={3.4}>
        <Ar x1={170} y1={206} x2={108} y2={250} />
        <Ar x1={202} y1={206} x2={262} y2={250} />
        <Key x={44} y={250} w={112} name="completed · zset" note="done ✓" tone="sage" />
        <Key x={196} y={250} w={112} name="failed · zset" note="gave up ✗" tone="rose" />
      </R>
      <R at={3.9}>
        <T x={170} y={308} c="s">every move → XADD to the events stream</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. VIII — lease, renew, die, stall check, retry
   ───────────────────────────────────────────────────────────────── */

export function Lease() {
  const X = (t: number) => r2(56 + t * 3.08);
  const lanes = { a: 40, lock: 82, check: 128, b: 172 };
  return (
    <svg viewBox="0 0 340 230" className="dg-svg" role="img" aria-label="A timeline from 0 to 90 seconds. Worker A claims a job and renews its 30 second lease at 15 and 30 seconds, then crashes at 35 seconds. With nobody renewing, the lease expires at 60 seconds. Stall checks at 20 and 50 seconds find the lease alive; the check at 80 seconds finds the orphan and moves it back to wait, where worker B claims it.">
      <R at={0}>
        <T x={4} y={14} c="k" a="start">lease 30s · renewed every 15s</T>
        <T x={4} y={lanes.a + 4} c="s" a="start">worker A</T>
        <T x={4} y={lanes.lock + 4} c="s" a="start">lock</T>
        <T x={4} y={lanes.check + 4} c="s" a="start">checker</T>
        <T x={4} y={lanes.b + 4} c="s" a="start">worker B</T>
        <line x1={X(0)} y1={lanes.check} x2={X(90)} y2={lanes.check} className="dg-life" />
        <line x1={X(0)} y1={204} x2={X(90)} y2={204} className="dg-ln" />
        {[0, 15, 30, 45, 60, 75, 90].map((t) => (
          <g key={t}>
            <line x1={X(t)} y1={204} x2={X(t)} y2={208} className="dg-ln" />
            <T x={X(t)} y={220} c="s">{t === 0 ? "0s" : `${t}`}</T>
          </g>
        ))}
      </R>

      <R at={0.4}>
        <rect x={X(0)} y={lanes.a - 6} width={X(35) - X(0)} height={12} rx={1.5} className="dg-fill" />
        <T x={X(0) + 6} y={lanes.a - 10} c="s" a="start">claims, works…</T>
      </R>
      <R at={0.8}>
        <rect x={X(0)} y={lanes.lock - 5} width={X(35) - X(0)} height={10} rx={1.5} className="dg-box dg-gilt" />
        {[15, 30].map((t) => (
          <g key={t}>
            <line x1={X(t)} y1={lanes.lock - 9} x2={X(t)} y2={lanes.lock + 9} className="dg-ln dg-strong" />
            <T x={X(t)} y={lanes.lock - 13} c="g">↻</T>
          </g>
        ))}
      </R>
      <R at={1.4} pop>
        <path d={`M${X(35) - 5} ${lanes.a - 5} l10 10 m0 -10 l-10 10`} className="dg-ln dg-strong" style={{ stroke: "#9a4a3a" }} />
      </R>
      <R at={1.5}>
        <T x={X(35) + 10} y={lanes.a + 4} c="bad" a="start">crashes</T>
        <rect x={X(35)} y={lanes.lock - 5} width={X(60) - X(35)} height={10} rx={1.5} className="dg-box dg-danger" />
        <T x={X(47.5)} y={lanes.lock + 20} c="s">nobody renewing</T>
        <line x1={X(60)} y1={lanes.lock - 9} x2={X(60)} y2={lanes.lock + 9} className="dg-ln" />
        <T x={X(60) + 5} y={lanes.lock + 4} c="s" a="start">expires</T>
      </R>

      {[20, 50].map((t, i) => (
        <R at={2.0 + i * 0.4} pop key={t}>
          <circle cx={X(t)} cy={lanes.check} r={5} className="dg-box dg-sage" />
          <T x={X(t)} y={lanes.check + 18} c="ok">alive ✓</T>
        </R>
      ))}
      <R at={2.8} pop>
        <circle cx={X(80)} cy={lanes.check} r={5} className="dg-fill" />
      </R>
      <R at={2.9}>
        <T x={X(80) - 9} y={lanes.check - 9} c="a" a="end">orphan → wait</T>
        <Ar x1={X(80)} y1={lanes.check + 6} x2={X(82) + 2} y2={lanes.b - 7} dash />
      </R>
      <R at={3.4}>
        <rect x={X(82)} y={lanes.b - 6} width={X(90) - X(82)} height={12} rx={1.5} className="dg-fill-sage" />
        <T x={X(82) - 6} y={lanes.b + 4} c="s" a="end">claims it, retries</T>
      </R>
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   FIG. IX — a context switch
   ───────────────────────────────────────────────────────────────── */

function Tcb({ x, name, pc, tone }: { x: number; name: string; pc: string; tone: Tone }) {
  const y = 160;
  return (
    <g>
      <Box x={x} y={y} w={150} h={96} tone={tone} />
      <T x={x + 12} y={y + 20} c="h" a="start">{name}</T>
      <T x={x + 12} y={y + 40} c="s" a="start">where I am</T>
      <T x={x + 110} y={y + 40} c="t" a="end">{pc}</T>
      <T x={x + 12} y={y + 56} c="s" a="start">what I hold</T>
      <T x={x + 110} y={y + 56} c="t" a="end">regs</T>
      <T x={x + 12} y={y + 72} c="s" a="start">how I got here</T>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x + 118} y={y + 22 + i * 14} width={22} height={11} rx={1} className="dg-box" />
      ))}
      <T x={x + 129} y={y + 76} c="s">stack</T>
    </g>
  );
}

export function Switch() {
  return (
    <svg viewBox="0 0 340 266" className="dg-svg" role="img" aria-label="A context switch. A timer ring hits core 0 while it runs thread A. The kernel saves A's registers into A's record, picks thread B, and loads B's saved registers into the core. Each thread record holds where it is, what it holds, and its own stack.">
      <R at={0}>
        <Box x={110} y={24} w={120} h={60} />
        <T x={170} y={44} c="h">core 0</T>
        <T x={170} y={59} c="s">PC · SP · registers</T>
        <Tcb x={4} name="thread A" pc="0x4f2" tone="gilt" />
        <Tcb x={186} name="thread B" pc="0x9a0" tone="sage" />
        <rect x={198} y={242} width={60} height={7} rx={1} className="dg-fill-sage" />
      </R>
      <R at={0.3} pop>
        <Burst x={52} y={50} />
      </R>
      <R at={0.4}>
        <T x={52} y={30} c="g">tick → ring</T>
        <Ar x1={68} y1={52} x2={110} y2={54} />
      </R>

      <R at={0.9}>
        <Ar x1={140} y1={84} x2={84} y2={160} />
        <T x={104} y={114} c="g" a="end">① save A</T>
      </R>
      <Mv at={1.0} dx={16 - 140} dy={242 - 70} dur={1.0}>
        <rect x={16} y={242} width={60} height={7} rx={1} className="dg-fill-gilt" />
      </Mv>

      <R at={2.0}>
        <T x={170} y={128} c="a">② pick B</T>
      </R>

      <R at={2.5}>
        <Ar x1={256} y1={160} x2={200} y2={84} />
        <T x={236} y={114} c="ok" a="start">③ load B</T>
      </R>
      <Mv at={2.6} dx={140 - 198} dy={70 - 242} dur={1.0}>
        <rect x={140} y={70} width={60} height={7} rx={1} className="dg-fill-sage" />
      </Mv>
      <R at={3.6}>
        <T x={170} y={146} c="ok">now running: B</T>
      </R>
    </svg>
  );
}
