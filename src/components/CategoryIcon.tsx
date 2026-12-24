/** Simple line icons for spending categories. Inherit text colour. */
const PATHS: Record<string, string[]> = {
  dining: ["M7 3v8", "M5 3v5a2 2 0 0 0 4 0V3", "M7 11v10", "M17 3c-1.7 0-3 2-3 5s1.3 4 3 4v9", "M17 3v18"],
  groceries: ["M3 4h2l2.4 11h10.2L20 7H6.2", "M9 20a1 1 0 1 0 0-.01", "M17 20a1 1 0 1 0 0-.01"],
  gas: ["M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16", "M3 21h12", "M7 8h4", "M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3"],
  plane: ["M10.5 19.5 12 22l1.5-2.5V14l8 3v-2.5l-8-5V4a1.5 1.5 0 0 0-3 0v5.5l-8 5V17l8-3z"],
  "plane-web": ["M10.5 19.5 12 22l1.5-2.5V14l8 3v-2.5l-8-5V4a1.5 1.5 0 0 0-3 0v5.5l-8 5V17l8-3z", "M19 3h3v3", "M22 3l-4 4"],
  hotel: ["M3 19V6", "M3 15h18v4", "M21 15v-3a3 3 0 0 0-3-3h-7v6", "M7 12a1.5 1.5 0 1 0 0-.01"],
  "hotel-web": ["M3 19V6", "M3 15h18v4", "M21 15v-3a3 3 0 0 0-3-3h-7v6", "M7 12a1.5 1.5 0 1 0 0-.01", "M18 2h3v3", "M21 2l-4 4"],
  "hotel-star": ["M3 19V8", "M3 15h18v4", "M21 15v-3a3 3 0 0 0-3-3h-7v6", "M7 12a1.5 1.5 0 1 0 0-.01", "M17 2.5l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L14.1 4.6l2-.3z"],
  car: ["M5 17h14", "M3 17v-4l2-5a2 2 0 0 1 1.9-1.3h10.2A2 2 0 0 1 19 8l2 5v4", "M3 13h18", "M7 17v2", "M17 17v2", "M7 15h.01", "M17 15h.01"],
  rideshare: ["M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z", "M12 11.5a2 2 0 1 0 0-.01"],
  train: ["M6 4h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2z", "M4 11h16", "M8 15h.01", "M16 15h.01", "M8 18l-2 3", "M16 18l2 3"],
  streaming: ["M3 5h18v12H3z", "M8 21h8", "M10 8.5v5l4.5-2.5z"],
  drugstores: ["M8.5 3.5h7v5h5v7h-5v5h-7v-5h-5v-7h5z"],
  rent: ["M3 11l9-7 9 7", "M5 10v10h14V10", "M10 20v-6h4v6"],
  everything: ["M3 6h18v12H3z", "M3 10h18", "M7 15h4"],
};

export const SCENARIO_ICONS: Record<string, string> = {
  dining: "dining",
  groceries: "groceries",
  gas: "gas",
  "flights-delta": "plane",
  "flights-frontier": "plane",
  flights: "plane",
  "flights-portal": "plane-web",
  "hotels-marriott": "hotel-star",
  hotels: "hotel",
  "hotels-portal": "hotel-web",
  "car-rental": "car",
  rideshare: "rideshare",
  "other-travel": "train",
  streaming: "streaming",
  drugstores: "drugstores",
  rent: "rent",
  everything: "everything",
};

export function CategoryIcon({ name, size = 22 }: { name: string; size?: number }) {
  const paths = PATHS[name] ?? PATHS.everything;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flex: "none" }}
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
