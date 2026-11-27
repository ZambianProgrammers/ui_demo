<script lang="ts">
    let { name, content, color = '#ff4488', onclick }: { name: string, content: string, color?: string, onclick?: (e: Event)=>void } = $props();
</script>

<button type="button" class="card" onclick={onclick}>
        <span class="card-header flex justify-between items-center">
            { name }
            <div class="rounded-full w-3 h-3" style="background-color: { color };"></div>
        </span>
        <span class="card-content">
            { content }
        </span>
</button>

<!-- <style>
    .theme-card {
        background-color: var(--cs-color-surface);
    }
    .theme-card .header {
        padding: var(--cs-space-2);
        font-weight: 500;
    }
    .theme-card .content {
        font-weight: 300;
        padding: var(--cs-space-2);
        background-color: var(--cs-color-canvas);
    }
</style> -->
