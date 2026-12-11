export default function Page() {
  return (
    <main style={{padding: 24, fontFamily: 'system-ui, sans-serif'}}>
      <h1>Vercel Board mini swarm</h1>
      <p>Server local de Board + planner/workers con SDK. Proba <code>/api/board/events</code>.</p>
      <ul>
        <li><a href="/api/board/events">GET /api/board/events</a></li>
      </ul>
    </main>
  );
}
