<script lang="ts">
  const { p }: { p: string } = $props();
</script>
<span class="chip {p.toLowerCase()}">{p}</span>
