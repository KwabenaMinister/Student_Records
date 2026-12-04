export default function SetupNeeded() {
  return (
    <div className="narrow">
      <div className="content-card">
        <h2>Almost there - setup needed</h2>
        <p>The site cannot find its Supabase connection details yet.</p>
        <ol>
          <li>Copy <code>.env.example</code> to a new file named <code>.env</code>.</li>
          <li>In Supabase open <b>Project Settings &gt; API</b> and copy the Project URL and the <b>anon</b> key into <code>.env</code>.</li>
          <li>Restart <code>npm run dev</code>.</li>
        </ol>
        <p>On Netlify, add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> under <b>Site configuration &gt; Environment variables</b>, then redeploy.</p>
      </div>
    </div>
  )
}
