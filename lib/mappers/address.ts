export type MemberAddressFormState = {
  province_id: number | null;
  communes_id: number | null;
  street: string | null;
  latitude: string | null;
  longitude: string | null;
};

type ApiLikeAddress = {
  province_id?: number | null;
  communes_id?: number | null;
  street?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
} | null | undefined;

export function mapMemberAddressFromApi(addr: ApiLikeAddress): MemberAddressFormState {
  if (addr == null) {
    return {
      province_id: null,
      communes_id: null,
      street: null,
      latitude: null,
      longitude: null,
    };
  }
  return {
    province_id: addr?.province_id ? Number(addr.province_id) : null,
    communes_id: addr?.communes_id ? Number(addr.communes_id) : null,
    street: addr?.street || null,
    latitude: addr?.latitude != null && addr.latitude !== "" ? String(addr.latitude) : null,
    longitude: addr?.longitude != null && addr.longitude !== "" ? String(addr.longitude) : null,
  };
}
