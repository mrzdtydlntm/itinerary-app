import PlannerFlow from '@/components/PlannerFlow';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <div className="container">
        <header className={styles.header}>
          <h1 className="heading">
            Local<span className="text-primary">Bites</span>
          </h1>
          <p className="text-muted">Discover hidden culinary gems and small economy tenants based on your vibe.</p>
        </header>

        <section className={styles.plannerSection}>
          <PlannerFlow />
        </section>
      </div>
    </main>
  );
}
