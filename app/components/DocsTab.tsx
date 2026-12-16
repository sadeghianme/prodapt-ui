import { DeploymentDiagram, SequenceDiagram } from "./Diagrams";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <h2 className="text-base font-semibold text-slate-900">{title}</h2>
    <div className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700">{children}</div>
  </section>
);

export function DocsTab() {
  return (
    <div className="space-y-5">
      <Section title="Architecture">
        <a href="/architecture.jpg" target="_blank" rel="noreferrer">
          <img
            src="/architecture.jpg"
            alt="System architecture diagram"
            className="w-full rounded-xl border border-slate-200"
          />
        </a>
        <p className="text-xs text-slate-500">
          Dataset → text synthesis → OpenAI embeddings → Chroma vector store → kNN
          retrieval → optional LLM re-rank → API → this UI. Follow-ups are first
          rewritten into one standalone query. Click to open full size.
        </p>
      </Section>

      <Section title="Request flow (search)">
        <SequenceDiagram />
        <p className="text-xs text-slate-500">
          One search = one embedding call and one Chroma query. A follow-up adds one
          LLM call to rewrite the conversation into a standalone query, and the LLM
          re-rank is an optional extra call that only runs when it is turned on.
        </p>
      </Section>

      <Section title="Deployment">
        <DeploymentDiagram />
        <p className="text-xs text-slate-500">
          Cloudflare terminates public HTTPS; Caddy sends the API paths to FastAPI and
          everything else to Next.js, which also forwards <code>/products</code> to the
          API. Both services run as containers built from the GitHub repos.
        </p>
      </Section>

      <Section title="How this app was built">
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <b>Explore the data.</b> Profiled the Amazon Fashion dataset: titles are
            always present, descriptions are sparse, and <code>categories</code> and{" "}
            <code>bought_together</code> are empty, so retrieval leans on title and
            features.
          </li>
          <li>
            <b>Ingest.</b> Each product becomes one text document (title, features,
            description). Documents are embedded with OpenAI{" "}
            <code>text-embedding-3-small</code> and upserted into a persistent Chroma
            collection (10,000 products).
          </li>
          <li>
            <b>Follow-ups.</b> The UI sends the earlier queries with each new one, and{" "}
            <code>gpt-4o-mini</code> rewrites them into one standalone search, so "in
            black" keeps its context. If that call fails, the recent queries are simply
            joined.
          </li>
          <li>
            <b>Filters.</b> Optional <code>min_rating</code> (which also needs 10+
            reviews) and <code>max_price</code> become a Chroma <code>where</code>{" "}
            filter on metadata. Rating exists for every product; price for only about
            11%, so the price filter narrows results a lot.
          </li>
          <li>
            <b>Retrieve.</b> <code>POST /recommend</code> embeds the query and runs a
            kNN search, prefetching extra candidates.
          </li>
          <li>
            <b>Re-rank (optional).</b> <code>gpt-4o-mini</code> picks the best matches
            from the candidates and writes a one-line reason for each. If the LLM
            fails, the semantic results are returned, so the endpoint never errors on
            it.
          </li>
          <li>
            <b>Browse.</b> <code>GET /products</code> pages through the catalog with no
            embedding call, so the home screen is fast and free.
          </li>
          <li>
            <b>Ship.</b> FastAPI + Next.js, each in Docker, behind Caddy on one origin;
            tests cover ingestion, retrieval, re-ranking and the API.
          </li>
        </ol>
      </Section>

      <Section title="Findings & trade-offs">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            On 5 sample queries, precision@5 was 80% for keyword, 96% for semantic and
            96% for semantic + LLM re-rank. Intent queries like "gift for a runner" are
            where semantic search wins (keyword 0/5, semantic 4/5).
          </li>
          <li>
            LLM re-rank adds a few seconds and an extra API call, but gives readable
            explanations. It reads only the top 20 candidates and explains up to 10,
            which keeps latency bounded. It is off by default.
          </li>
          <li>
            Limits: 10k-product subset, no price/rating filters (price exists for only
            ~10% of products), and local Chroma rather than a managed vector DB.
          </li>
        </ul>
      </Section>

      <Section title="Links">
        <ul className="list-disc space-y-1 pl-5">
          <li>
            API docs: <a className="underline" href="/docs">/docs</a>
          </li>
          <li>
            API repo:{" "}
            <a className="underline" href="https://github.com/sadeghianme/prodapt-api" target="_blank" rel="noreferrer">
              sadeghianme/prodapt-api
            </a>
          </li>
          <li>
            UI repo:{" "}
            <a className="underline" href="https://github.com/sadeghianme/prodapt-ui" target="_blank" rel="noreferrer">
              sadeghianme/prodapt-ui
            </a>
          </li>
        </ul>
      </Section>
    </div>
  );
}
