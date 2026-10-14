import fs from 'node:fs';
import path from 'node:path';

const SRC_URL = 'https://raw.githubusercontent.com/lamngockhuong/vietnam-3d-map/main/public/provinces.json';

const ID_MAP = {
    // 1: Hà Nội
    "Hà Nội": 1,
    // 2: Bắc Ninh (Bắc Ninh, Bắc Giang)
    "Bắc Ninh": 2, "Bắc Giang": 2,
    // 3: Quảng Ninh
    "Quảng Ninh": 3,
    // 4: Hải Phòng (Hải Phòng, Hải Dương)
    "Hải Phòng": 4, "Hải Dương": 4,
    // 5: Hưng Yên (Hưng Yên, Thái Bình)
    "Hưng Yên": 5, "Thái Bình": 5,
    // 6: Ninh Bình (Ninh Bình, Nam Định, Hà Nam)
    "Ninh Bình": 6, "Nam Định": 6, "Hà Nam": 6,
    // 7: Cao Bằng
    "Cao Bằng": 7,
    // 8: Tuyên Quang (Tuyên Quang, Hà Giang)
    "Tuyên Quang": 8, "Hà Giang": 8,
    // 9: Lào Cai (Lào Cai, Yên Bái)
    "Lào Cai": 9, "Yên Bái": 9,
    // 10: Thái Nguyên (Thái Nguyên, Bắc Kạn)
    "Thái Nguyên": 10, "Bắc Kạn": 10,
    // 11: Lạng Sơn
    "Lạng Sơn": 11,
    // 12: Phú Thọ (Phú Thọ, Vĩnh Phúc, Hòa Bình)
    "Phú Thọ": 12, "Vĩnh Phúc": 12, "Hòa Bình": 12,
    // 13: Điện Biên
    "Điện Biên": 13,
    // 14: Lai Châu
    "Lai Châu": 14,
    // 15: Sơn La
    "Sơn La": 15,
    // 16: Thanh Hóa
    "Thanh Hóa": 16,
    // 17: Nghệ An
    "Nghệ An": 17,
    // 18: Hà Tĩnh
    "Hà Tĩnh": 18,
    // 19: Quảng Trị (Quảng Trị, Quảng Bình)
    "Quảng Trị": 19, "Quảng Bình": 19,
    // 20: Huế
    "Thừa Thiên Huế": 20, "Huế": 20,
    // 21: Đà Nẵng (Đà Nẵng, Quảng Nam)
    "Đà Nẵng": 21, "Quảng Nam": 21,
    // 22: Quảng Ngãi (Quảng Ngãi, Kon Tum)
    "Quảng Ngãi": 22, "Kon Tum": 22,
    // 23: Khánh Hòa (Khánh Hòa, Ninh Thuận)
    "Khánh Hòa": 23, "Ninh Thuận": 23,
    // 24: Gia Lai (Gia Lai, Bình Định)
    "Gia Lai": 24, "Bình Định": 24,
    // 25: Đắk Lắk (Đắk Lắk, Phú Yên)
    "Đắk Lắk": 25, "Phú Yên": 25,
    // 26: Lâm Đồng (Lâm Đồng, Đắk Nông, Bình Thuận)
    "Lâm Đồng": 26, "Đắk Nông": 26, "Bình Thuận": 26,
    // 27: Tây Ninh (Tây Ninh, Long An)
    "Tây Ninh": 27, "Long An": 27,
    // 28: Đồng Nai (Đồng Nai, Bình Phước)
    "Đồng Nai": 28, "Bình Phước": 28,
    // 29: Hồ Chí Minh (Hồ Chí Minh, Bình Dương, Bà Rịa - Vũng Tàu)
    "Hồ Chí Minh": 29, "TP. Hồ Chí Minh": 29, "Bình Dương": 29, "Bà Rịa - Vũng Tàu": 29,
    // 30: Vĩnh Long (Vĩnh Long, Bến Tre, Trà Vinh)
    "Vĩnh Long": 30, "Bến Tre": 30, "Trà Vinh": 30,
    // 31: Đồng Tháp (Đồng Tháp, Tiền Giang)
    "Đồng Tháp": 31, "Tiền Giang": 31,
    // 32: An Giang (An Giang, Kiên Giang)
    "An Giang": 32, "Kiên Giang": 32,
    // 33: Cần Thơ (Cần Thơ, Hậu Giang, Sóc Trăng)
    "Cần Thơ": 33, "Hậu Giang": 33, "Sóc Trăng": 33,
    // 34: Cà Mau (Cà Mau, Bạc Liêu)
    "Cà Mau": 34, "Bạc Liêu": 34
};

async function build() {
    console.log('Fetching map data...');
    const res = await fetch(SRC_URL);
    const rawData = await res.json();

    const provinces = rawData.provinces.map(p => {
        let name = p.name;
        if (name === 'TP. Hồ Chí Minh') name = 'Hồ Chí Minh';

        const id = ID_MAP[name];
        if (!id) {
            console.warn(`No ID mapping for province: ${name}`);
        }

        // SVG Path conversion
        // The data is [[[lon, lat], ...], ...]
        // We need to convert it to SVG paths
        // We'll use the same viewBox logic as before or stick to Lon/Lat and transform in React

        return {
            id: String(id || p.id),
            name: name,
            center: p.center, // [lon, lat]
            polygons: p.polygons // Lon/Lat coordinates
        };
    });

    const output = {
        bounds: rawData.bounds,
        provinces: provinces
    };

    const outPath = path.join(process.cwd(), 'public/data/vietnam-34-provinces.json');
    fs.writeFileSync(outPath, JSON.stringify(output), 'utf8');
    console.log(`Successfully built map data at ${outPath}`);
}

build().catch(err => {
    console.error(err);
    process.exit(1);
});
