<template>
  <div class="result-grid">
    <slot name="info"></slot>
  </div>
</template>

<style>
.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--sp-4);
  padding: var(--sp-4) var(--sp-8) 8rem var(--sp-8);
  width: 100%;
}

.result-grid > div {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding: var(--sp-3);
  border-radius: var(--r-lg);
  background: transparent;
  cursor: pointer;
  transition: background var(--transition), transform var(--transition);
  min-width: 0;
}

.result-grid > div:hover {
  background: var(--bg-elevated);
  transform: translateY(-2px);
}

.result-grid > div:active {
  transform: scale(0.98);
}

.result-grid img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: var(--r-md);
  display: block;
  background: var(--bg-elevated);
  transition: box-shadow var(--transition);
}

.result-grid div:hover img {
  box-shadow: var(--shadow-md);
}

.result-grid .song-name {
  font-size: var(--fs-sm);
  font-weight: var(--fw-medium);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.result-grid .song-artist {
  font-size: var(--fs-xs);
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* fallback for <i> tags used in existing slots — exclude Font Awesome icons */
.result-grid > div i:not([class*="fa"]) {
  font-style: normal;
  font-size: var(--fs-sm);
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  display: block;
}

.result-grid > div i:not([class*="fa"]):first-of-type {
  color: var(--text-primary);
  font-weight: var(--fw-medium);
}

@media only screen and (max-width: 768px) {
  .result-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    padding: var(--sp-3) var(--sp-3) 8rem;
    gap: var(--sp-3);
  }
}
</style>
