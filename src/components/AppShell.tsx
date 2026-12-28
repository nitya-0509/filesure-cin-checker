import { Database, FlaskConical, Layers, ShieldCheck, Wrench } from 'lucide-react'

const ARCHITECTURE_LAYERS = [
  {
    name: 'src/components/',
    description: 'Presentational UI components powered by React and Lucide React.',
    icon: Layers,
  },
  {
    name: 'src/engine/',
    description: 'UI-independent CIN and LLPIN validation boundaries and types.',
    icon: ShieldCheck,
  },
  {
    name: 'src/data/',
    description: 'Typed placeholder tables awaiting verified reference mappings.',
    icon: Database,
  },
  {
    name: 'src/utils/',
    description: 'Pure shared helpers with no DOM or React dependencies.',
    icon: Wrench,
  },
  {
    name: 'tests/',
    description: 'Vitest unit test suite running in the Node environment.',
    icon: FlaskConical,
  },
] as const

export function AppShell() {
  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="app-badge">
          <ShieldCheck size={18} aria-hidden="true" />
          <span>Architecture Ready</span>
        </div>
        <h1>FileSure CIN Checker</h1>
        <p className="app-subtitle">
          Project foundation is configured with clean separation between UI, validation
          engine, lookup data, utilities, and Vitest unit tests.
        </p>
      </header>

      <section className="layer-grid" aria-label="Project architecture layers">
        {ARCHITECTURE_LAYERS.map(({ name, description, icon: Icon }) => (
          <article key={name} className="layer-card">
            <Icon size={20} className="layer-icon" aria-hidden="true" />
            <div>
              <h2>
                <code>{name}</code>
              </h2>
              <p>{description}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
