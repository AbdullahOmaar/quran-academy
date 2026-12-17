import { createRoot } from 'react-dom/client'
import { translations, translateTestLocale, type TranslationKey } from './i18n'

const keys = Object.keys(translations.en) as TranslationKey[]
const root = document.getElementById('root')

if (!root) throw new Error('QPS preview root is missing.')

document.documentElement.lang = 'en'
document.documentElement.dataset.testLocale = 'qps'

createRoot(root).render(
  <main data-qps-preview="true" data-qps-total={keys.length}>
    <header>
      <h1>وِرد أكاديمي — QPS locale proof</h1>
      <p>This isolated test page renders the complete English dictionary through the test-only pseudo-locale helper. It is not part of the production app or language selector.</p>
      <div className="qps-meta">
        <span data-qps-locale>Test locale: qps</span>
        <span data-qps-count>Translation keys: {keys.length}</span>
        <span>Production languages remain Arabic and English</span>
      </div>
    </header>
    <ol aria-label="All pseudo-localized translation keys">
      {keys.map((key) => (
        <li key={key} data-qps-entry="true" data-key={key}>
          <code>{key}</code>
          <span data-qps-value="true">{translateTestLocale('qps', key)}</span>
        </li>
      ))}
    </ol>
    <footer>Test-only browser evidence. Do not persist qps or expose it as a selectable production language.</footer>
  </main>
)
