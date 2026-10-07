import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import type { CreateMemberPayload } from "@/lib/types/genealogy";
import type { Gender, LifeStatus } from "@/lib/types/master";
import { cn } from "@/lib/utils/index";
import { Briefcase, Calendar, Fingerprint, HeartPulse, Phone } from "lucide-react";
import { MemberDateInput } from "./MemberDateInput";

interface MemberBasicInfoFieldsProps {
    formData: Partial<CreateMemberPayload>;
    setFormData: React.Dispatch<React.SetStateAction<Partial<CreateMemberPayload>>>;
    lifeStatus: LifeStatus;
}

export function MemberBasicInfoFields({ formData, setFormData, lifeStatus }: MemberBasicInfoFieldsProps) {
    return (
        <div className="flex-1 space-y-6">
            <div className="rounded-2xl sm:rounded-[2.5rem] border border-stone-100 bg-white p-4 sm:p-10 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 h-32 w-32 bg-accent/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                <h3 className="mb-6 sm:mb-8 flex items-center gap-2 font-heading text-base sm:text-lg font-black text-stone-900 border-b border-stone-100 pb-3 sm:pb-4">
                    <Fingerprint className="h-5 w-5 text-accent" /> Thông tin cá nhân
                </h3>

                <div className="grid gap-5 sm:gap-8 sm:grid-cols-2">
                    <div className="sm:col-span-2 space-y-2">
                        <Label className="vn-label">Họ và tên <span className="text-red-500">*</span></Label>
                        <Input
                            value={formData.fullname || ""}
                            onChange={(e) => setFormData((p) => ({ ...p, fullname: e.target.value }))}
                            className="vn-input"
                            placeholder="Nguyễn Văn An"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="vn-label">Giới tính</Label>
                        <Select
                            value={formData.gender}
                            onValueChange={(val) => setFormData((p) => ({ ...p, gender: val as Gender }))}
                        >
                            <SelectTrigger className="vn-input flex">
                                <SelectValue placeholder="Chọn" />
                            </SelectTrigger>
                            <SelectContent className="rounded-xl border-stone-200 shadow-xl">
                                <SelectItem value="male">Nam</SelectItem>
                                <SelectItem value="female">Nữ</SelectItem>
                                <SelectItem value="other">Khác</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label className="vn-label">Điện thoại</Label>
                        <div className="relative">
                            <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 -translate-y-1/2 text-stone-500" />
                            <Input
                                value={formData.phone || ""}
                                onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                                placeholder="09..."
                                className="vn-input pl-9 sm:pl-10"
                            />
                        </div>
                    </div>

                    <div className="sm:col-span-2 space-y-2.5">
                        <Label className="vn-label flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5" /> Nghề nghiệp
                        </Label>
                        <Input
                            value={formData.occupation || ""}
                            onChange={(e) => setFormData((p) => ({ ...p, occupation: e.target.value }))}
                            placeholder="Ví dụ: Kỹ sư, giáo viên…"
                            className="vn-input"
                        />
                    </div>

                    <div className="space-y-2.5">
                        <Label className="vn-label flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" /> Ngày sinh
                        </Label>
                        <MemberDateInput
                            value={formData.date_of_birth || ""}
                            onChange={(val) => setFormData((p) => ({ ...p, date_of_birth: val }))}
                        />
                    </div>

                    {lifeStatus === "DECEASED" && (
                        <div className="space-y-2.5">
                            <Label className="vn-label flex items-center gap-1.5">
                                <HeartPulse className="h-3.5 w-3.5" /> Ngày mất
                            </Label>
                            <MemberDateInput
                                error
                                value={formData.date_of_death || ""}
                                onChange={(val) => setFormData((p) => ({ ...p, date_of_death: val }))}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
