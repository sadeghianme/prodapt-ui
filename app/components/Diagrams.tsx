const INK = "#0f172a";
const MUTED = "#64748b";
const LINE = "#334155";

function Defs() {
  return (
    <defs>
      <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill={LINE} />
      </marker>
    </defs>
  );
}

function Box({
  x, y, w, h, lines, fill = "#f1f5f9", stroke = "#cbd5e1",
}: { x: number; y: number; w: number; h: number; lines: string[]; fill?: string; stroke?: string }) {
  const lh = 16;
  const top = y + h / 2 - ((lines.length - 1) * lh) / 2 + 4;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={fill} stroke={stroke} />
      {lines.map((t, i) => (
        <text key={i} x={x + w / 2} y={top + i * lh} textAnchor="middle" fontSize={i === 0 ? 13 : 11} fontWeight={i === 0 ? 600 : 400} fill={i === 0 ? INK : MUTED}>
          {t}
        </text>
      ))}
    </g>
  );
}

function Line({ pts, dashed = false }: { pts: string; dashed?: boolean }) {
  return <polyline points={pts} fill="none" stroke={LINE} strokeWidth={1.5} strokeDasharray={dashed ? "5 4" : undefined} markerEnd="url(#arrow)" />;
}

export function SequenceDiagram() {
  const cols = [
    { x: 90, name: "Browser UI" },
    { x: 290, name: "FastAPI" },
    { x: 490, name: "Chroma" },
    { x: 680, name: "OpenAI Embeddings" },
    { x: 850, name: "OpenAI Chat" },
  ];
  const msg = (x1: number, x2: number, y: number, label: string, dashed = false) => (
    <g key={y}>
      <Line pts={`${x1},${y} ${x2},${y}`} dashed={dashed} />
      <text x={(x1 + x2) / 2} y={y - 6} textAnchor="middle" fontSize={11} fill={INK}>{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 960 520" className="w-full" role="img" aria-label="Sequence diagram of a search request">
      <Defs />
      {cols.map((c) => (
        <g key={c.name}>
          <Box x={c.x - 70} y={10} w={140} h={36} lines={[c.name]} fill="#e0f2fe" stroke="#7dd3fc" />
          <line x1={c.x} y1={46} x2={c.x} y2={505} stroke="#cbd5e1" strokeDasharray="4 4" />
        </g>
      ))}
      {msg(90, 290, 85, "POST /recommend {query, history, k, use_llm}")}
      <rect x={200} y={102} width={700} height={88} rx={8} fill="none" stroke="#94a3b8" strokeDasharray="3 3" />
      <text x={208} y={118} fontSize={11} fontWeight={600} fill={MUTED}>opt  history not empty</text>
      {msg(290, 850, 145, "rewrite(history + query) - gpt-4o-mini")}
      {msg(850, 290, 175, "standalone query (on error: joined queries)", true)}
      {msg(290, 680, 220, "embed(query)")}
      {msg(680, 290, 250, "query vector", true)}
      {msg(290, 490, 290, "kNN search (prefetch max(3k, 20))")}
      {msg(490, 290, 320, "candidates + distances", true)}
      <rect x={200} y={340} width={700} height={100} rx={8} fill="none" stroke="#94a3b8" strokeDasharray="3 3" />
      <text x={208} y={356} fontSize={11} fontWeight={600} fill={MUTED}>opt  use_llm = true</text>
      {msg(290, 850, 380, "rerank(query, top 20) - gpt-4o-mini, JSON out")}
      {msg(850, 290, 420, "best 10 ids + one-line reasons", true)}
      {msg(290, 90, 480, "top-k results + search_query (on LLM error: plain kNN results)", true)}
    </svg>
  );
}

export function DeploymentDiagram() {
  return (
    <svg viewBox="0 0 960 350" className="w-full" role="img" aria-label="Deployment diagram">
      <Defs />
      <rect x={350} y={20} width={420} height={315} rx={14} fill="#f8fafc" stroke="#94a3b8" strokeDasharray="5 4" />
      <text x={362} y={40} fontSize={11} fontWeight={600} fill={MUTED}>Hetzner server - Docker, shared web_proxy network</text>

      <Box x={20} y={150} w={110} h={60} lines={["Browser"]} fill="#dcfce7" stroke="#86efac" />
      <Box x={170} y={150} w={150} h={60} lines={["Cloudflare", "DNS + proxy, HTTPS"]} fill="#ffedd5" stroke="#fdba74" />
      <Box x={370} y={150} w={110} h={60} lines={["Caddy", "path routing"]} />
      <Box x={560} y={60} w={190} h={60} lines={["prodapt-ui", "Next.js :3000"]} fill="#e0f2fe" stroke="#7dd3fc" />
      <Box x={560} y={190} w={190} h={60} lines={["prodapt-api", "FastAPI :8000"]} fill="#fef3c7" stroke="#fcd34d" />
      <Box x={560} y={275} w={190} h={46} lines={["Chroma store", "baked into image, 10k products"]} fill="#e0e7ff" stroke="#a5b4fc" />
      <Box x={800} y={190} w={140} h={60} lines={["OpenAI API", "embeddings + chat"]} fill="#fee2e2" stroke="#fca5a5" />
      <Box x={20} y={270} w={110} h={50} lines={["GitHub", "api + ui repos"]} />

      <Line pts="130,180 170,180" />
      <Line pts="320,180 370,180" />
      <Line pts="480,170 520,170 520,90 560,90" />
      <Line pts="480,190 520,190 520,220 560,220" />
      <Line pts="655,120 655,190" dashed />
      <Line pts="655,250 655,275" />
      <Line pts="750,220 800,220" />
      <Line pts="130,295 350,295" dashed />

      <text x={240} y={140} textAnchor="middle" fontSize={11} fill={MUTED}>prodapt.mehdisadeghian.com</text>
      <text x={500} y={70} textAnchor="end" fontSize={11} fill={MUTED}>/ (UI)</text>
      <text x={500} y={245} textAnchor="end" fontSize={11} fill={MUTED}>/recommend /docs /health</text>
      <text x={663} y={158} fontSize={11} fill={MUTED}>/products rewrite</text>
      <text x={240} y={287} textAnchor="middle" fontSize={11} fill={MUTED}>git pull + docker compose build</text>
    </svg>
  );
}
