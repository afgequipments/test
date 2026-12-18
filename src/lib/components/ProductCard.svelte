<script lang="ts">
	import * as Card from "#lib/components/ui/card/index.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import MinusIcon from "@lucide/svelte/icons/minus";
	import PlusIcon from "@lucide/svelte/icons/plus";
	import ShoppingCartIcon from "@lucide/svelte/icons/shopping-cart";
	import { toast } from "svelte-sonner";
	import { cart, normalizeMultiple } from "#lib/cart.svelte.js";
	import { formatCurrency, type Product } from "#lib/data/products.js";

	interface Props {
		product: Product;
		onOpenCart: () => void;
	}

	let { product, onOpenCart }: Props = $props();

	let multiplier = $state(1);
	let imageFailed = $state(false);

	let inCartQty = $derived(cart.getItemQuantity(product.id));
	let remainingStock = $derived(Math.max(0, product.stock - inCartQty));
	let maxAddable = $derived(Math.floor(remainingStock / product.step) * product.step);
	let maxMultiplier = $derived(Math.max(1, Math.floor(maxAddable / product.step)));
	let selectedQty = $derived(Math.min(Math.max(product.step, multiplier * product.step), Math.max(product.step, maxAddable)));
	let isOutOfStock = $derived(maxAddable < product.step);

	const ProductIcon = $derived(product.icon);

	function decrement() {
		multiplier = Math.max(1, multiplier - 1);
	}

	function increment() {
		multiplier = Math.min(maxMultiplier, multiplier + 1);
	}

	function handleInputChange(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const parsed = Number(target.value);
		if (!Number.isFinite(parsed) || parsed <= 0) {
			multiplier = 1;
			target.value = String(product.step);
			return;
		}
		const normalized = normalizeMultiple(parsed, product.step, Math.max(product.step, maxAddable));
		multiplier = Math.max(1, Math.round(normalized / product.step));
		if (normalized !== Math.round(parsed) && product.step > 1) {
			toast.info(`Quantity adjusted to ${normalized} (multiples of ${product.step}).`);
		}
		target.value = String(normalized);
	}

	function handleAddToCart() {
		if (isOutOfStock) return;
		const result = cart.addItem(product, selectedQty);
		if (result.added <= 0) {
			toast.warning(`Maximum stock reached for ${product.name}.`);
			return;
		}

		const message = result.clamped
			? `Added ${result.added} × ${product.name} (stock limit reached)`
			: `Added ${result.added} × ${product.name} to cart`;

		toast.success(message, {
			description: `Cart now has ${result.newQuantity} of this item (${cart.totalQuantity} total in cart).`,
			action: {
				label: "View Cart",
				onClick: onOpenCart,
			},
		});

		multiplier = 1;
	}
</script>

<Card.Root class="group flex h-full flex-col justify-between">
	<Card.Header class="gap-3">
		<div class="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
			{#if imageFailed}
				<ProductIcon class="size-12" />
			{:else}
				<img
					src={product.image}
					alt={product.name}
					loading="lazy"
					onerror={() => (imageFailed = true)}
					class="size-full object-cover transition-transform duration-300 group-hover:scale-105"
				/>
			{/if}
		</div>
		<div class="flex flex-wrap items-center justify-between gap-2">
			<Badge variant="secondary">{product.category}</Badge>
			{#if product.step > 1}
				<Badge variant="outline">Multiples of {product.step}</Badge>
			{/if}
		</div>
		<div class="flex flex-col gap-1">
			<Card.Title class="line-clamp-1 text-base">{product.name}</Card.Title>
			<Card.Description class="line-clamp-2">{product.description}</Card.Description>
		</div>
	</Card.Header>

	<Card.Content class="flex flex-col gap-3">
		<div class="flex items-baseline justify-between gap-2">
			<span class="text-xl font-semibold tabular-nums">{formatCurrency(product.price)}</span>
			<span class="text-xs text-muted-foreground tabular-nums">
				{remainingStock} left
				{#if inCartQty > 0}
					({inCartQty} in cart)
				{/if}
			</span>
		</div>
	</Card.Content>

	<Card.Footer class="flex flex-col items-stretch gap-2.5">
		<div class="flex items-center justify-between gap-2">
			<span class="text-xs font-medium text-muted-foreground">
				Qty {product.step > 1 ? `(×${product.step})` : ""}
			</span>
			<div class="flex items-center gap-1.5">
				<Button
					variant="outline"
					size="icon-sm"
					aria-label={`Decrease quantity for ${product.name}`}
					disabled={isOutOfStock || selectedQty <= product.step}
					onclick={decrement}
				>
					<MinusIcon />
				</Button>
				<Input
					type="number"
					min={product.step}
					max={Math.max(product.step, maxAddable)}
					step={product.step}
					value={selectedQty}
					disabled={isOutOfStock}
					aria-label={`Quantity to add for ${product.name}`}
					onchange={handleInputChange}
					class="h-8 w-16 text-center tabular-nums"
				/>
				<Button
					variant="outline"
					size="icon-sm"
					aria-label={`Increase quantity for ${product.name}`}
					disabled={isOutOfStock || selectedQty >= maxAddable}
					onclick={increment}
				>
					<PlusIcon />
				</Button>
			</div>
		</div>

		<Button class="w-full" disabled={isOutOfStock} onclick={handleAddToCart}>
			<ShoppingCartIcon data-icon="inline-start" />
			{#if isOutOfStock}
				Max Stock in Cart
			{:else}
				Add {selectedQty} to Cart
			{/if}
		</Button>
	</Card.Footer>
</Card.Root>
