// STUDY COPY for Ki Arifin. Read it, do not commit it. The real file is cryptography/web/src/components/postmark.tsx

/** A round rubber stamp with the outcome of the run. */
export function Postmark({ text, good }: { text: string; good: boolean }) {
  return (
    <svg viewBox="0 0 220 150" aria-hidden="true" className={`postmark w-52 shrink-0 ${good ? "text-mail-blue" : "text-mail-red"}`}>
      <g fill="none" stroke="currentColor" strokeWidth="3">
        <circle cx="75" cy="75" r="66" />
        <circle cx="75" cy="75" r="49" strokeWidth="1.5" />
        {[45, 65, 85, 105].map(y => <path key={y} d={`M146 ${y}q9 -9 18 0t18 0t18 0t18 0`} />)}
      </g>
      <path d="M0 57h150v36H0z" fill="white" />
      <path d="M2 57h146v36H2z" fill="none" stroke="currentColor" strokeWidth="3" />
      <text x="75" y="83" textAnchor="middle" fill="currentColor" className="font-mono text-[23px] font-bold">{text}</text>
    </svg>
  );
}
