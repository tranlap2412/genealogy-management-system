export type CommonSingleUploadResult = {
  filename?: string;
  file_name?: string;
  name?: string;
  url?: string;
  path?: string;
  [key: string]: unknown;
};

export type CommonSingleUploadResponse = {
  file?: CommonSingleUploadResult | string;
  file_name?: CommonSingleUploadResult | string;
  filename?: CommonSingleUploadResult | string;
  url?: CommonSingleUploadResult | string;
  name?: CommonSingleUploadResult | string;
  [key: string]: unknown;
};

export type MasterLocalItem = {
  id?: number;
  code?: string;
  province_code?: string;
  name?: string;
  [key: string]: unknown;
};

export type MasterOption = {
  label: string;
  value: string;
};

export type MasterCategory = {
  map: Record<string, string>;
  options: MasterOption[];
};

export type MasterStatusData = Record<string, MasterCategory>;

/** Generic master status row - simplified view. */
export type MasterStatusItem = MasterStatusData;
