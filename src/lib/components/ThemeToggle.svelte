<script lang="ts">
	import { Moon, Sun } from "@lucide/svelte";
	import { browser } from '$app/env';
    import { onMount } from 'svelte';

    // Safe default that matches SSR output; corrected on mount in the browser
    let isDark = $state(false);

    onMount(() => {
        isDark = browser ? document.documentElement.classList.contains('dark') : false;
    });

  async function toggle(e: MouseEvent) {
    const next = isDark ? 'light' : 'dark';

    // Read the preference fresh each click — it can change at runtime
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // View Transitions path
    if (!document.startViewTransition || reduce) {
      applyTheme(next);
      return;
    }

    // Capture the click point BEFORE the snapshot
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width  / 2;
    const y = rect.top  + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, innerWidth  - x),
      Math.max(y, innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      // This runs between the two snapshots — do the DOM change here
      applyTheme(next);
    });
    await transition.ready;

    // Animate the NEW snapshot's reveal
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`
        ]
      },
      {
        duration: 800,
        easing: 'cubic-bezier(.2, .6, .4, 1)',
        pseudoElement: '::view-transition-new(root)'
      }
    );
  }

  function applyTheme(next: 'light' | 'dark') {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;

    if (reduce) {
      root.classList.add('theme-transitioning');   // your CSS: transition: none !important
    }

    isDark = next === 'dark';
    root.classList.toggle('dark', isDark);
    localStorage.setItem('cs-mode', next);

    if (reduce) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => root.classList.remove('theme-transitioning'));
        });
    }
  }
</script>

<button class="ghost sm animate-pulse" onclick={toggle} title="Toggle theme to { isDark ? ' Light' : ' Dark'} mode">
    {#if isDark}
        <Sun />
    {:else}
        <Moon />
    {/if}
</button>
