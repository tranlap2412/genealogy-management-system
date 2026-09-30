export * from "@/components/shared/vietnam-map-34/constants";

// Keeping CLAN specific maps here as they might be project-specific
export const CLAN_NETWORKS: Record<string, string[]> = {
    "nguyen": ["1", "28", "21", "11", "27", "2", "30", "33", "48", "35", "36", "34", "24", "25", "26", "23", "3", "4", "5", "6", "7", "8", "9", "10"], // 
    "le": ["24", "25", "26", "23", "30", "1", "28", "21", "35", "36", "41", "42", "43"],
    "tran": ["35", "36", "34", "30", "1", "21", "2", "3", "27", "28", "24", "25"],
    "pham": ["2", "3", "4", "1", "28", "30", "35", "36", "11", "21", "24", "48"],
};

export const CLAN_COLORS: Record<string, string> = {
    "nguyen": "#623f27",
    "le": "#b48530",
    "tran": "#1e40af",
    "pham": "#15803d",
};
