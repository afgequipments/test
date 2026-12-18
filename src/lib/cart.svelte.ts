import type { Product } from "#lib/data/products.js";

export interface CartItem {
	product: Product;
	quantity: number;
}

export interface AddItemResult {
	added: number;
	newQuantity: number;
	clamped: boolean;
}

export interface UpdateQuantityResult {
	status: "updated" | "confirm-remove" | "clamped";
	quantity: number;
	adjustedFrom?: number;
}

/**
 * Normalizes a requested quantity to a valid positive multiple of `step`,
 * bounded by `maxStock` (rounded down to the nearest valid multiple).
 */
export function normalizeMultiple(rawQuantity: number, step: number, maxStock: number): number {
	const safeStep = Math.max(1, Math.floor(step));
	const maxValid = Math.floor(maxStock / safeStep) * safeStep;
	if (maxValid <= 0) return 0;

	const parsed = Number.isFinite(rawQuantity) ? Math.round(rawQuantity) : safeStep;
	const roundedMultiple = Math.round(parsed / safeStep) * safeStep;
	return Math.min(maxValid, Math.max(safeStep, roundedMultiple));
}

export class CartState {
	items = $state<CartItem[]>([]);

	totalQuantity = $derived(
		this.items.reduce((sum, item) => sum + item.quantity, 0)
	);

	subtotal = $derived(
		this.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
	);

	getItemQuantity(productId: string): number {
		return this.items.find((item) => item.product.id === productId)?.quantity ?? 0;
	}

	addItem(product: Product, rawQuantity = product.step): AddItemResult {
		const step = Math.max(1, product.step);
		const addAmount = normalizeMultiple(rawQuantity, step, product.stock);
		const maxValid = Math.floor(product.stock / step) * step;

		const existing = this.items.find((item) => item.product.id === product.id);
		if (existing) {
			const desired = existing.quantity + addAmount;
			const nextQty = Math.min(maxValid, desired);
			const actuallyAdded = nextQty - existing.quantity;
			existing.quantity = nextQty;
			return {
				added: actuallyAdded,
				newQuantity: nextQty,
				clamped: desired > maxValid,
			};
		}

		this.items.push({ product, quantity: addAmount });
		return {
			added: addAmount,
			newQuantity: addAmount,
			clamped: rawQuantity > maxValid,
		};
	}

	setQuantity(productId: string, rawQuantity: number): UpdateQuantityResult {
		const item = this.items.find((entry) => entry.product.id === productId);
		if (!item) {
			return { status: "updated", quantity: 0 };
		}

		if (!Number.isFinite(rawQuantity) || rawQuantity <= 0) {
			return { status: "confirm-remove", quantity: item.quantity };
		}

		const step = Math.max(1, item.product.step);
		const maxValid = Math.floor(item.product.stock / step) * step;
		const normalized = normalizeMultiple(rawQuantity, step, item.product.stock);
		const clamped = rawQuantity > maxValid;
		const adjusted = Math.round(rawQuantity) !== normalized;

		item.quantity = normalized;
		return {
			status: clamped ? "clamped" : "updated",
			quantity: normalized,
			adjustedFrom: adjusted && !clamped ? rawQuantity : undefined,
		};
	}

	stepQuantity(productId: string, multiplierDelta: number): UpdateQuantityResult {
		const item = this.items.find((entry) => entry.product.id === productId);
		if (!item) {
			return { status: "updated", quantity: 0 };
		}

		const step = Math.max(1, item.product.step);
		const nextRaw = item.quantity + step * multiplierDelta;
		if (nextRaw <= 0) {
			return { status: "confirm-remove", quantity: item.quantity };
		}

		return this.setQuantity(productId, nextRaw);
	}

	removeItem(productId: string): Product | null {
		const idx = this.items.findIndex((item) => item.product.id === productId);
		if (idx === -1) return null;
		const [removed] = this.items.splice(idx, 1);
		return removed.product;
	}

	clear(): void {
		this.items = [];
	}
}

export const cart = new CartState();
