/**
 * Mapping table from 63 original provinces to 34 new administrative units (Decision 19/2025/QĐ-TTg)
 * Values correspond to the standard API IDs (1-34)
 */
export const PROVINCE_63_TO_34_MAP: Record<string, string> = {
    "1": "1",   // Hà Nội
    "2": "3",   // Hà Giang -> Tuyên Quang
    "4": "2",   // Cao Bằng -> Cao Bằng
    "6": "8",   // Bắc Kạn -> Thái Nguyên
    "8": "3",   // Tuyên Quang -> Tuyên Quang
    "10": "7",  // Lào Cai -> Lào Cai
    "11": "4",  // Điện Biên -> Điện Biên
    "12": "5",  // Lai Châu -> Lai Châu
    "14": "6",  // Sơn La -> Sơn La
    "15": "7",  // Yên Bái -> Lào Cai
    "17": "12", // Hòa Bình -> Phú Thọ
    "19": "8",  // Thái Nguyên -> Thái Nguyên
    "20": "9",  // Lạng Sơn -> Lạng Sơn
    "22": "10", // Quảng Ninh -> Quảng Ninh
    "24": "11", // Bắc Giang -> Bắc Ninh
    "25": "12", // Phú Thọ -> Phú Thọ
    "26": "12", // Vĩnh Phúc -> Phú Thọ
    "27": "11", // Bắc Ninh -> Bắc Ninh
    "30": "13", // Hải Dương -> Hải Phòng
    "31": "13", // Hải Phòng -> Hải Phòng
    "33": "14", // Hưng Yên -> Hưng Yên
    "34": "14", // Thái Bình -> Hưng Yên
    "35": "15", // Hà Nam -> Ninh Bình
    "36": "15", // Nam Định -> Ninh Bình
    "37": "15", // Ninh Bình -> Ninh Bình
    "38": "16", // Thanh Hóa
    "40": "17", // Nghệ An
    "42": "18", // Hà Tĩnh
    "44": "19", // Quảng Bình -> Quảng Trị
    "45": "19", // Quảng Trị -> Quảng Trị
    "46": "20", // Thừa Thiên Huế -> Huế
    "47": "20", // Quảng Nam (if coded separately sometimes) -> Huế? No usually 49.
    "48": "21", // Đà Nẵng -> Đà Nẵng
    "49": "21", // Quảng Nam -> Đà Nẵng
    "51": "22", // Quảng Ngãi -> Quảng Ngãi
    "52": "23", // Bình Định -> Gia Lai
    "54": "25", // Phú Yên -> Đắk Lắk
    "56": "24", // Khánh Hòa -> Khánh Hòa
    "58": "24", // Ninh Thuận -> Khánh Hòa
    "60": "26", // Bình Thuận -> Lâm Đồng
    "62": "23", // Kon Tum -> Gia Lai
    "64": "23", // Gia Lai -> Gia Lai
    "66": "25", // Đắk Lắk -> Đắk Lắk
    "67": "26", // Đắk Nông -> Lâm Đồng
    "68": "26", // Lâm Đồng -> Lâm Đồng
    "70": "27", // Bình Phước -> Đồng Nai
    "72": "29", // Tây Ninh -> Tây Ninh
    "74": "28", // Bình Dương -> Hồ Chí Minh
    "75": "27", // Đồng Nai -> Đồng Nai
    "77": "28", // Bà Rịa - Vũng Tàu -> Hồ Chí Minh
    "79": "28", // Hồ Chí Minh -> Hồ Chí Minh
    "80": "29", // Long An -> Tây Ninh
    "82": "30", // Tiền Giang -> Đồng Tháp
    "83": "31", // Bến Tre -> Vĩnh Long
    "84": "31", // Trà Vinh -> Vĩnh Long
    "86": "31", // Vĩnh Long -> Vĩnh Long
    "87": "30", // Đồng Tháp -> Đồng Tháp
    "89": "32", // An Giang -> An Giang
    "91": "32", // Kiên Giang -> An Giang
    "92": "33", // Cần Thơ -> Cần Thơ
    "93": "33", // Hậu Giang -> Cần Thơ
    "94": "33", // Sóc Trăng -> Cần Thơ
    "95": "34", // Bạc Liêu -> Cà Mau
    "96": "34", // Cà Mau -> Cà Mau
};

export const API_TO_MAP_ID: Record<string, string> = {
    "1": "1",   // Hà Nội
    "2": "7",   // Cao Bằng
    "3": "8",   // Tuyên Quang
    "4": "13",  // Điện Biên
    "5": "14",  // Lai Châu
    "6": "15",  // Sơn La
    "7": "9",   // Lào Cai
    "8": "10",  // Thái Nguyên
    "9": "11",  // Lạng Sơn
    "10": "3",  // Quảng Ninh
    "11": "2",  // Bắc Ninh
    "12": "12", // Phú Thọ
    "13": "4",  // Hải Phòng
    "14": "5",  // Hưng Yên
    "15": "6",  // Ninh Bình
    "16": "16", // Thanh Hóa
    "17": "17", // Nghệ An
    "18": "18", // Hà Tĩnh
    "19": "19", // Quảng Trị
    "20": "20", // Huế
    "21": "21", // Đà Nẵng
    "22": "22", // Quảng Ngãi
    "23": "24", // Gia Lai
    "24": "23", // Khánh Hòa
    "25": "25", // Đắk Lắk
    "26": "26", // Lâm Đồng
    "27": "28", // Đồng Nai
    "28": "29", // Hồ Chí Minh
    "29": "27", // Tây Ninh
    "30": "31", // Đồng Tháp
    "31": "30", // Vĩnh Long
    "32": "32", // An Giang
    "33": "33", // Cần Thơ
    "34": "34"  // Cà Mau
};

export const MAP_TO_API_ID = Object.fromEntries(
    Object.entries(API_TO_MAP_ID).map(([apiId, mapId]) => [mapId, apiId])
);

export const NEW_34_PROVINCES = [
    { code: 1, name: "Thành phố Hà Nội" },
    { code: 2, name: "Tỉnh Cao Bằng" },
    { code: 3, name: "Tỉnh Tuyên Quang" },
    { code: 4, name: "Tỉnh Điện Biên" },
    { code: 5, name: "Tỉnh Lai Châu" },
    { code: 6, name: "Tỉnh Sơn La" },
    { code: 7, name: "Tỉnh Lào Cai" },
    { code: 8, name: "Tỉnh Thái Nguyên" },
    { code: 9, name: "Tỉnh Lạng Sơn" },
    { code: 10, name: "Tỉnh Quảng Ninh" },
    { code: 11, name: "Tỉnh Bắc Ninh" },
    { code: 12, name: "Tỉnh Phú Thọ" },
    { code: 13, name: "Thành phố Hải Phòng" },
    { code: 14, name: "Tỉnh Hưng Yên" },
    { code: 15, name: "Tỉnh Ninh Bình" },
    { code: 16, name: "Tỉnh Thanh Hóa" },
    { code: 17, name: "Tỉnh Nghệ An" },
    { code: 18, name: "Tỉnh Hà Tĩnh" },
    { code: 19, name: "Tỉnh Quảng Trị" },
    { code: 20, name: "Thành phố Huế" },
    { code: 21, name: "Thành phố Đà Nẵng" },
    { code: 22, name: "Tỉnh Quảng Ngãi" },
    { code: 23, name: "Tỉnh Gia Lai" },
    { code: 24, name: "Tỉnh Khánh Hòa" },
    { code: 25, name: "Tỉnh Đắk Lắk" },
    { code: 26, name: "Tỉnh Lâm Đồng" },
    { code: 27, name: "Tỉnh Đồng Nai" },
    { code: 28, name: "Thành phố Hồ Chí Minh" },
    { code: 29, name: "Tỉnh Tây Ninh" },
    { code: 30, name: "Tỉnh Đồng Tháp" },
    { code: 31, name: "Tỉnh Vĩnh Long" },
    { code: 32, name: "Tỉnh An Giang" },
    { code: 33, name: "Thành phố Cần Thơ" },
    { code: 34, name: "Tỉnh Cà Mau" },
];

export const VISUAL_CENTERS: Record<string, [number, number]> = {
    "Hà Nội": [105.78, 20.98],
    "Hồ Chí Minh": [106.65, 11.00],
    "Đà Nẵng": [108.10, 15.62],
    "Hải Phòng": [106.48, 20.85],
    "Cần Thơ": [105.72, 9.80],
    "Bắc Ninh": [106.40, 21.35],
    "Hải Dương": [106.33, 20.92],
    "Hưng Yên": [106.25, 20.65],
    "Lào Cai": [104.42, 22.05],
    "Lai Châu": [103.15, 22.32],
    "Cao Bằng": [106.15, 22.75],
    "Lạng Sơn": [106.60, 21.85],
    "Thái Nguyên": [105.82, 21.92],
    "Tuyên Quang": [105.15, 22.25],
    "Phú Thọ": [105.15, 21.12],
    "Điện Biên": [103.17, 21.45],
    "Sơn La": [103.95, 21.25],
    "Quảng Ninh": [107.25, 21.25],
    "Thanh Hóa": [105.50, 20.02],
    "Nghệ An": [104.98, 19.18],
    "Hà Tĩnh": [105.72, 18.35],
    "Huế": [107.55, 16.35],
    "Quảng Trị": [106.45, 17.4],
    "Gia Lai": [108.35, 13.95],
    "Đắk Lắk": [108.15, 12.85],
    "Lâm Đồng": [108.15, 11.65],
    "Khánh Hòa": [109, 12.17],
    "Quảng Ngãi": [108.30, 14.8],
    "An Giang": [105.15, 10.11],
    "Cà Mau": [105.22, 9.20],
    "Đồng Nai": [107.15, 11.35],
    "Tây Ninh": [106.12, 11.35],
    "Vĩnh Long": [106.25, 10.00],
    "Đồng Tháp": [105.85, 10.38],
};

export const ISLAND_LABELS = [
    { name: "QĐ. Hoàng Sa", lon: 112.5, lat: 16.5 },
    { name: "QĐ. Trường Sa", lon: 114.3, lat: 9.8 },
    { name: "Côn Đảo", lon: 106.60, lat: 8.58 },
    { name: "Phú Quốc", lon: 103.96, lat: 9.95 },
    { name: "Bạch Long Vĩ", lon: 107.72, lat: 20.09 },
    { name: "Lý Sơn", lon: 109.12, lat: 15.35 },
    { name: "Phú Quý", lon: 108.93, lat: 10.48 },
    { name: "Thổ Chu", lon: 103.48, lat: 9.25 }
];

export const CLAN_NETWORKS: Record<string, string[]> = {
    "nguyen": ["1", "28", "21", "11", "27", "2", "30", "33", "48", "35", "36", "34", "24", "25", "26", "23", "3", "4", "5", "6", "7", "8", "9", "10"],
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
