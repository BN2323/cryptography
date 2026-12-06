"use client";

import Link from "next/link";
import { useState } from "react";
import { useWorkspace } from "@/components/workspace/provider";
import { ProcessWalkthrough } from "@/components/workspace/process-walkthrough";
import { decryptMessage, encryptMessage, KEY_INFO, type Packet } from "@/lib/encryption/message";
import type { Exchange } from "@/lib/security/exchange";

const hex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");

export default function MessagingPage() {
  const { run } = useWorkspace();
  const exchange = run?.exchange;
  return <><div className="page-heading"><h1>Secure Messaging</h1><p>Send a message with the agreed key material and inspect the packet Bob receives.</p></div>
    {run?.scenario && exchange?.status === "ready" && <p className="scope-note run-context">This guided run uses repeatable key material. Enter a sample message for the demonstration.</p>}
    {exchange?.status === "ready" ? <MessageLab exchange={exchange} /> : <div className="card empty"><p>{exchange ? "This exchange did not produce key material." : "Complete a successful BB84 exchange to unlock messaging."}</p><Link className="button primary" href={exchange ? "/security/" : "/simulation/"}>{exchange ? "Review security" : "Open BB84 Simulation"}</Link></div>}
  </>;
}

function MessageLab({ exchange }: { exchange: Extract<Exchange, { status: "ready" }> }) {
  const [text, setText] = useState("Meet me at the quantum lab.");
  const [packet, setPacket] = useState<Packet | null>(null);
  const [outcome, setOutcome] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  async function send(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setOutcome(null);
    setPacket(null);
    try { setPacket(await encryptMessage(exchange.alice, text)); }
    catch { setOutcome({ ok: false, text: "Encryption failed. Use localhost or HTTPS for Web Crypto." }); }
    finally { setBusy(false); }
  }
  async function open(tamper: boolean) {
    if (!packet) return;
    setBusy(true);
    const ciphertext = packet.ciphertext.slice();
    if (tamper) ciphertext[0] ^= 1;
    try { setOutcome({ ok: true, text: await decryptMessage(exchange.bob, { ...packet, ciphertext }) }); }
    catch { setOutcome({ ok: false, text: "Bob rejected the packet. Authentication failed." }); }
    finally { setBusy(false); }
  }
  return <><div className="two-column">
    <form className="card" onSubmit={send}><h2>Alice · Sender</h2><p>HKDF-SHA-256 derives an AES-256-GCM key from Alice’s BB84 output.</p><label className="field">Message<textarea rows={4} maxLength={300} required value={text} onChange={event => setText(event.target.value)} /></label><button className="button primary" disabled={busy}>Encrypt and send</button></form>
    <section className="card"><h2>Bob · Receiver</h2><p>Bob derives his own key and authenticates the packet before displaying the plaintext.</p><div className="actions"><button className="button primary" disabled={!packet || busy} onClick={() => open(false)}>Open packet</button><button className="quiet" disabled={!packet || busy} onClick={() => open(true)}>Try a tampered packet</button></div>
    {outcome && <div role="status" className={outcome.ok ? "notice" : "notice error"}>{outcome.ok && <strong>Authenticated message</strong>}<p>{outcome.text}</p></div>}</section>
  </div>
  {packet && <section className="card"><h2>Classical channel packet</h2>
    <div className="packet-transfer" aria-label="The encrypted packet travels from Alice to Bob">
      <span>Alice</span><span className="packet-lane" aria-hidden="true"><span key={hex(packet.iv)} className="packet-marker">AES-GCM</span></span><span>Bob</span>
    </div>
    <ProcessWalkthrough key={hex(packet.iv)} title="Follow the packet" steps={[
      { label: "Derive key", detail: "Alice uses HKDF with her private BB84 bits and the public salt. Bob can derive the same AES key from his own bits and that salt." },
      { label: "Encrypt", detail: "AES-GCM uses the derived key and nonce to encrypt Alice’s message and produce an authentication tag." },
      { label: "Send packet", detail: "The classical packet carries the ciphertext, tag, nonce, and salt. The AES key stays with Alice and Bob." },
      { label: "Authenticate", detail: outcome?.ok
        ? "Bob authenticated this packet and recovered the message."
        : outcome
          ? outcome.text
          : "When Bob opens the packet, AES-GCM checks the tag. Bob sees the text only if the check succeeds." },
    ]} />
    <details className="calculation-detail">
      <summary>Show how this packet was encrypted</summary>
      <ol>
        <li><strong>Derive the key.</strong> HKDF-SHA-256 combines Alice's {exchange.alice.length} Toeplitz output bits with the {packet.salt.length}-byte public salt below and the context label <code>{KEY_INFO}</code> to derive a 256-bit AES key.</li>
        <li><strong>Encrypt and tag.</strong> Web Crypto uses the AES key and the {packet.iv.length}-byte nonce below to encrypt {packet.ciphertext.length - 16} bytes of UTF-8 text. It produces {packet.ciphertext.length - 16} bytes of ciphertext and a 16-byte authentication tag.</li>
        <li><strong>Verify and decrypt.</strong> Bob derives the same AES key using his own Toeplitz output and the same salt and label. AES-GCM checks the packet before returning the text. The tamper button flips one bit and keeps the original tag, causing verification to fail.</li>
      </ol>
    </details>
    <dl className="packet">{[
    ["Ciphertext", packet.ciphertext.slice(0, -16)], ["Authentication tag", packet.ciphertext.slice(-16)],
    ["Nonce", packet.iv], ["HKDF salt", packet.salt],
  ].map(([label, bytes]) => <div key={String(label)}><dt>{String(label)}</dt><dd><code>{hex(bytes as Uint8Array)}</code></dd></div>)}</dl></section>}</>;
}
