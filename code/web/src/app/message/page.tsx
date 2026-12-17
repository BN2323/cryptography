// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/app/message/page.tsx

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useSession } from "@/components/session";
import { decrypt, encrypt, type Packet } from "@/lib/message";

const toHex = (bytes: Uint8Array) => Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join(" ");

export default function MessagePage() {
  const { run } = useSession();
  const [text, setText] = useState("Hello Bob");
  const [packet, setPacket] = useState<Packet | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const key = run?.key.status === "ready" ? run.key : null;

  if (!key) {
    return (
      <>
        <h1>Send a message</h1>
        <section className="letter grid gap-2 text-lg">
          <h2>No safe key, so no message</h2>
          <p>{run ? "The last run did not make a safe key." : "Alice and Bob have not made a key yet."} <Link href="/" className="link">Run BB84</Link></p>
        </section>
      </>
    );
  }

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!key) return;
    setOpened(null);
    setPacket(await encrypt(key.aliceKey, text));
  }

  async function open() {
    if (key && packet) setOpened(await decrypt(key.bobKey, packet));
  }

  return (
    <>
      <div className="grid gap-2">
        <h1>Send a message</h1>
        <p className="max-w-2xl text-lg">Alice and Bob both have the key from the last BB84 run. The key itself is never sent.</p>
      </div>
      <form onSubmit={send} className="letter grid gap-5">
        <h2>1. Alice locks the message</h2>
        <label className="grid gap-2">Message
          <textarea required maxLength={500} rows={3} className="input font-mono text-xl" value={text} onChange={event => { setText(event.target.value); setPacket(null); setOpened(null); }} />
        </label>
        <div><button className="button">Encrypt and send</button></div>
      </form>
      {packet && <>
        <section className="sheet grid gap-4">
          <h2>2. What Eve sees on the way</h2>
          <p className="max-h-40 overflow-y-auto bg-paper p-5 font-mono break-words">{toHex(packet.ciphertext)}</p>
          <p>Locked with AES-256. Without the key, Eve cannot read it.</p>
        </section>
        <section className="letter grid gap-5">
          <h2>3. Bob opens it with his key</h2>
          {opened === null
            ? <div><button type="button" className="button" onClick={open}>Decrypt</button></div>
            : <p className="border-l-4 border-mail-blue pl-4 font-mono text-2xl break-words whitespace-pre-wrap" role="status">{opened}</p>}
        </section>
      </>}
    </>
  );
}
