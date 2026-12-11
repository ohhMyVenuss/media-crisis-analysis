import { useState } from 'react';
import { Github, Linkedin } from 'lucide-react';
import { TEAM_MEMBERS, type TeamAccent, type TeamMember } from '../../data/teamMembers';
import { useScrollReplay } from '../../hooks/useScrollReplay';

const ACCENT_MAP: Record<
  TeamAccent,
  {
    pill: string;
    monogramBg: string;
    monogramRing: string;
    topBar: string;
  }
> = {
  navy: {
    pill: 'bg-[#123458] text-white',
    monogramBg: 'bg-[#123458]/[0.08]',
    monogramRing: 'border-[#123458]/20 bg-white/80 group-hover:border-[#123458]/50',
    topBar: 'bg-[#123458]',
  },
  teal: {
    pill: 'bg-[#4E8D9C] text-white',
    monogramBg: 'bg-[#4E8D9C]/[0.12]',
    monogramRing: 'border-[#4E8D9C]/25 bg-white/80 group-hover:border-[#4E8D9C]/60',
    topBar: 'bg-[#4E8D9C]',
  },
  amber: {
    pill: 'bg-[#C18652] text-white',
    monogramBg: 'bg-[#C18652]/[0.12]',
    monogramRing: 'border-[#C18652]/25 bg-white/80 group-hover:border-[#C18652]/60',
    topBar: 'bg-[#C18652]',
  },
  sage: {
    pill: 'bg-[#85C79A] text-[#123458]',
    monogramBg: 'bg-[#85C79A]/[0.22]',
    monogramRing: 'border-[#85C79A]/45 bg-white/85 group-hover:border-[#85C79A]',
    topBar: 'bg-[#85C79A]',
  },
};

function TeamMemberCard({
  member,
  index,
  isVisible,
  reducedMotion,
}: {
  member: TeamMember;
  index: number;
  isVisible: boolean;
  reducedMotion: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const accentStyle = ACCENT_MAP[member.accent];

  const revealStyle = reducedMotion
    ? undefined
    : isVisible
      ? {
          transitionDuration: '650ms',
          transitionDelay: `${index * 180}ms`,
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }
      : {
          transitionDuration: '0ms',
          transitionDelay: '0ms',
        };

  return (
    <div
      style={revealStyle}
      className={`h-full transition-[opacity,transform] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 ease-out hover:-translate-y-2.5 hover:scale-[1.02] hover:border-[#4E8D9C]/60 hover:shadow-[0_22px_44px_-12px_rgba(18,52,88,0.22)]">
        {/* Thanh nhấn mép trên khi hover */}
        <span
          aria-hidden="true"
          className={`absolute inset-x-0 top-0 z-20 h-1 origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 ${accentStyle.topBar}`}
        />

        {/* Khung ảnh chân dung 4:5 */}
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-100">
          {!imgFailed && member.avatarSrc ? (
            <img
              src={member.avatarSrc}
              alt={`Chân dung ${member.name}`}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover object-top grayscale-[30%] contrast-[1.03] transition-all duration-500 group-hover:scale-[1.06] group-hover:grayscale-0"
            />
          ) : (
            <div
              role="img"
              aria-label={`Ảnh đại diện ${member.name}`}
              style={{
                backgroundImage:
                  'radial-gradient(rgba(18, 52, 88, 0.05) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
              className={`flex h-full w-full flex-col items-center justify-center ${accentStyle.monogramBg} transition-transform duration-500 ease-out group-hover:scale-[1.06]`}
            >
              <span
                className={`flex h-24 w-24 items-center justify-center rounded-full border font-heading text-3xl font-bold tracking-tight text-[#123458] transition-all duration-300 group-hover:scale-110 group-hover:shadow-md ${accentStyle.monogramRing}`}
              >
                {member.initials}
              </span>
            </div>
          )}
        </div>

        {/* Thân thẻ */}
        <div className="flex flex-1 flex-col p-5">
          <h3 className="font-heading text-base font-bold tracking-tight text-[#123458]">
            {member.name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-slate-500">{member.role}</p>

          <span
            className={`mt-3 inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-semibold ${accentStyle.pill}`}
          >
            {member.subsystem}
          </span>

          <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
            {member.responsibility}
          </p>

          {/* Chân thẻ liên kết */}
          {(member.githubUrl || member.linkedinUrl) && (
            <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-3.5">
              {member.githubUrl && (
                <a
                  href={member.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GitHub của ${member.name}`}
                  className="text-slate-400 transition-colors hover:text-[#123458]"
                >
                  <Github className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
              {member.linkedinUrl && (
                <a
                  href={member.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LinkedIn của ${member.name}`}
                  className="text-slate-400 transition-colors hover:text-[#123458]"
                >
                  <Linkedin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

export function TeamSection() {
  const { ref: gridRef, isVisible, reducedMotion } = useScrollReplay(0.15);

  const isFiveCols = TEAM_MEMBERS.length === 5;
  const containerWidthClass = isFiveCols ? 'max-w-7xl px-4 sm:px-6 lg:px-8' : 'max-w-6xl px-6';
  const gridColsClass = isFiveCols
    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6';

  return (
    <section
      aria-label="Đội ngũ phát triển News Crisis Radar"
      className="border-t border-slate-200/70 bg-[#F8FAFC] py-20 md:py-28"
    >
      {/* Header section */}
      <div className={`mx-auto mb-12 text-center md:mb-14 ${containerWidthClass}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4E8D9C]">
          VỀ CHÚNG TÔI
        </p>
        <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-[#123458] md:text-4xl">
          ĐỘI NGŨ PHÁT TRIỂN CRISIS RADAR
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          
        </p>
      </div>

      {/* Lưới chân dung */}
      <div ref={gridRef} className={`mx-auto grid ${containerWidthClass} ${gridColsClass}`}>
        {TEAM_MEMBERS.map((member, index) => (
          <TeamMemberCard
            key={member.id}
            member={member}
            index={index}
            isVisible={isVisible}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </section>
  );
}
