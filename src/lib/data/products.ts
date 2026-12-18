import type { Component } from "svelte";
import HeadphonesIcon from "@lucide/svelte/icons/headphones";
import KeyboardIcon from "@lucide/svelte/icons/keyboard";
import LampDeskIcon from "@lucide/svelte/icons/lamp-desk";
import SpeakerIcon from "@lucide/svelte/icons/speaker";
import CableIcon from "@lucide/svelte/icons/cable";
import LightbulbIcon from "@lucide/svelte/icons/lightbulb";
import MicIcon from "@lucide/svelte/icons/mic";
import MouseIcon from "@lucide/svelte/icons/mouse";

export type ProductCategory = "Audio" | "Workspace" | "Accessories" | "Smart Home";

export interface Product {
	id: string;
	name: string;
	category: ProductCategory;
	price: number;
	description: string;
	/** Order multiple (step) required when adding or updating quantity */
	step: number;
	stock: number;
	image: string;
	icon: Component<{ class?: string }>;
}

export const CATEGORIES: readonly ("All" | ProductCategory)[] = [
	"All",
	"Audio",
	"Workspace",
	"Accessories",
	"Smart Home",
];

export const PRODUCTS: Product[] = [
	{
		id: "prod-headphones",
		name: "Studio ANC Headphones",
		category: "Audio",
		price: 149.0,
		description: "Over-ear active noise cancelling headphones with 40-hour battery life.",
		step: 1,
		stock: 25,
		image: "/images/products/headphones.jpg",
		icon: HeadphonesIcon,
	},
	{
		id: "prod-keyboard",
		name: "Tactile Mechanical Keyboard",
		category: "Workspace",
		price: 119.0,
		description: "Compact 75% wireless mechanical keyboard with hot-swappable switches.",
		step: 1,
		stock: 18,
		image: "/images/products/keyboard.jpg",
		icon: KeyboardIcon,
	},
	{
		id: "prod-usb-cable",
		name: "Braided USB-C Cable",
		category: "Accessories",
		price: 9.5,
		description: "100W fast-charging braided USB-C cable (sold in multiples of 2).",
		step: 2,
		stock: 40,
		image: "/images/products/usb-cable.jpg",
		icon: CableIcon,
	},
	{
		id: "prod-smart-bulb",
		name: "Warm Smart LED Bulb",
		category: "Smart Home",
		price: 14.0,
		description: "Tunable Matter-ready LED bulb for ambient room lighting (multiples of 3).",
		step: 3,
		stock: 36,
		image: "/images/products/smart-bulb.jpg",
		icon: LightbulbIcon,
	},
	{
		id: "prod-desk-lamp",
		name: "Minimalist LED Desk Lamp",
		category: "Workspace",
		price: 64.0,
		description: "Stepless dimming task lamp with glare-free asymmetric optics.",
		step: 1,
		stock: 15,
		image: "/images/products/desk-lamp.jpg",
		icon: LampDeskIcon,
	},
	{
		id: "prod-mic",
		name: "Podcast USB Condenser Mic",
		category: "Audio",
		price: 89.0,
		description: "Cardioid condenser microphone with built-in gain knob and mute button.",
		step: 1,
		stock: 20,
		image: "/images/products/mic.jpg",
		icon: MicIcon,
	},
	{
		id: "prod-mouse",
		name: "Ergonomic Wireless Mouse",
		category: "Accessories",
		price: 45.0,
		description: "Quiet-click precision mouse with dual Bluetooth and 2.4GHz receiver (multiples of 2).",
		step: 2,
		stock: 30,
		image: "/images/products/mouse.jpg",
		icon: MouseIcon,
	},
	{
		id: "prod-speaker",
		name: "Compact Smart Speaker",
		category: "Smart Home",
		price: 79.0,
		description: "Room-filling 360-degree wireless speaker with voice assistant support.",
		step: 1,
		stock: 22,
		image: "/images/products/speaker.jpg",
		icon: SpeakerIcon,
	},
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
});

export function formatCurrency(amount: number): string {
	return currencyFormatter.format(amount);
}
