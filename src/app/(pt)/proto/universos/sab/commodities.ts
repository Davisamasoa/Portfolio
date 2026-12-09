import type { Shape } from "./specimens";

// The nine sectors, set as tiles of a periodic table. Metals carry their element and atomic
// number; the others carry the ticker of their benchmark futures contract.
export const commodities: {
	name: string;
	code: string;
	// Atomic number for elements, exchange for futures tickers
	ref: string;
	kind: string;
	shape: Shape;
}[] = [
	{ name: "Iron ore", code: "Fe", ref: "26", kind: "Ferrous ore", shape: "iron" },
	{ name: "Animal protein", code: "LE", ref: "CME", kind: "Livestock", shape: "helix" },
	{ name: "Soy", code: "ZS", ref: "CBOT", kind: "Oilseeds", shape: "soy" },
	{ name: "Minerals and metals", code: "Cu", ref: "29", kind: "Base metals", shape: "pyrite" },
	{ name: "Energy", code: "CL", ref: "NYMEX", kind: "Crude & fuels", shape: "drop" },
	{ name: "Coffee", code: "KC", ref: "ICE", kind: "Softs", shape: "coffee" },
	{ name: "Gold", code: "Au", ref: "79", kind: "Precious metal", shape: "gold" },
	{ name: "Sugar", code: "SB", ref: "ICE", kind: "Softs", shape: "sugar" },
	{ name: "Corn", code: "ZC", ref: "CBOT", kind: "Grains", shape: "corn" },
];
