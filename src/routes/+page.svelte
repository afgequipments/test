<script lang="ts">
	import * as Empty from "#lib/components/ui/empty/index.js";
	import * as InputGroup from "#lib/components/ui/input-group/index.js";
	import * as ToggleGroup from "#lib/components/ui/toggle-group/index.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import CartSheet from "#lib/components/CartSheet.svelte";
	import CheckoutDialog from "#lib/components/CheckoutDialog.svelte";
	import ProductCard from "#lib/components/ProductCard.svelte";
	import RemoveItemDialog from "#lib/components/RemoveItemDialog.svelte";
	import PackageSearchIcon from "@lucide/svelte/icons/package-search";
	import SearchIcon from "@lucide/svelte/icons/search";
	import ShoppingBagIcon from "@lucide/svelte/icons/shopping-bag";
	import ShoppingCartIcon from "@lucide/svelte/icons/shopping-cart";
	import XIcon from "@lucide/svelte/icons/x";
	import { toast } from "svelte-sonner";
	import { cart } from "#lib/cart.svelte.js";
	import { CATEGORIES, formatCurrency, PRODUCTS, type Product } from "#lib/data/products.js";

	let searchQuery = $state("");
	let selectedCategory = $state("All");
	let cartOpen = $state(false);
	let checkoutDialogOpen = $state(false);
	let removeDialogOpen = $state(false);
	let pendingRemoveProduct = $state<Product | null>(null);

	let filteredProducts = $derived.by(() => {
		const query = searchQuery.trim().toLowerCase();
		return PRODUCTS.filter((product) => {
			const matchesCategory =
				selectedCategory === "All" || product.category === selectedCategory;
			if (!matchesCategory) return false;
			if (!query) return true;
			return (
				product.name.toLowerCase().includes(query) ||
				product.description.toLowerCase().includes(query) ||
				product.category.toLowerCase().includes(query)
			);
		});
	});

	function handleCategoryChange(value: string) {
		selectedCategory = value || "All";
	}

	function resetFilters() {
		searchQuery = "";
		selectedCategory = "All";
	}

	function requestRemove(product: Product) {
		pendingRemoveProduct = product;
		cartOpen = false;
		removeDialogOpen = true;
	}

	function confirmRemove() {
		if (!pendingRemoveProduct) return;
		const removed = cart.removeItem(pendingRemoveProduct.id);
		removeDialogOpen = false;
		pendingRemoveProduct = null;
		if (removed) {
			toast.info(`Removed ${removed.name} from cart.`);
		}
		if (cart.items.length > 0) {
			cartOpen = true;
		}
	}

	function cancelRemove() {
		removeDialogOpen = false;
		pendingRemoveProduct = null;
		if (cart.items.length > 0) {
			cartOpen = true;
		}
	}

	function openCheckout() {
		if (cart.items.length === 0) return;
		cartOpen = false;
		checkoutDialogOpen = true;
	}
</script>

<div class="flex min-h-svh flex-col bg-background text-foreground">
	<header class="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
		<div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
			<div class="flex items-center gap-2.5">
				<div class="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
					<ShoppingBagIcon class="size-5" />
				</div>
				<div class="flex flex-col">
					<span class="text-base font-semibold leading-tight tracking-tight">FreshCart</span>
					<span class="text-xs text-muted-foreground">Minimal Gear Store</span>
				</div>
			</div>

			<div class="order-3 w-full sm:order-2 sm:max-w-md sm:flex-1">
				<InputGroup.Root>
					<InputGroup.Addon align="inline-start">
						<SearchIcon />
					</InputGroup.Addon>
					<InputGroup.Input
						type="search"
						placeholder="Search products by name, category, or feature..."
						aria-label="Search products"
						bind:value={searchQuery}
					/>
					{#if searchQuery.trim().length > 0}
						<InputGroup.Addon align="inline-end">
							<InputGroup.Button
								size="icon-xs"
								aria-label="Clear search"
								onclick={() => (searchQuery = "")}
							>
								<XIcon />
							</InputGroup.Button>
						</InputGroup.Addon>
					{/if}
				</InputGroup.Root>
			</div>

			<div class="order-2 flex items-center gap-2 sm:order-3">
				<Button variant="outline" onclick={() => (cartOpen = true)}>
					<ShoppingCartIcon data-icon="inline-start" />
					<span>Cart</span>
					<Badge variant="secondary" class="tabular-nums">{cart.totalQuantity}</Badge>
				</Button>
				{#if cart.totalQuantity > 0}
					<Button class="hidden md:inline-flex" onclick={openCheckout}>
						Checkout ({formatCurrency(cart.subtotal)})
					</Button>
				{/if}
			</div>
		</div>
	</header>

	<main class="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
		<section class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
			<div class="flex flex-col gap-1">
				<h1 class="text-2xl font-semibold tracking-tight">Product Catalog</h1>
				<p class="text-sm text-muted-foreground">
					Showing {filteredProducts.length} of {PRODUCTS.length} products
					{#if cart.totalQuantity > 0}
						· <span class="font-medium text-foreground tabular-nums">{cart.totalQuantity}</span> items in cart
					{/if}
				</p>
			</div>

			<div class="overflow-x-auto pb-1 sm:pb-0">
				<ToggleGroup.Root
					type="single"
					value={selectedCategory}
					onValueChange={handleCategoryChange}
					variant="outline"
					size="sm"
					spacing={1}
					aria-label="Filter products by category"
				>
					{#each CATEGORIES as category (category)}
						<ToggleGroup.Item value={category}>{category}</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
		</section>

		{#if filteredProducts.length === 0}
			<div class="flex flex-1 items-center justify-center py-12">
				<Empty.Root class="max-w-md border">
					<Empty.Header>
						<Empty.Media variant="icon">
							<PackageSearchIcon />
						</Empty.Media>
						<Empty.Title>No matching products</Empty.Title>
						<Empty.Description>
							No products matched "{searchQuery}" in {selectedCategory}. Try another keyword or reset your filters.
						</Empty.Description>
					</Empty.Header>
					<Empty.Content>
						<Button variant="outline" onclick={resetFilters}>Reset Search &amp; Filters</Button>
					</Empty.Content>
				</Empty.Root>
			</div>
		{:else}
			<section
				aria-label="Product list"
				class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
			>
				{#each filteredProducts as product (product.id)}
					<ProductCard {product} onOpenCart={() => (cartOpen = true)} />
				{/each}
			</section>
		{/if}
	</main>
</div>

<CartSheet
	bind:open={cartOpen}
	onRequestRemove={requestRemove}
	onRequestCheckout={openCheckout}
/>

<RemoveItemDialog
	bind:open={removeDialogOpen}
	product={pendingRemoveProduct}
	onConfirm={confirmRemove}
	onCancel={cancelRemove}
/>

<CheckoutDialog
	bind:open={checkoutDialogOpen}
	onOrderComplete={() => (cartOpen = false)}
/>
