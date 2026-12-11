export type TeamAccent = 'navy' | 'teal' | 'amber' | 'sage';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  subsystem: string;
  responsibility: string;
  accent: TeamAccent;
  avatarSrc: string;
  initials: string;
  githubUrl?: string;
  linkedinUrl?: string;
}

// Danh sách thành viên mẫu — thay đổi tên, vai trò, ảnh (/public/team/*.jpg) và liên kết thật của nhóm tại đây
export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-1',
    name: 'Ngô Quang Minh',
    role: 'Project Leader',
    subsystem: 'Hạ tầng & Cụm máy chủ',
    responsibility: 'Kiến trúc cụm 5-Node Ubuntu, mạng Tailscale VPN và quản trị vận hành hệ thống.',
    accent: 'navy',
    avatarSrc: 'https://i.pinimg.com/736x/c1/2b/3f/c12b3f872c462f4cd4812c157ca747c0.jpg',
    initials: 'MK',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
  },
  {
    id: 'member-2',
    name: 'Đinh Thị Thùy Linh',
    role: 'Member',
    subsystem: 'Giám sát & Kiểm thử',
    responsibility: 'Vận hành giám sát 5 Node, cảnh báo tự động đa kênh và kiểm thử tích hợp hệ thống.',
    accent: 'teal',
    avatarSrc: 'https://i.pinimg.com/736x/d4/b8/84/d4b88471a481435b31acf2f19905a859.jpg',
    initials: 'BN',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
  },
  {
    id: 'member-3',
    name: 'Huỳnh Bá Nhật Minh',
    role: 'Member',
    subsystem: 'AI model & System design',
    responsibility: 'Phát triển mô hình AI và luổng kiểm định chéo cho thông tin',
    accent: 'amber',
    avatarSrc: 'https://i.pinimg.com/1200x/1c/ef/1d/1cef1d5cb9c2be6762b12aae33a0a588.jpg',
    initials: 'HP',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
  },
  {
    id: 'member-4',
    name: 'Ngô Phạm Viết Long',
    role: 'Member',
    subsystem: 'Giao diện & Trải nghiệm',
    responsibility: 'Thiết kế UI/UX, trực quan hóa dữ liệu và tối ưu tương tác thời gian thực.',
    accent: 'sage',
    avatarSrc: 'https://i.pinimg.com/736x/ca/5a/c6/ca5ac66a35ebfe4a69241d38e7ceb670.jpg',
    initials: 'TV',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
  },
  {
    id: 'member-5',
    name: 'Bùi Ngọc Nhật Minh',
    role: 'Member',
    subsystem: 'Hạ tầng & Lưu trữ',
    responsibility: 'Triển khai hệ thống trên cụm máy chủ, thiết lập và quản lý lưu trữ chia sẻ cùng cơ chế sao lưu dữ liệu.',
    accent: 'navy',
    avatarSrc: 'https://i.pinimg.com/1200x/df/cc/d4/dfccd4b178039189b3e84ef2a8c14b59.jpg',
    initials: 'QB',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
  },
];
