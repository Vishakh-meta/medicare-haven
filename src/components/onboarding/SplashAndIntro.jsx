import React, { useState, useEffect } from 'react';
import { ArrowRight, ArrowLeft, ShieldCheck, Clock, HeartPulse, Stethoscope } from 'lucide-react';

const INTRO_SLIDES = [
  {
    kicker: 'Smart Medication Scheduling',
    title: 'Right Medicine, Right Time',
    description:
      'Every resident dose is organised into Morning, Afternoon, Evening and Night rounds — preventing missed medicines and accidental double dosing.',
    points: ['Daily dose timelines', 'One-tap Given / Missed / Skip', 'Automatic stock updates'],
    image: '/images/medication-care.jpg',
    alt: 'Indian caregiver gently handing a medicine cup and water to a smiling senior woman',
    icon: Clock,
  },
  {
    kicker: 'Daily Senior Support',
    title: 'Safe, Calm & Supported Care',
    description:
      'From morning walks to evening rounds, caregivers have resident profiles, allergies, emergency contacts and care notes right at their fingertips.',
    points: ['Complete resident profiles', 'Allergy & doctor alerts', 'Instant shift handover notes'],
    image: '/images/daily-support.jpg',
    alt: 'Indian nurse walking alongside a smiling elderly man with a cane in a sunlit corridor',
    icon: HeartPulse,
  },
  {
    kicker: 'Behaviour & Sundown Care',
    title: 'Compassionate Dementia Support',
    description:
      'Structured ABC charts for paranoia episodes and dedicated evening sundown observations help teams spot triggers early and respond calmly on every shift.',
    points: ['ABC paranoia episode log', '16:00–20:00 sundown watch', 'Gentle response guide'],
    image: '/images/medication-care.jpg',
    alt: 'Caregiver smiling and reassuring an elderly resident in a bright care room',
    icon: ShieldCheck,
  },
  {
    kicker: 'Unified Healthcare Team',
    title: 'Doctors, Nurses & Families Aligned',
    description:
      'Role-based access keeps Admins, Doctors, Nurses and Caregivers focused on their responsibilities — backed by live adherence reports and MediBot.',
    points: ['Role-based permissions', 'CSV & printable PDF reports', 'Read-only MediBot assistant'],
    image: '/images/doctor-team.jpg',
    alt: 'Indian doctor checking the blood pressure of a smiling senior woman in a bright clinic room',
    icon: Stethoscope,
  },
];

function SplashEmblem() {
  return (
    <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center mb-6">
      <span className="absolute inset-0 rounded-full border-2 border-white/35 animate-splash-ring" />
      <span
        className="absolute inset-0 rounded-full border-2 border-white/30 animate-splash-ring"
        style={{ animationDelay: '1.3s' }}
      />
      <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-white flex items-center justify-center shadow-[0_24px_60px_rgba(4,42,54,0.32)] ring-8 ring-white/15 animate-pop-in">
        <svg
          className="w-24 h-24 sm:w-28 sm:h-28"
          viewBox="0 0 120 120"
          role="img"
          aria-label="MediCare Haven logo"
        >
          <defs>
            <linearGradient id="splashGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#0e9594" />
              <stop offset="1" stopColor="#1d6fb8" />
            </linearGradient>
          </defs>
          <path
            d="M14 78c5 17 22 30 46 30s41-13 46-30"
            fill="none"
            stroke="url(#splashGrad)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M22 52c-3 7-2 15 3 20M98 52c3 7 2 15-3 20"
            fill="none"
            stroke="#1d6fb8"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <circle cx="60" cy="32" r="12" fill="#1d6fb8" />
          <path d="M60 47c-9.5 0-15.5 6.5-15.5 15.5V69h31v-6.5C75.5 53.5 69.5 47 60 47z" fill="#1d6fb8" />
          <g className="animate-heart-beat">
            <path
              d="M60 96L45.5 82.6a9.6 9.6 0 0 1 0-14C49.3 65 55 65.4 60 71c5-5.6 10.7-6 14.5-2.4a9.6 9.6 0 0 1 0 14z"
              fill="#2e9e62"
            />
            <path d="M60 76v11M54.5 81.5h11" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Stage 0: Logo splash screen (dismissed ONLY by clicking — zero auto timer)
 * Stage 1..4: 4-slide manual intro (Next / Back / Skip / Dots — zero auto timer)
 */
export default function SplashAndIntro({ onComplete }) {
  // stage: 'splash' | 'intro'
  const [stage, setStage] = useState('splash');
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onComplete();
      if (stage === 'splash' && e.key === 'Enter') {
        setStage('intro');
      } else if (stage === 'intro') {
        if (e.key === 'ArrowRight') {
          if (slideIdx < INTRO_SLIDES.length - 1) setSlideIdx((i) => i + 1);
          else onComplete();
        } else if (e.key === 'ArrowLeft') {
          if (slideIdx > 0) setSlideIdx((i) => i - 1);
          else setStage('splash');
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [stage, slideIdx, onComplete]);

  if (stage === 'splash') {
    return (
      <div
        className="fixed inset-0 z-50 overflow-hidden overscroll-none text-white select-none cursor-pointer"
        style={{
          background: 'linear-gradient(150deg, #0b7877 0%, #0e9594 42%, #1d6fb8 100%)',
          touchAction: 'manipulation',
        }}
        onClick={() => setStage('intro')}
        role="button"
        tabIndex={0}
        aria-label="Click anywhere to continue to MediCare Haven introduction"
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-[#2e9e62]/25 blur-3xl" />
        </div>

        <div className="relative z-10 h-full w-full overflow-y-auto overflow-x-hidden overscroll-none flex flex-col items-center px-6 py-6 sm:py-8 text-center">
          <div className="my-auto flex flex-col items-center max-w-lg w-full animate-slide-up">
            <SplashEmblem />
            <span className="text-xs font-bold tracking-[0.22em] uppercase text-[#c7f3ea]">
              Welcome to
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight mt-1.5">
              MediCare <span className="text-[#9fe8d8]">Haven</span>
            </h1>
            <p className="text-sm sm:text-lg font-medium text-teal-50 mt-2">
              Smart Medication Management System for Old-Age Homes
            </p>
            <p className="text-xs sm:text-sm italic text-teal-100/90 mt-1">
              “Caring Every Day, One Dose at a Time.”
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setStage('intro');
              }}
              className="mt-6 sm:mt-8 inline-flex items-center gap-2 px-8 py-3 rounded-full bg-white text-[#0b7877] font-bold text-sm shadow-xl hover:bg-[#eafaf5] active:scale-[0.98] transition-all cursor-pointer"
            >
              Tap to Start Tour
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onComplete();
              }}
              className="mt-2.5 text-xs font-semibold text-white/80 hover:text-white underline-offset-4 hover:underline cursor-pointer"
            >
              Skip directly to Login
            </button>

            <p className="mt-5 sm:mt-8 text-xs text-teal-100/75">
              Click anywhere on screen to continue · No auto timer
            </p>
          </div>
        </div>
      </div>
    );
  }

  const slide = INTRO_SLIDES[slideIdx];
  const SlideIcon = slide.icon;

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden overscroll-none text-white"
      style={{
        background: 'linear-gradient(155deg, #0b7877 0%, #0e9594 40%, #1d6fb8 100%)',
      }}
      role="region"
      aria-label="MediCare Haven system introduction"
    >
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-[#2e9e62]/20 blur-3xl" />
      </div>

      <div className="relative z-10 h-full w-full overflow-y-auto overflow-x-hidden overscroll-none flex flex-col items-center px-4 sm:px-6 py-5 sm:py-6">
        <div className="my-auto w-full max-w-xl flex flex-col items-center text-center animate-slide-up" key={slideIdx}>
          <div className="w-full max-w-sm sm:max-w-md aspect-[3/2] max-h-[30dvh] sm:max-h-[34dvh] rounded-2xl overflow-hidden border-4 border-white/90 shadow-2xl mb-4 sm:mb-5 bg-white/20">
            <img
              src={slide.image}
              alt={slide.alt}
              className="w-full h-full object-cover"
            />
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] sm:text-xs font-bold tracking-wider uppercase text-[#c7f3ea]">
            <SlideIcon className="w-3.5 h-3.5" />
            Slide {slideIdx + 1} of {INTRO_SLIDES.length} · {slide.kicker}
          </span>

          <h2 className="font-display font-extrabold text-xl sm:text-3xl mt-2.5 tracking-tight">
            {slide.title}
          </h2>

          <p className="text-xs sm:text-base text-teal-50/95 mt-2 max-w-lg leading-relaxed">
            {slide.description}
          </p>

          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mt-3.5 sm:mt-4">
            {slide.points.map((pt) => (
              <span
                key={pt}
                className="px-2.5 sm:px-3 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] sm:text-xs font-semibold text-white"
              >
                {pt}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-5 sm:mt-6">
            <button
              type="button"
              onClick={() => {
                if (slideIdx > 0) setSlideIdx((i) => i - 1);
                else setStage('splash');
              }}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white/15 border border-white/40 text-white font-semibold text-sm hover:bg-white/25 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <button
              type="button"
              onClick={() => {
                if (slideIdx < INTRO_SLIDES.length - 1) setSlideIdx((i) => i + 1);
                else onComplete();
              }}
              className="inline-flex items-center gap-1.5 px-7 py-2.5 rounded-full bg-white text-[#0b7877] font-bold text-sm shadow-lg hover:bg-[#eafaf5] active:scale-[0.98] transition-all cursor-pointer"
            >
              {slideIdx < INTRO_SLIDES.length - 1 ? 'Next Slide' : 'Continue to Login'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="mt-2.5 text-xs font-semibold text-white/80 hover:text-white cursor-pointer"
          >
            Skip intro
          </button>

          {/* Manual slide dots */}
          <div className="flex items-center gap-2 mt-4" role="tablist" aria-label="Intro slides">
            {INTRO_SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === slideIdx}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setSlideIdx(i)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  i === slideIdx ? 'w-7 bg-white' : 'w-2 bg-white/40 hover:bg-white/65'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
