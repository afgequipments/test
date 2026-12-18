<script lang="ts">
	import * as AlertDialog from "#lib/components/ui/alert-dialog/index.js";
	import type { Product } from "#lib/data/products.js";

	interface Props {
		open: boolean;
		product: Product | null;
		onConfirm: () => void;
		onCancel: () => void;
	}

	let { open = $bindable(false), product, onConfirm, onCancel }: Props = $props();
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Content>
		<AlertDialog.Header>
			<AlertDialog.Title>Remove item from cart?</AlertDialog.Title>
			<AlertDialog.Description>
				{#if product}
					Are you sure you want to remove <span class="font-medium text-foreground">{product.name}</span> from your shopping cart?
				{:else}
					Are you sure you want to remove this item from your shopping cart?
				{/if}
			</AlertDialog.Description>
		</AlertDialog.Header>
		<AlertDialog.Footer>
			<AlertDialog.Cancel onclick={onCancel}>Keep Item</AlertDialog.Cancel>
			<AlertDialog.Action variant="destructive" onclick={onConfirm}>
				Remove Item
			</AlertDialog.Action>
		</AlertDialog.Footer>
	</AlertDialog.Content>
</AlertDialog.Root>
