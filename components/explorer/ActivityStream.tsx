"use client";

import { cn } from "@/lib/utils";
import { Award, Database, FileText, MapPin, ShieldCheck, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";

interface Activity {
    id: string;
    type: "register" | "verify" | "update" | "node";
    user: string;
    location: string;
    time: string;
    hash: string;
    isPremium?: boolean;
}

const SAMPLE_ACTIVITIES: Activity[] = [
    { id: "1", type: "register", user: "Phạm Hữu Đ.", location: "Đồng Nai", time: "2 phút trước", hash: "0x7d2a...1f4e", isPremium: true },
    { id: "2", type: "verify", user: "Gia phả Họ Lê", location: "Hà Nội", time: "5 phút trước", hash: "0x3b1c...9a22", isPremium: true },
    { id: "3", type: "update", user: "Nguyễn Minh T.", location: "Đà Nẵng", time: "12 phút trước", hash: "0xfe8d...c5b0" },
    { id: "4", type: "register", user: "Trần Anh Q.", location: "Cần Thơ", time: "18 phút trước", hash: "0x1a4c...d3e1" },
    { id: "5", type: "node", user: "Node VN-034", location: "Sơn La", time: "25 phút trước", hash: "0x9d72...8b14" },
];

export function ActivityStream() {
    const [activities, setActivities] = useState<Activity[]>(SAMPLE_ACTIVITIES);

    useEffect(() => {
        const interval = setInterval(() => {
            const types: Activity["type"][] = ["register", "verify", "update", "node"];
            const names = ["Lê Văn", "Trần Thị", "Nguyễn Đình", "Phạm", "Hoàng", "Dương"];
            const locs = ["Hà Nội", "Hồ Chí Minh", "Huế", "Nam Định", "Hải Phòng", "Quảng Ninh"];

            const isPremium = Math.random() > 0.6;
            const newActivity: Activity = {
                id: Math.random().toString(36).substr(2, 9),
                type: types[Math.floor(Math.random() * types.length)],
                user: `${names[Math.floor(Math.random() * names.length)]} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}.`,
                location: locs[Math.floor(Math.random() * locs.length)],
                time: "Vừa xong",
                hash: `0x${Math.random().toString(16).substr(2, 4)}...${Math.random().toString(16).substr(2, 4)}`,
                isPremium
            };

            setActivities(prev => [newActivity, ...prev.slice(0, 9)]);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex flex-col h-full bg-white/70 backdrop-blur-xl border border-stone-200/60 rounded-[2.5rem] overflow-hidden shadow-2xl shadow-stone-200/30">
            <div className="p-6 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
                        <Database className="h-4 w-4" />
                    </div>
                    <h3 className="text-[11px] font-black text-stone-700 uppercase tracking-[0.2em]">Hoạt động mạng lưới</h3>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">Live</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-none p-4 space-y-2">
                {activities.map((activity, idx) => (
                    <div
                        key={activity.id}
                        className={cn(
                            "group p-3.5 rounded-2xl border border-transparent transition-all duration-500 cursor-pointer",
                            idx === 0 ? "bg-accent/5 border-accent/10 animate-fade-in" : "hover:bg-stone-50",
                            activity.isPremium && "bg-gold/5 border-gold/10"
                        )}
                    >
                        <div className="flex items-start gap-4">
                            <div className={cn(
                                "mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all group-hover:scale-110 shadow-sm",
                                activity.isPremium ? "bg-gold text-[#623f27]" :
                                    activity.type === "register" ? "bg-blue-50 text-blue-600" :
                                        activity.type === "verify" ? "bg-emerald-50 text-emerald-600" :
                                            activity.type === "update" ? "bg-stone-100 text-stone-600" :
                                                "bg-purple-50 text-purple-600"
                            )}>
                                {activity.isPremium ? <Award className="h-4.5 w-4.5" /> :
                                    activity.type === "register" ? <UserPlus className="h-4 w-4" /> :
                                        activity.type === "verify" ? <ShieldCheck className="h-4 w-4" /> :
                                            activity.type === "update" ? <FileText className="h-4 w-4" /> :
                                                <MapPin className="h-4 w-4" />}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 truncate">
                                        <p className="font-black text-[13px] text-stone-900 truncate uppercase tracking-tight">{activity.user}</p>
                                        {activity.isPremium && (
                                            <span className="text-[8px] font-black bg-gold text-[#623f27] px-1.5 py-0.5 rounded-full uppercase tracking-widest">Premium</span>
                                        )}
                                    </div>
                                    <span className="text-[10px] font-bold text-stone-400 shrink-0 uppercase tracking-tighter">{activity.time}</span>
                                </div>
                                <p className="text-[11px] text-stone-500 mt-0.5 line-clamp-1 leading-tight">
                                    {activity.type === "register" ? "Gia nhập cộng đồng tại " :
                                        activity.type === "verify" ? "Sổ cái xác định di sản " :
                                            activity.type === "update" ? "Cập nhật hồ sơ văn hiến " :
                                                "Node dữ liệu kích hoạt tại "}
                                    <span className="text-stone-800 font-bold">{activity.location}</span>
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="px-2 py-0.5 rounded-md bg-stone-100/50 border border-stone-200 text-[9px] font-mono text-stone-400 uppercase tracking-tighter">
                                        {activity.hash}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-4 bg-stone-50/80 border-t border-stone-100">
                <button className="w-full text-[9px] font-black text-stone-400 uppercase tracking-[0.25em] py-2 hover:text-accent transition-colors cursor-pointer">
                    Truy xuất sổ cái toàn quốc →
                </button>
            </div>
        </div>
    );
}
