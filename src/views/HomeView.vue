<template>
  <div class="home">

    <!-- Hero -->
    <section class="hero">
      <div class="hero-glow" />
      <div class="hero-content">
        <div class="hero-badge">
          <i class="fas fa-circle" style="font-size:0.45rem; color: var(--accent-primary)"></i>
          Free &amp; open · Powered by YouTube
        </div>
        <h1 class="hero-title">Music the way<br/>it should be.</h1>
        <p class="hero-sub">
          Search, stream, and save any song on the planet.
          Genre filters, personal playlists, and a beautiful player — all in one place.
        </p>
        <div class="hero-actions">
          <button class="btn-primary" @click="router.push('/songs')">
            <i class="fas fa-play"></i> Start listening
          </button>
          <button class="btn-ghost" @click="router.push('/my-playlists')">
            <i class="fas fa-heart"></i> My playlists
          </button>
        </div>
      </div>
      <div class="hero-art">
        <img src="../assets/penguin.png" class="hero-penguin" />
      </div>
    </section>

    <!-- Stats bar -->
    <section class="stats-bar">
      <div class="stat">
        <span class="stat-num">∞</span>
        <span class="stat-label">Songs available</span>
      </div>
      <div class="stat-divider" />
      <div class="stat">
        <span class="stat-num">8</span>
        <span class="stat-label">Genre filters</span>
      </div>
      <div class="stat-divider" />
      <div class="stat">
        <span class="stat-num">100%</span>
        <span class="stat-label">Free forever</span>
      </div>
      <div class="stat-divider" />
      <div class="stat">
        <span class="stat-num">0</span>
        <span class="stat-label">Ads</span>
      </div>
    </section>

    <!-- Features -->
    <section class="features">
      <h2 class="section-heading">Everything you need</h2>
      <p class="section-sub">No account. No subscription. Just music.</p>

      <div class="feature-grid">
        <div class="feature-card" @click="router.push('/songs')">
          <div class="feature-icon"><i class="fas fa-music"></i></div>
          <h3>Search any song</h3>
          <p>Access the entire YouTube music library. Search by title, artist, or genre and play instantly.</p>
        </div>
        <div class="feature-card" @click="router.push('/songs')">
          <div class="feature-icon"><i class="fas fa-filter"></i></div>
          <h3>Genre filters</h3>
          <p>Browse by Pop, Hip-Hop, Rock, R&B, Electronic, Classical, and Jazz — or combine with search.</p>
        </div>
        <div class="feature-card" @click="router.push('/my-playlists')">
          <div class="feature-icon"><i class="fas fa-heart"></i></div>
          <h3>Personal playlists</h3>
          <p>Create unlimited playlists saved right in your browser. Add songs from anywhere in the app.</p>
        </div>
        <div class="feature-card" @click="router.push('/artists')">
          <div class="feature-icon"><i class="fas fa-microphone"></i></div>
          <h3>Artist pages</h3>
          <p>Discover channels, browse their full catalogue, and play or queue entire discographies.</p>
        </div>
        <div class="feature-card" @click="router.push('/playlists')">
          <div class="feature-icon"><i class="fas fa-list"></i></div>
          <h3>YouTube playlists</h3>
          <p>Browse and stream curated YouTube playlists filtered by genre. New music, always.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon"><i class="fas fa-share-alt"></i></div>
          <h3>Easy sharing</h3>
          <p>Share any song to X, WhatsApp, Discord, or email in one click directly from the player.</p>
        </div>
      </div>
    </section>

    <!-- CTA -->
    <section class="cta-section">
      <img src="../assets/penguin.png" class="cta-penguin" />
      <h2 class="cta-title">Ready to listen?</h2>
      <p class="cta-sub">Pick a genre and dive in. No sign-up needed.</p>
      <button class="btn-primary btn-lg" @click="router.push('/songs')">
        <i class="fas fa-play"></i> Open Music
      </button>
    </section>

  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
}

/* ── Hero ───────────────────────────── */
.hero {
  width: 100%;
  max-width: 1100px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--sp-8);
  padding: 6rem var(--sp-8) 5rem;
  position: relative;
}

.hero-glow {
  position: absolute;
  top: 0; left: 50%; transform: translateX(-50%);
  width: 600px;
  height: 400px;
  background: radial-gradient(ellipse at center, var(--accent-glow-subtle) 0%, transparent 70%);
  pointer-events: none;
}

.hero-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--sp-5);
  z-index: 1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  background: var(--bg-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--r-full);
  padding: var(--sp-1) var(--sp-4);
  font-size: var(--fs-xs);
  font-weight: var(--fw-medium);
  color: var(--text-secondary);
  width: fit-content;
}

.hero-title {
  font-size: clamp(2.4rem, 5vw, 3.8rem);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  line-height: 1.1;
  letter-spacing: -0.03em;
  margin: 0;
}

.hero-sub {
  font-size: var(--fs-base);
  color: var(--text-secondary);
  line-height: 1.7;
  max-width: 480px;
  margin: 0;
}

.hero-actions {
  display: flex;
  gap: var(--sp-3);
  flex-wrap: wrap;
}

.hero-art {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.hero-penguin {
  width: clamp(140px, 20vw, 220px);
  filter: drop-shadow(0 24px 48px var(--accent-glow-medium));
  animation: float 4s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-12px); }
}

/* ── Buttons ────────────────────────── */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  background: var(--accent-primary);
  color: var(--text-on-accent);
  border: none;
  border-radius: var(--r-full);
  padding: var(--sp-3) var(--sp-6);
  font-family: var(--font);
  font-size: var(--fs-sm);
  font-weight: var(--fw-semibold);
  cursor: pointer;
  transition: background var(--transition), transform var(--transition), box-shadow var(--transition);
  box-shadow: 0 4px 20px var(--accent-glow);
}

.btn-primary:hover {
  background: var(--accent-hover);
  transform: translateY(-1px);
  box-shadow: 0 6px 28px var(--accent-glow);
}

.btn-primary.btn-lg {
  font-size: var(--fs-base);
  padding: var(--sp-4) var(--sp-8);
}

.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: var(--sp-2);
  background: none;
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--r-full);
  padding: var(--sp-3) var(--sp-6);
  font-family: var(--font);
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  cursor: pointer;
  transition: border-color var(--transition), color var(--transition), transform var(--transition);
}

.btn-ghost:hover {
  border-color: var(--accent-primary);
  color: var(--text-primary);
  transform: translateY(-1px);
}

/* ── Stats bar ──────────────────────── */
.stats-bar {
  width: 100%;
  max-width: 1100px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--sp-8);
  padding: var(--sp-6) var(--sp-8);
  border-top: 1px solid var(--border-subtle);
  border-bottom: 1px solid var(--border-subtle);
  flex-wrap: wrap;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-num {
  font-size: var(--fs-xl);
  font-weight: var(--fw-bold);
  color: var(--accent-primary);
  letter-spacing: -0.02em;
  line-height: 1;
}

.stat-label {
  font-size: var(--fs-xs);
  color: var(--text-muted);
  font-weight: var(--fw-medium);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.stat-divider {
  width: 1px;
  height: 2.5rem;
  background: var(--border-color);
}

/* ── Features ───────────────────────── */
.features {
  width: 100%;
  max-width: 1100px;
  padding: 5rem var(--sp-8);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-10);
}

.section-heading {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  letter-spacing: -0.02em;
  margin: 0;
  text-align: center;
}

.section-sub {
  font-size: var(--fs-base);
  color: var(--text-secondary);
  margin: calc(-1 * var(--sp-6)) 0 0;
  text-align: center;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--sp-4);
  width: 100%;
}

.feature-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-xl);
  padding: var(--sp-6);
  display: flex;
  flex-direction: column;
  gap: var(--sp-3);
  cursor: pointer;
  transition: border-color var(--transition), transform var(--transition), box-shadow var(--transition);
}

.feature-card:hover {
  border-color: var(--accent-primary);
  transform: translateY(-3px);
  box-shadow: var(--shadow-lg);
}

.feature-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--r-lg);
  background: var(--accent-glow-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent-primary);
  font-size: 1rem;
}

.feature-card h3 {
  font-size: var(--fs-md);
  font-weight: var(--fw-semibold);
  color: var(--text-primary);
  margin: 0;
}

.feature-card p {
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  line-height: 1.65;
  margin: 0;
}

/* ── CTA ────────────────────────────── */
.cta-section {
  width: 100%;
  max-width: 1100px;
  margin: 0 var(--sp-8) 5rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--r-2xl);
  padding: 4rem var(--sp-8);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--sp-4);
  text-align: center;
  position: relative;
  overflow: hidden;
}

.cta-section::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 50% 0%, var(--accent-glow-light) 0%, transparent 65%);
  pointer-events: none;
}

.cta-penguin {
  width: 5rem;
  filter: drop-shadow(0 8px 16px var(--accent-glow-medium));
}

.cta-title {
  font-size: var(--fs-2xl);
  font-weight: var(--fw-bold);
  color: var(--text-primary);
  letter-spacing: -0.02em;
  margin: 0;
}

.cta-sub {
  font-size: var(--fs-base);
  color: var(--text-secondary);
  margin: 0;
}

/* ── Responsive ─────────────────────── */
@media (max-width: 700px) {
  .hero { flex-direction: column; padding: 3rem var(--sp-5) 2rem; text-align: center; }
  .hero-sub { max-width: 100%; }
  .hero-actions { justify-content: center; }
  .hero-art { order: -1; }
  .stat-divider { display: none; }
  .stats-bar { gap: var(--sp-5); }
  .features { padding: 3rem var(--sp-5); }
  .cta-section { margin: 0 var(--sp-5) 3rem; padding: 3rem var(--sp-5); }
}
</style>
