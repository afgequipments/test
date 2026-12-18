<script lang="ts">
	import * as Empty from "#lib/components/ui/empty/index.js";
	import * as Sheet from "#lib/components/ui/sheet/index.js";
	import * as ToggleGroup from "#lib/components/ui/toggle-group/index.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import { Separator } from "#lib/components/ui/separator/index.js";
	import MinusIcon from "@lucide/svelte/icons/minus";
	import PlusIcon from "@lucide/svelte/icons/plus";
	import ShoppingBagIcon from "@lucide/svelte/icons/shopping-bag";
	import Trash2Icon from "@lucide/svelte/icons/trash-2";
	import { toast } from "svelte-sonner";
	import { cart } from "#lib/cart.svelte.js";
	import { formatCurrency, type Product } from "#lib/data/products.js";

	interface Props {
		open: boolean;
		onRequestRemove: (product: Product) => void;
		onRequestCheckout: () => void;
	}

	let { open = $bindable(false), onRequestRemove, onRequestCheckout }: Props = $props();

	let stepMultiplierChoice = $state("1");
	let activeMultiplier = $derived(Number(stepMultiplierChoice) || 1);

	function handleMultiplierValueChange(val: string) {
		stepMultiplierChoice = val || "1";
	}

	function handleStep(product: Product, sign: 1 | -1) {
		const result = cart.stepQuantity(product.id, sign * activeMultiplier);
		if (result.status === "confirm-remove") {
			onRequestRemove(product);
			return;
		}
		if (result.status === "clamped") {
			toast.warning(`Maximum stock reached for ${product.name} (${result.quantity}).`);
		}
	}

	function handleDirectInput(product: Product, event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		const parsed = Number(target.value);
		const result = cart.setQuantity(product.id, parsed);

		if (result.status === "confirm-remove") {
			target.value = String(result.quantity);
			onRequestRemove(product);
			return;
		}

		if (result.status === "clamped") {
			toast.warning(`Adjusted ${product.name} to maximum available multiple (${result.quantity}).`);
		} else if (result.adjustedFrom !== undefined && product.step > 1) {
			toast.info(
				`${product.name} updates in multiples of ${product.step}. Adjusted to ${result.quantity}.`
			);
		}
		target.value = String(result.quantity);
	}
</script>

<Sheet.Root bind:open>
	<Sheet.Content class="flex w-full flex-col gap-0 p-0 sm:max-w-md">
		<Sheet.Header class="border-b px-6 py-4">
			<div class="flex items-center justify-between gap-2 pr-6">
				<Sheet.Title class="flex items-center gap-2">
					Shopping Cart
					<Badge variant="secondary" class="tabular-nums">
						{cart.totalQuantity} {cart.totalQuantity === 1 ? "item" : "items"}
					</Badge>
				</Sheet.Title>
			</div>
			<Sheet.Description>
				Adjust quantities by item multiples, remove items, or proceed to checkout.
			</Sheet.Description>
		</Sheet.Header>

		{#if cart.items.length === 0}
			<div class="flex flex-1 items-center justify-center p-6">
				<Empty.Root>
					<Empty.Header>
						<Empty.Media variant="icon">
							<ShoppingBagIcon />
						</Empty.Media>
						<Empty.Title>Your cart is empty</Empty.Title>
						<Empty.Description>
							Add products from the catalog to start building your order.
						</Empty.Description>
					</Empty.Header>
					<Empty.Content>
						<Button variant="outline" onclick={() => (open = false)}>
							Browse Products
						</Button>
					</Empty.Content>
				</Empty.Root>
			</div>
		{:else}
			<div class="flex items-center justify-between gap-3 border-b bg-muted/30 px-6 py-2.5">
				<span class="text-xs font-medium text-muted-foreground">Step multiplier</span>
				<ToggleGroup.Root
					type="single"
					value={stepMultiplierChoice}
					onValueChange={handleMultiplierValueChange}
					variant="outline"
					size="sm"
					spacing={1}
					aria-label="Quantity step multiplier"
				>
					<ToggleGroup.Item value="1">×1</ToggleGroup.Item>
					<ToggleGroup.Item value="2">×2</ToggleGroup.Item>
					<ToggleGroup.Item value="5">×5</ToggleGroup.Item>
				</ToggleGroup.Root>
			</div>

			<div class="flex flex-1 flex-col gap-3 overflow-y-auto px-6 py-4">
				{#each cart.items as item (item.product.id)}
					{@const stepUnit = item.product.step * activeMultiplier}
					<div class="flex flex-col gap-3 rounded-lg border bg-card p-3.5">
						<div class="flex items-start justify-between gap-3">
							<div class="flex min-w-0 items-start gap-3">
								<div class="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground">
									<img
										src={item.product.image}
										alt={item.product.name}
										class="size-full object-cover"
									/>
								</div>
								<div class="flex min-w-0 flex-col gap-0.5">
									<span class="truncate text-sm font-medium">{item.product.name}</span>
									<div class="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
										<span class="tabular-nums">{formatCurrency(item.product.price)} each</span>
										{#if item.product.step > 1}
											<Badge variant="outline" class="px-1.5 py-0 text-[10px]">
												Multiples of {item.product.step}
											</Badge>
										{/if}
									</div>
								</div>
							</div>

							<Button
								variant="ghost"
								size="icon-sm"
								aria-label={`Remove ${item.product.name} from cart`}
								onclick={() => onRequestRemove(item.product)}
							>
								<Trash2Icon class="text-destructive" />
							</Button>
						</div>

						<div class="flex items-center justify-between gap-2">
							<div class="flex items-center gap-1.5">
								<Button
									variant="outline"
									size="icon-sm"
									aria-label={`Decrease ${item.product.name} by ${stepUnit}`}
									onclick={() => handleStep(item.product, -1)}
								>
									<MinusIcon />
								</Button>
								<Input
									type="number"
									min={0}
									max={item.product.stock}
									step={item.product.step}
									value={item.quantity}
									aria-label={`Quantity for ${item.product.name}`}
									onchange={(e) => handleDirectInput(item.product, e)}
									class="h-8 w-16 text-center tabular-nums"
								/>
								<Button
									variant="outline"
									size="icon-sm"
									aria-label={`Increase ${item.product.name} by ${stepUnit}`}
									disabled={item.quantity >= Math.floor(item.product.stock / item.product.step) * item.product.step}
									onclick={() => handleStep(item.product, 1)}
								>
									<PlusIcon />
								</Button>
								{#if activeMultiplier > 1 || item.product.step > 1}
									<span class="text-xs text-muted-foreground tabular-nums">
										±{stepUnit}
									</span>
								{/if}
							</div>

							<span class="text-sm font-semibold tabular-nums">
								{formatCurrency(item.product.price * item.quantity)}
							</span>
						</div>
					</div>
				{/each}
			</div>

			<Sheet.Footer class="flex flex-col gap-3 border-t bg-muted/20 px-6 py-4">
				<div class="flex flex-col gap-1.5 text-sm">
					<div class="flex items-center justify-between text-muted-foreground">
						<span>Total Quantity</span>
						<span class="font-medium text-foreground tabular-nums">{cart.totalQuantity} items</span>
					</div>
					<div class="flex items-center justify-between text-muted-foreground">
						<span>Shipping</span>
						<span class="font-medium text-foreground">Free</span>
					</div>
					<Separator class="my-1" />
					<div class="flex items-center justify-between text-base font-semibold">
						<span>Total</span>
						<span class="tabular-nums">{formatCurrency(cart.subtotal)}</span>
					</div>
				</div>

				<Button class="w-full" onclick={onRequestCheckout}>
					Checkout ({cart.totalQuantity} items)
				</Button>
			</Sheet.Footer>
		{/if}
	</Sheet.Content>
</Sheet.Root>
