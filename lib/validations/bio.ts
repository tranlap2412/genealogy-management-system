import * as Yup from "yup";

export type BioFormValues = {
  time: string;
  title: string;
  description: string;
};

export function createBioSchema(): Yup.ObjectSchema<BioFormValues> {
  return Yup.object({
    time: Yup.string()
      .required("Vui lòng chọn thời gian.")
      .matches(/^\d{4}-\d{2}-\d{2}$/, "Định dạng ngày không hợp lệ (YYYY-MM-DD)."),
    title: Yup.string()
      .trim()
      .min(2, "Tiêu đề tối thiểu 2 ký tự.")
      .max(100, "Tiêu đề tối đa 100 ký tự.")
      .required("Vui lòng nhập tiêu đề."),
    description: Yup.string()
      .trim()
      .min(5, "Nội dung tối thiểu 5 ký tự.")
      .required("Vui lòng nhập nội dung."),
  }) as Yup.ObjectSchema<BioFormValues>;
}
