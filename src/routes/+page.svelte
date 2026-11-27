<script lang="ts">
	import ThemeCard from "#lib/components/ThemeCard.svelte";
	import { theme, type Theme } from '#lib/stores/theme.svelte.ts';

	const themes = [
	  { name: 'Minimal', color: '#969696',
			content: 'Modern clean ultra minimalistic theme with thin fonts and a very lean color palette.'},
	  { name: 'Sunset', color: '#FF8822',
			content: 'A warm sunset theme inspired by the night sky of Lilayi.'},
	  { name: 'Nationalist', color: '#33CC11',
			content: 'Proud and free.'}
	];

	function onChange(e: Event, themeName: string) {
	const next = themeName as Theme;
    theme.setWithWipe(next).catch((err) => console.error(`theme wipe to ${next} failed`, err));;
    // ← animated theme switch
      // theme.set(themeName as Theme);
    }
</script>

<div class="py-8">
    <div>
        <h1 class="mb-4">New SvelteKit app</h1>
        <code>Testing manual themes</code>
        <p>Click the theme toggle button in the top right to test the View Transitions API page mask animation</p>
    </div>

    <section class="grid grid-cols-1 md:grid-cols-2 gap-4 my-8">
        <span class="md:col-span-2 py-2">
            <h3>Themes</h3>
        </span>
        {#each themes as theme, i (i)}
            <div>
                <ThemeCard name={theme.name} content={theme.content} color={theme.color} onclick={(e: Event) => onChange(e, theme.name.toLowerCase())} />
            </div>
        {/each}
    </section>

    <hr/>

    <div class="py-6">
        <h3>What's happening here?</h3>
        <p>This project utilizes Tailwind CSS for it's layout utilities.<br/>
            The above themes are hand designed using manually curated design tokens, unique fonts per theme, and a cool dark/light mode toggle animation, inspired by <a href="https://skeleton.dev" target="skeletonui" rel="noopener external">Skeleton UI</a>.
        </p>
    </div>

    <div class="hidden max-w-lg mx-auto">
        <div class="card">
            <div class="card-header">
                Card Title
            </div>
            <div class="card-content py-24">
                Card content goes here...
            </div>
            <div class="card-footer">
                <button class="button">Action</button>
            </div>
        </div>

        <span class="mif-home"></span>
        <span class="mif-user mif-2x"></span>
    </div>
</div>


<style>
    code {
        background-color: var(--cs-color-accent);
        color: var(--cs-on-accent);
        padding: 0.25rem var(--cs-space-4);
        border-radius: var(--cs-radius-sm);
    }
</style>
