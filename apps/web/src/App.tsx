import { tokens } from './tokens';

export default function App() {
  return (
    <main
      style={{
        minHeight: '100dvh',
        background: tokens.color.ivory,
        color: tokens.color.primary,
        fontFamily: 'Cairo, system-ui, sans-serif',
        display: 'grid',
        placeItems: 'center',
        padding: tokens.spacing.lg,
      }}
    >
      <section
        style={{
          background: '#fff',
          borderRadius: tokens.radius.card,
          padding: tokens.spacing.lg,
          maxWidth: 375,
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 8px 32px rgba(16,47,42,.12)',
        }}
      >
        <h1 style={{ margin: 0, fontSize: 28 }}>أكاديمية تحفيظ قرآن</h1>
        <p style={{ color: tokens.color.interactive }}>قريبًا — هيكل Sprint 02 التحضيري</p>
        <p style={{ color: tokens.color.gold, fontSize: 13 }}>
          الإصدار {__APP_VERSION__} — بُني {__BUILD_TIME__}
        </p>
      </section>
    </main>
  );
}
