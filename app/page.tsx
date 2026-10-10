import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2, Plus,
  Quote,
  Shield
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Navbar />

      <main className="grow">
        {/* HERO SECTION - SPLIT LAYOUT */}
        <section className="relative pt-28 pb-16 lg:pt-48 lg:pb-32 px-4 sm:px-6 overflow-hidden">
          <div className="max-w-[1350px] mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
            <div className="flex-1 text-center lg:text-left z-10">
              <div className="mb-8 animate-fade-in">
                <h2 className="text-[13px] font-bold text-accent uppercase tracking-[0.15em] flex items-center gap-3 justify-center lg:justify-start">
                  <span className="w-8 h-px bg-accent/30"></span>
                  Dòng Tộc Việt Nam · dongtoc.com
                </h2>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-7xl font-heading font-extrabold mb-8 leading-[1.2] md:leading-[1.1] tracking-tight text-stone-900 animate-fade-in [animation-delay:0.2s] [animation-fill-mode:forwards]">
                Định danh và truy xuất{" "}
                <span className="text-accent italic">nguồn gốc</span>{" "}
                <span className="underline decoration-accent/30 underline-offset-8">dòng tộc người Việt</span>
              </h1>

              <div className="mb-10 max-w-lg rounded-r-xl border-l-4 border-accent/40 bg-accent/5 p-4 animate-fade-in [animation-delay:0.3s] [animation-fill-mode:forwards] lg:mx-0 mx-auto">
                <Quote className="mb-2 h-6 w-6 text-accent/20" />
                <p className="text-stone-700 italic text-lg leading-relaxed">
                  &quot;Con người có tổ có tông, như cây có cội như sông có nguồn&quot;
                </p>
                <p className="text-[12px] font-bold text-accent uppercase tracking-[0.18em] mt-2 text-right">— Ca dao Việt Nam</p>
              </div>

              <p className="text-lg text-stone-500 mb-12 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium animate-fade-in [animation-delay:0.4s] [animation-fill-mode:forwards]">
                Hệ thống định danh dòng tộc được bảo chứng bởi công nghệ chuỗi khối. Nơi mỗi thành viên được cấp một Mã định danh số duy nhất, đảm bảo tính nguyên bản và truy xuất cội nguồn linh thiêng.
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-4 animate-fade-in [animation-delay:0.6s] [animation-fill-mode:forwards]">
                <Link href="/register" className="btn-primary w-full rounded-full px-6 py-4 md:px-10 md:py-5 text-[13px] md:text-sm uppercase tracking-widest shadow-[0_4px_0_0_var(--color-accent-dark)] md:shadow-[0_6px_0_0_var(--color-accent-dark)] sm:w-auto">
                  Tạo Gia Phả Mới <ArrowRight className="h-3 w-3" />
                </Link>
                <Link href="#heritage" className="w-full sm:w-auto px-6 py-4 md:px-10 md:py-5 bg-white border border-stone-200 text-stone-900 rounded-full font-bold text-[13px] md:text-sm uppercase tracking-widest hover:bg-stone-50 transition-all flex items-center justify-center gap-3">
                  Tìm hiểu thêm
                </Link>
              </div>
            </div>

            <div className="flex-1 w-full relative z-10 animate-fade-in [animation-delay:0.8s] [animation-fill-mode:forwards]">
              <div className="relative group p-4 border border-stone-200 rounded-[3rem] bg-white">
                <div className="absolute inset-0 bg-[url('/vintage-doc.png')] opacity-[0.05] bg-repeat bg-size-[150px_150px] z-0 rounded-[3rem]"></div>
                <div className="relative overflow-hidden rounded-[2.5rem] border border-stone-200 shadow-2xl aspect-4/5 sm:aspect-4/3 lg:aspect-square group/img z-10">
                  <Image
                    src="/hero-book.png"
                    alt="Sách Gia Phả Việt Nam cổ"
                    fill
                    priority
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-transparent transition-all duration-700"></div>
                  <div className="absolute inset-x-0 bottom-0 p-8 bg-linear-to-t from-stone-950/80 via-stone-950/20 to-transparent">
                    <p className="text-[12px] font-bold text-white uppercase tracking-widest mb-1">Hiện vật kỹ thuật số</p>
                    <p className="text-white italic text-lg leading-tight lg:text-xl">Hồ sơ Gia tộc Họ Nguyễn <br /><span className="text-sm not-italic font-sans opacity-80">(Chi Trưởng - Đời 12)</span></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ZIG-ZAG SECTION 1 - WAX SEAL */}
        <section id="features" className="py-24 lg:py-32 px-6 bg-white border-y border-stone-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[url('/vintage-doc.png')] opacity-[0.03] pointer-events-none"></div>
          <div className="max-w-[1350px] mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <div className="flex-1 order-2 lg:order-1">
              <div className="relative group p-4 border border-stone-200 rounded-[3rem] bg-white">
                <div className="absolute inset-0 bg-[url('/vintage-doc.png')] opacity-[0.05] bg-repeat bg-size-[150px_150px] z-0 rounded-[3rem]"></div>
                <div className="relative overflow-hidden rounded-[2.5rem] border border-stone-200 shadow-2xl aspect-square lg:aspect-square group/img z-10">
                  <Image
                    src="/wax-seal.png"
                    alt="Con dấu đỏ Họ tộc Việt"
                    fill
                    className="object-cover transition-transform duration-1000 group-hover:scale-105"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 order-1 lg:order-2 space-y-8">
              <h2 className="text-[13px] font-bold text-accent uppercase tracking-[0.15em] flex items-center gap-3">
                <span className="w-8 h-px bg-accent/30"></span>
                Tính năng nổi bật
              </h2>
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-stone-900 leading-tight">
                Chứng thực từng <br className="hidden sm:block" /><span className="italic text-stone-500">Dòng tộc & Cá thể</span>
              </h3>
              <p className="text-lg text-stone-500 leading-relaxed font-medium">
                Ứng dụng giải pháp <span className="text-accent font-bold">Pione Trace</span> — hạ tầng số hàng đầu cho định danh và xác thực. Mọi biến động trong phả hệ được ghi nhận tự động vào <span className="italic text-stone-500">Hồ sơ Di sản Số</span>, bảo chứng bởi chuỗi khối bảo mật tuyệt đối, chống làm giả hồ sơ hậu kiểm.
              </p>

              <ul className="space-y-6 pt-4">
                {[
                  { title: 'Dữ liệu lưu trữ & Mã hoá trên Pione Trace', text: 'Mọi dữ liệu phả hệ được mã hoá đầu-cuối và lưu trữ an toàn trên hạ tầng Pione Trace, đảm bảo tính riêng tư vĩnh viễn.' },
                  { title: 'Truy xuất nguồn gốc linh thiêng', text: 'Dòng thời gian của dòng tộc được minh bạch hóa, giúp con cháu đời sau dễ dàng tìm về cội nguồn chính xác.' },
                  { title: 'Mã định danh Dòng tộc Số', text: 'Tạo lập một căn cước số riêng biệt cho gia tộc, được công nhận và bảo vệ bởi hạ tầng chuỗi khối (blockchain) tiên phong.' },
                  { title: 'Lựa chọn lưu trữ linh hoạt (Hybrid Cloud)', text: 'Có 2 lựa chọn: Sử dụng hệ thống bảo mật của Pione hoặc tích hợp Cloud cá nhân. Pione sẽ hỗ trợ tích hợp và hướng dẫn bạn tự quản lý thông tin của mình.' }
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-4">
                    <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-accent/30 bg-accent/10">
                      <CheckCircle2 className="w-3 h-3 text-accent" />
                    </div>
                    <div>
                      <p className="font-bold text-stone-900 mb-1 leading-tight">{item.title}</p>
                      <p className="text-sm text-stone-500 leading-relaxed italic">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ZIG-ZAG SECTION 2 - FAMILY ALBUM */}
        <section id="heritage" className="py-24 lg:py-32 px-6 relative overflow-hidden">
          <div className="pointer-events-none absolute left-0 top-1/2 h-96 w-96 rounded-full bg-accent/5 blur-[120px]"></div>
          <div className="max-w-[1350px] mx-auto flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <div className="flex-1 space-y-8">
              <h2 className="text-[13px] font-bold text-emerald-700 uppercase tracking-[0.15em] flex items-center gap-3">
                <span className="w-8 h-px bg-emerald-700/30"></span>
                Di sản gia đình
              </h2>
              <h3 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-extrabold text-stone-900 leading-tight">
                Cầu nối giữa <br className="hidden sm:block" /><span className="italic text-stone-500">Quá khứ & Tương lai</span>
              </h3>
              <p className="text-lg text-stone-500 leading-relaxed font-medium">
                Chúng tôi dựng một không gian số dành riêng cho họ tộc người Việt: không chỉ tên tuổi hay năm sinh — mà cả câu chuyện nguồn cội, giá trị gia đạo và mối liên kết giữa các thế hệ, để con cháu luôn biết mình thuộc về dòng tộc nào.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div className="space-y-2 rounded-2xl border border-accent/20 bg-accent/5 p-6 transition-colors hover:bg-accent/10">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
                    <BookOpen className="h-5 w-5 text-accent" />
                  </div>
                  <p className="text-3xl font-heading font-bold text-stone-900">36tr+</p>
                  <p className="text-[12px] font-bold text-stone-500 uppercase tracking-widest leading-relaxed">Hồ sơ di sản</p>
                </div>
                <div className="p-6 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-2 hover:bg-emerald-50 transition-colors">
                  <div className="w-10 h-10 bg-emerald-100/80 rounded-full flex items-center justify-center mb-4">
                    <Shield className="w-5 h-5 text-emerald-700" />
                  </div>
                  <p className="text-3xl font-heading font-bold text-stone-900">99.9%</p>
                  <p className="text-[12px] font-bold text-stone-500 uppercase tracking-widest leading-relaxed">Đã bảo chứng bởi Pione Trace</p>
                </div>
              </div>

              <div className="pt-8">
                <Link href="/register" className="group relative inline-flex w-full items-center justify-between overflow-hidden rounded-2xl border border-transparent bg-white p-6 shadow transition-all duration-500 hover:border-accent/30 hover:shadow-md">
                  <div className="absolute inset-0 bg-accent/5 opacity-0 transition-opacity group-hover:opacity-100"></div>
                  <div className="relative z-10 flex flex-col items-start gap-1">
                    <span className="text-[12px] font-bold text-accent uppercase tracking-[0.3em]">Bắt đầu hành trình</span>
                    <span className="text-lg font-heading font-bold text-stone-900">Khơi nguồn lịch sử gia đình</span>
                  </div>
                  <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white shadow-lg transition-colors group-hover:bg-accent-dark">
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              </div>
            </div>

            <div className="flex-1">
              <div className="relative group p-4 border border-stone-200 rounded-[3rem] bg-white">
                <div className="absolute inset-0 bg-[url('/vintage-doc.png')] opacity-[0.05] bg-repeat bg-size-[150px_150px] z-0 rounded-[3rem]"></div>
                <div className="relative overflow-hidden rounded-[2.5rem] border border-stone-200 shadow-2xl aspect-square z-10">
                  <Image src="/family-album.png" alt="Gia đình Việt đa thế hệ" fill className="object-cover" />
                  <div className="absolute inset-0 bg-linear-to-t from-stone-950/40 via-transparent to-transparent"></div>
                  <div className="absolute bottom-6 left-6 right-6 p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                    <p className="text-white text-sm font-medium italic text-center">&quot;Để biết mình sẽ đi đâu, hãy nhớ mình sinh ra từ đâu.&quot;</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* FINAL CTA SECTION */}
        <section id="about" className="py-20 lg:py-40 px-4 sm:px-6 bg-[url('/vintage-doc.png')] bg-repeat bg-fixed opacity-[0.98]">
          <div className="max-w-5xl mx-auto bg-stone-50/90 backdrop-blur-xl rounded-[2.5rem] sm:rounded-[3rem] p-8 sm:p-12 md:p-24 text-center border border-stone-200 relative shadow-2xl group overflow-hidden">
            <div className="absolute -right-10 -top-10 h-64 w-64 rounded-full bg-accent/5 blur-3xl transition-all duration-1000 group-hover:bg-accent/10"></div>
            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-emerald-700/5 rounded-full blur-3xl group-hover:bg-emerald-700/10 transition-all duration-1000"></div>

            <div className="relative z-10">
              <h2 className="text-[13px] font-bold text-accent uppercase tracking-[0.15em] flex items-center gap-3 justify-center mb-10">
                <span className="w-8 h-px bg-accent/30"></span>
                Dòng Tộc Việt Nam · dongtoc.com
                <span className="w-8 h-px bg-accent/30"></span>
              </h2>
              <div className="w-24 h-24 mx-auto mb-10 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/20 shadow-2xl relative">
                <Image src="/logo-icon.png" alt="Dòng Tộc Việt Nam" width={64} height={64} className="object-contain" />
              </div>
              <h3 className="text-3xl md:text-6xl font-heading font-extrabold text-stone-900 mb-8 leading-snug md:leading-tight">
                Viết tiếp chương mới cho <br />
                <span className="text-accent italic">Dòng tộc Việt</span>
              </h3>

              <div className="mx-auto mb-10 h-px w-24 bg-linear-to-r from-transparent via-accent/50 to-transparent"></div>

              <p className="text-xl md:text-2xl text-stone-500 mb-12 max-w-2xl mx-auto leading-relaxed italic font-medium">
                &quot;Uống nước nhớ nguồn. <br className="sm:hidden" /> Ăn quả nhớ kẻ trồng cây.&quot;
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
                <Link href="/register" className="btn-primary group flex w-full items-center justify-center gap-3 px-8 py-4 md:px-12 md:py-5 text-[13px] md:text-sm uppercase tracking-widest shadow-[0_4px_0_0_var(--color-accent-dark)] md:shadow-[0_6px_0_0_var(--color-accent-dark)] sm:w-auto">
                  Tạo Gia Phả Miễn Phí
                  <Plus className="h-4 w-4 transition-transform duration-500 group-hover:rotate-90" />
                </Link>
                <div className="flex flex-col items-center sm:items-start text-left border-t sm:border-t-0 sm:border-l border-stone-400 pt-6 sm:pt-0 sm:pl-8 w-full sm:w-auto">
                  <span className="text-[12px] uppercase font-bold tracking-[0.3em] text-accent/80 mb-1">Hạ tầng Công nghệ</span>
                  <span className="text-[13px] text-stone-500 font-medium tracking-widest uppercase italic">Pione Trace Blockchain</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
