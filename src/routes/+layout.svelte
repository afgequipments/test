<script lang="ts">
	import './layout.css';
	import favicon from '#lib/assets/favicon.svg';
	import { Toaster } from '#lib/components/ui/sonner/index.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>FreshCart — Simple Shopping Cart</title>
	<link rel="icon" href={favicon} />
</svelte:head>

<Toaster position="bottom-right" richColors />
{@render children()}
