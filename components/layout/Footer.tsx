import { Github, Linkedin, Twitter } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-white shadow-sm border-t border-stone-200 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="space-y-4">
          <Link href="/" className="flex items-center mx-auto">
            <Image
              src="/logo-row.png"
              alt="Dòng Tộc Việt Nam"
              width={120}
              height={28}
              className="object-contain"
            />
          </Link>
          <p className="text-sm text-stone-500 leading-relaxed max-w-xs">
            dongtoc.com — định danh và truy xuất nguồn gốc gia phả dòng tộc người Việt; lưu giữ hồ sơ họ tộc minh bạch, bảo mật cho con cháu mai sau.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <Link href="/" className="text-stone-500 hover:text-stone-900 hover:bg-stone-100 p-2 rounded-full transition-all">
              <Twitter className="w-4 h-4" />
            </Link>
            <Link href="/" className="text-stone-500 hover:text-stone-900 hover:bg-stone-100 p-2 rounded-full transition-all">
              <Github className="w-4 h-4" />
            </Link>
            <Link href="/" className="text-stone-500 hover:text-stone-900 hover:bg-stone-100 p-2 rounded-full transition-all">
              <Linkedin className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-4">Nền tảng</h4>
          <ul className="space-y-2 text-sm text-stone-500">
            <li><Link href="/#features" className="hover:text-stone-900 transition-colors cursor-pointer">Tính năng</Link></li>
            <li><Link href="/explorer" className="hover:text-stone-900 transition-colors cursor-pointer">Mạng lưới gia phả</Link></li>
            <li><Link href="/#heritage" className="hover:text-stone-900 transition-colors cursor-pointer">Di sản Việt</Link></li>
            <li><Link href="/explorer" className="hover:text-stone-900 transition-colors cursor-pointer">Bảo chứng số</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-4">Tài nguyên</h4>
          <ul className="space-y-2 text-sm text-stone-500">
            <li><Link href="/" className="hover:text-stone-900 transition-colors">Tài liệu</Link></li>
            <li><Link href="/" className="hover:text-stone-900 transition-colors">Tài liệu API</Link></li>
            <li><Link href="/" className="hover:text-stone-900 transition-colors">Hướng dẫn xác thực</Link></li>
            <li><Link href="/" className="hover:text-stone-900 transition-colors">Cộng đồng</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-stone-900 uppercase tracking-widest mb-4">Pháp lý</h4>
          <ul className="space-y-2 text-sm text-stone-500">
            <li><Link href="/privacy" className="hover:text-stone-900 transition-colors cursor-pointer">Chính sách Bảo mật</Link></li>
            <li><Link href="/terms" className="hover:text-stone-900 transition-colors cursor-pointer">Điều khoản Dịch vụ</Link></li>
            <li><Link href="/faq" className="hover:text-stone-900 transition-colors cursor-pointer">Hỏi đáp (FAQ)</Link></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-stone-200 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-[13px] text-stone-500">
          © {new Date().getFullYear()} Dòng Tộc Việt Nam · dongtoc.com. Bảo lưu di sản dòng tộc và dữ liệu gia phả an toàn.
        </p>
        <div className="flex items-center gap-6 text-[13px] text-stone-500">
          <p className="flex items-center gap-1.5 hover:text-emerald-500 transition-colors">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span> Hệ thống đang ổn định
          </p>
          <p className="hover:text-stone-900 cursor-help flex items-center gap-2">
            Mạng: <a href="https://www.pionetrace.com/" target="_blank" rel="noopener noreferrer" className="text-accent underline font-bold uppercase transition-all hover:scale-105 active:scale-95">Pione Trace</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
