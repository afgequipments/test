<script lang="ts">
	import * as Dialog from "#lib/components/ui/dialog/index.js";
	import * as Field from "#lib/components/ui/field/index.js";
	import { Badge } from "#lib/components/ui/badge/index.js";
	import { Button } from "#lib/components/ui/button/index.js";
	import { Input } from "#lib/components/ui/input/index.js";
	import { Separator } from "#lib/components/ui/separator/index.js";
	import { Spinner } from "#lib/components/ui/spinner/index.js";
	import { Textarea } from "#lib/components/ui/textarea/index.js";
	import CheckCircle2Icon from "@lucide/svelte/icons/check-circle-2";
	import CreditCardIcon from "@lucide/svelte/icons/credit-card";
	import { toast } from "svelte-sonner";
	import { cart } from "#lib/cart.svelte.js";
	import { formatCurrency } from "#lib/data/products.js";

	interface Props {
		open: boolean;
		onOrderComplete?: () => void;
	}

	interface CompletedOrder {
		orderId: string;
		totalQuantity: number;
		totalAmount: number;
		customerName: string;
	}

	let { open = $bindable(false), onOrderComplete }: Props = $props();

	let customerName = $state("");
	let customerEmail = $state("");
	let shippingAddress = $state("");
	let submittedAttempt = $state(false);
	let isSubmitting = $state(false);
	let completedOrder = $state<CompletedOrder | null>(null);

	let nameError = $derived(
		submittedAttempt && customerName.trim().length < 2
			? "Please enter your full name."
			: ""
	);
	let emailError = $derived(
		submittedAttempt && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
			? "Please enter a valid email address."
			: ""
	);
	let addressError = $derived(
		submittedAttempt && shippingAddress.trim().length < 5
			? "Please enter a shipping address."
			: ""
	);
	let isFormValid = $derived(
		customerName.trim().length >= 2 &&
			/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim()) &&
			shippingAddress.trim().length >= 5
	);

	function resetForm() {
		customerName = "";
		customerEmail = "";
		shippingAddress = "";
		submittedAttempt = false;
		isSubmitting = false;
		completedOrder = null;
	}

	function handleOpenChange(nextOpen: boolean) {
		if (!nextOpen && !isSubmitting) {
			resetForm();
		}
	}

	async function handleCheckoutSubmit(event: SubmitEvent) {
		event.preventDefault();
		submittedAttempt = true;
		if (!isFormValid || cart.items.length === 0 || isSubmitting) return;

		isSubmitting = true;
		await new Promise((resolve) => setTimeout(resolve, 700));

		const snapshotQty = cart.totalQuantity;
		const snapshotTotal = cart.subtotal;
		const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

		completedOrder = {
			orderId,
			totalQuantity: snapshotQty,
			totalAmount: snapshotTotal,
			customerName: customerName.trim(),
		};

		cart.clear();
		isSubmitting = false;
		onOrderComplete?.();

		toast.success(`Order ${orderId} confirmed!`, {
			description: `Simulated checkout complete for ${snapshotQty} items (${formatCurrency(snapshotTotal)}).`,
		});
	}

	function closeAfterSuccess() {
		open = false;
		resetForm();
	}
</script>

<Dialog.Root bind:open onOpenChange={handleOpenChange}>
	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
		{#if completedOrder}
			<Dialog.Header>
				<div class="flex items-center gap-2">
					<Badge variant="secondary">Order Confirmed</Badge>
					<span class="text-xs text-muted-foreground">{completedOrder.orderId}</span>
				</div>
				<Dialog.Title class="flex items-center gap-2 pt-1">
					<CheckCircle2Icon class="size-5 text-primary" />
					Thank you, {completedOrder.customerName}!
				</Dialog.Title>
				<Dialog.Description>
					Your simulated order has been placed and your shopping cart has been cleared.
				</Dialog.Description>
			</Dialog.Header>

			<div class="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
				<div class="flex items-center justify-between">
					<span class="text-muted-foreground">Order Reference</span>
					<span class="font-medium tabular-nums">{completedOrder.orderId}</span>
				</div>
				<div class="flex items-center justify-between">
					<span class="text-muted-foreground">Total Quantity</span>
					<span class="font-medium tabular-nums">{completedOrder.totalQuantity} items</span>
				</div>
				<Separator />
				<div class="flex items-center justify-between text-base font-semibold">
					<span>Total Paid (Simulated)</span>
					<span class="tabular-nums">{formatCurrency(completedOrder.totalAmount)}</span>
				</div>
			</div>

			<Dialog.Footer>
				<Button class="w-full" onclick={closeAfterSuccess}>Continue Shopping</Button>
			</Dialog.Footer>
		{:else}
			<Dialog.Header>
				<Dialog.Title>Checkout Simulation</Dialog.Title>
				<Dialog.Description>
					Review your order summary and enter delivery details to complete this simulated purchase.
				</Dialog.Description>
			</Dialog.Header>

			<form class="flex flex-col gap-5" onsubmit={handleCheckoutSubmit}>
				<div class="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3.5">
					<div class="flex items-center justify-between text-xs font-medium text-muted-foreground">
						<span>Order Summary</span>
						<span>{cart.totalQuantity} total items</span>
					</div>
					<Separator />
					<div class="flex max-h-40 flex-col gap-2 overflow-y-auto py-1">
						{#each cart.items as item (item.product.id)}
							<div class="flex items-center justify-between gap-3 text-sm">
								<div class="flex min-w-0 flex-col">
									<span class="truncate font-medium">{item.product.name}</span>
									<span class="text-xs text-muted-foreground tabular-nums">
										{item.quantity} × {formatCurrency(item.product.price)}
									</span>
								</div>
								<span class="shrink-0 font-medium tabular-nums">
									{formatCurrency(item.product.price * item.quantity)}
								</span>
							</div>
						{/each}
					</div>
					<Separator />
					<div class="flex items-center justify-between text-sm font-semibold">
						<span>Grand Total</span>
						<span class="tabular-nums">{formatCurrency(cart.subtotal)}</span>
					</div>
				</div>

				<Field.FieldGroup>
					<Field.Field data-invalid={nameError ? true : undefined}>
						<Field.FieldLabel for="checkout-name">Full Name</Field.FieldLabel>
						<Input
							id="checkout-name"
							placeholder="Alex Morgan"
							bind:value={customerName}
							aria-invalid={nameError ? true : undefined}
							disabled={isSubmitting}
						/>
						{#if nameError}
							<Field.FieldError>{nameError}</Field.FieldError>
						{/if}
					</Field.Field>

					<Field.Field data-invalid={emailError ? true : undefined}>
						<Field.FieldLabel for="checkout-email">Email Address</Field.FieldLabel>
						<Input
							id="checkout-email"
							type="email"
							placeholder="alex@example.com"
							bind:value={customerEmail}
							aria-invalid={emailError ? true : undefined}
							disabled={isSubmitting}
						/>
						{#if emailError}
							<Field.FieldError>{emailError}</Field.FieldError>
						{/if}
					</Field.Field>

					<Field.Field data-invalid={addressError ? true : undefined}>
						<Field.FieldLabel for="checkout-address">Shipping Address</Field.FieldLabel>
						<Textarea
							id="checkout-address"
							rows={2}
							placeholder="742 Evergreen Terrace, Suite 4B"
							bind:value={shippingAddress}
							aria-invalid={addressError ? true : undefined}
							disabled={isSubmitting}
						/>
						{#if addressError}
							<Field.FieldError>{addressError}</Field.FieldError>
						{/if}
					</Field.Field>
				</Field.FieldGroup>

				<Dialog.Footer>
					<Button
						type="button"
						variant="outline"
						disabled={isSubmitting}
						onclick={() => (open = false)}
					>
						Cancel
					</Button>
					<Button type="submit" disabled={isSubmitting || cart.items.length === 0}>
						{#if isSubmitting}
							<Spinner data-icon="inline-start" />
							Processing...
						{:else}
							<CreditCardIcon data-icon="inline-start" />
							Confirm Order ({formatCurrency(cart.subtotal)})
						{/if}
					</Button>
				</Dialog.Footer>
			</form>
		{/if}
	</Dialog.Content>
</Dialog.Root>
