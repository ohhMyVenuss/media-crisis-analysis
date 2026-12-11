export interface NewsSourceItem {
  id: string;
  name: string;
  domain: string;
  category: string;
  logoSrc?: string;
  heightClass?: string;
  wordmarkStyle?: string;
}

export const NEWS_SOURCES: NewsSourceItem[] = [
  {
    id: 'vnexpress',
    name: 'VnExpress',
    domain: 'vnexpress.net',
    category: 'Đô thị & Xã hội',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-lg font-extrabold tracking-tight',
  },
  {
    id: 'tuoitre',
    name: 'TUỔI TRẺ',
    domain: 'tuoitre.vn',
    category: 'Đô thị & Xã hội',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-lg font-black tracking-wide',
  },
  {
    id: 'thanhnien',
    name: 'THANH NIÊN',
    domain: 'thanhnien.vn',
    category: 'Y tế & Đời sống',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-base font-extrabold tracking-wider',
  },
  {
    id: 'dantri',
    name: 'DÂN TRÍ',
    domain: 'dantri.com.vn',
    category: 'Giao thông & Xã hội',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-lg font-extrabold tracking-wide',
  },
  {
    id: 'vietnamnet',
    name: 'VietNamNet',
    domain: 'vietnamnet.vn',
    category: 'Chính luận & Thời sự',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-lg font-bold tracking-tight',
  },
  {
    id: 'cafef',
    name: 'CafeF',
    domain: 'cafef.vn',
    category: 'Kinh tế & Thương hiệu',
    heightClass: 'h-8',
    wordmarkStyle: 'font-heading text-xl font-black tracking-tight',
  },
  {
    id: 'vtv',
    name: 'VTV News',
    domain: 'vtv.vn',
    category: 'Truyền hình Quốc gia',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-lg font-extrabold tracking-wider',
  },
  {
    id: 'chinhphu',
    name: 'Báo Chính Phủ',
    domain: 'baochinhphu.vn',
    category: 'Thông tin Chính thống',
    heightClass: 'h-7',
    wordmarkStyle: 'font-heading text-base font-bold tracking-tight',
  },
];
