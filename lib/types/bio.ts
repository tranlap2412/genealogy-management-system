export type BioItem = {
  id: number;
  user_id: number;
  time: string;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
};

export type BioListResponse = {
  count: number;
  rows: BioItem[];
};

export type CreateBioPayload = {
  time: string;
  title: string;
  description: string;
};

export type UpdateBioPayload = Partial<CreateBioPayload>;

export type BioActionResponse = {
  message: string;
  data: BioItem;
};
