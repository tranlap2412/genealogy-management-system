"use client";

import { CommonService } from "@/lib/services/common";
import { Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

type UploadKey = "front" | "back" | "selfie";

export function KycStep2Uploads(props: {
  frontImage: string;
  backImage: string;
  selfieImage: string;
  onFrontUploaded: (filename: string) => void;
  onBackUploaded: (filename: string) => void;
  onSelfieUploaded: (filename: string) => void;
}) {
  const { frontImage, backImage, selfieImage, onFrontUploaded, onBackUploaded, onSelfieUploaded } = props;
  const [uploadingKey, setUploadingKey] = useState<UploadKey | null>(null);
  const [previews, setPreviews] = useState<Record<UploadKey, string | null>>({
    front: null,
    back: null,
    selfie: null,
  });

  const frontInputRef = useRef<HTMLInputElement | null>(null);
  const backInputRef = useRef<HTMLInputElement | null>(null);
  const selfieInputRef = useRef<HTMLInputElement | null>(null);
  const frontObjectUrlRef = useRef<string | null>(null);
  const backObjectUrlRef = useRef<string | null>(null);
  const selfieObjectUrlRef = useRef<string | null>(null);

  const inputRefByKey = useMemo(
    () => ({
      front: frontInputRef,
      back: backInputRef,
      selfie: selfieInputRef,
    }),
    []
  );
  const objectUrlRefByKey = useMemo(
    () => ({
      front: frontObjectUrlRef,
      back: backObjectUrlRef,
      selfie: selfieObjectUrlRef,
    }),
    []
  );

  useEffect(() => {
    return () => {
      (Object.keys(objectUrlRefByKey) as UploadKey[]).forEach((key) => {
        const url = objectUrlRefByKey[key].current;
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, [objectUrlRefByKey]);

  const uploadFile = async (key: UploadKey, file: File) => {
    setUploadingKey(key);
    try {
      const filename = await CommonService.singleUpload(file);
      if (key === "front") onFrontUploaded(filename);
      if (key === "back") onBackUploaded(filename);
      if (key === "selfie") onSelfieUploaded(filename);
      toast.success("Tải ảnh thành công.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Tải ảnh thất bại.");
    } finally {
      setUploadingKey(null);
    }
  };

  const onPickFile = async (key: UploadKey, file?: File | null) => {
    if (!file) return;
    const prevUrl = objectUrlRefByKey[key].current;
    if (prevUrl) URL.revokeObjectURL(prevUrl);
    const objectUrl = URL.createObjectURL(file);
    objectUrlRefByKey[key].current = objectUrl;
    setPreviews((prev) => ({ ...prev, [key]: objectUrl }));
    void uploadFile(key, file);
  };

  function UploadSlot({
    k,
    label,
    placeholder,
    previewUrl,
    uploaded,
  }: {
    k: UploadKey;
    label: string;
    placeholder: string;
    previewUrl: string | null;
    uploaded: boolean;
  }) {
    return (
      <div>
        <label className="text-sm font-medium text-stone-800">{label}</label>
        <input
          ref={inputRefByKey[k]}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => void onPickFile(k, e.target.files?.[0])}
        />
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRefByKey[k].current?.click()}
          className="mt-2 flex h-28 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 text-stone-500 hover:bg-stone-100"
        >
          <div className="relative h-full w-full overflow-hidden rounded-xl">
            {previewUrl ? <Image src={previewUrl} alt="" fill unoptimized className="object-cover" /> : null}
            <div className="absolute inset-0 flex items-center justify-center p-2">
              {!previewUrl ? (
                <div className="text-center">
                  <Upload className="mx-auto h-6 w-6" />
                  <p className="mt-1 text-[13px]">
                    {uploadingKey === k ? "Đang tải..." : uploaded ? "Đã tải" : placeholder}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-[13px] text-stone-500">Ảnh rõ nét, đủ 4 góc, không lóa.</p>

      <div className="grid gap-3 sm:grid-cols-2">
        <UploadSlot
          k="front"
          label="Ảnh mặt trước giấy tờ"
          placeholder="Tải mặt trước"
          previewUrl={previews.front}
          uploaded={!!frontImage}
        />
        <UploadSlot
          k="back"
          label="Ảnh mặt sau giấy tờ"
          placeholder="Tải mặt sau"
          previewUrl={previews.back}
          uploaded={!!backImage}
        />
      </div>

      <UploadSlot
        k="selfie"
        label="Ảnh chân dung selfie"
        placeholder="Tải ảnh selfie"
        previewUrl={previews.selfie}
        uploaded={!!selfieImage}
      />
    </div>
  );
}
