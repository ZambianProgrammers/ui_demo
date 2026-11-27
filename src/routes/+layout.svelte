<script lang="ts">
	import '../app.css';

	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';

	import { theme } from '#lib/stores/theme.svelte.ts';
	import { onMount } from "svelte";
	import { capitalizeFirst } from '#lib/utils/strings.ts';

	let { children }: LayoutProps = $props();


	// Sync after hydration in case localStorage changed since pre-paint
    onMount(() => theme.syncFromStorage());
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="flex flex-col max-w-full min-h-dvh">
    <header>
        <div class="container flex items-center justify-between max-w-4xl mx-auto">
            <h4>{capitalizeFirst(theme.value)} Theme</h4>
            <ThemeToggle />
        </div>
    </header>

    <main class="container max-w-4xl mx-auto p-4">
        {@render children()}
    </main>

    <footer>
        <div class="container flex items-center justify-between max-w-4xl mx-auto">
            <span>developed by <a href="https://github.com/cholasimmons" target="cholasimmons" rel="noopener external">cholasimmons</a></span>
        </div>
    </footer>
</div>


<style>
    header {
        background-color: var(--cs-color-surface);
        padding: var(--cs-space-2) var(--cs-space-4);
        box-shadow: 0 2px 8px var(--cs-color-shadow);
        position: sticky;
        top: 0;
        z-index: 40;
    }
    footer {
        background-color: var(--cs-color-surface);
        padding: var(--cs-space-2) var(--cs-space-4);
        position: fixed;
        bottom: 0;
        width: 100%;
        font-size: 0.96rem;
        z-index: 30;
    }
    footer a {
        color: var(--cs-on-surface);
        text-decoration: none;
    }
    footer a:hover:not(:disabled) {
        text-decoration: underline;
    }
</style>
