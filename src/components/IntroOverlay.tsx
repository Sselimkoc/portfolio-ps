import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from '@tanstack/react-router'
import SnowOverlay from './SnowOverlay'


interface IntroOverlayProps {
  showIntro: boolean
  onSkipIntro: () => void
}

export default function IntroOverlay({
  showIntro,
  onSkipIntro,
}: IntroOverlayProps) {
  const { t, i18n } = useTranslation()
  const navigate = useNavigate()

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'tr' : 'en'
    i18n.changeLanguage(newLang)
  }

  useEffect(() => {
    if (!showIntro) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        onSkipIntro()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showIntro, onSkipIntro])

  // 1. Kapsayıcı Variant: İçindekileri sırayla tetikler (Stagger)
  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      filter: 'blur(10px)',
      transition: {
        duration: 0.4,
        ease: [0.32, 0.72, 0, 1] as any,
      },
    },
  }

  const itemVariants = {
    hidden: {
      opacity: 0,
      filter: 'blur(20px)',
    },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      transition: {
        duration: 0.9,
        ease: 'easeOut' as any,
      },
    },
  }

  return (
    <AnimatePresence mode="wait">
      {showIntro && (
        <motion.div
          className="fixed inset-0 z-100 flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          suppressHydrationWarning
        >
          {/* Arka Plan: Hafif scale efekti ile nefes alma hissi */}
          {/* Blur layer - wallpaper görünür kalır */}
          <motion.div
            className="absolute inset-0 backdrop-blur-[12px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            onMouseDown={onSkipIntro}
          />
          {/* Metin arkası gradient - sadece merkezi koyulaştırır */}
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,var(--tw-gradient-stops))] from-black/50 via-black/30 to-transparent pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />

          {/* Kar yağışı - yılbaşı teması */}
          <SnowOverlay />

          {/* Language Toggle Button - Top Right */}
          <motion.button
            onClick={toggleLanguage}
            className="fixed top-6 right-6 z-20 px-4 py-2.5 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 text-white font-semibold text-sm flex items-center gap-2 hover:bg-white/10 hover:border-white/20 transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{
              duration: 0.4,
              ease: [0.2, 0.65, 0.3, 0.9] as any,
            }}
            whileHover={{ y: -2 }}
            style={
              {
                textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
              } as React.CSSProperties
            }
          >
            {i18n.language === 'tr' ? (
              <img
                src="/türkiye.svg"
                alt="TR"
                className="w-5 h-5 object-contain"
              />
            ) : (
              <img src="/gb.svg" alt="EN" className="w-5 h-5 object-contain" />
            )}
            <span className="uppercase">{i18n.language.toUpperCase()}</span>
          </motion.button>

          <motion.div
            className="relative z-10 w-full max-w-4xl px-6 text-center"
            variants={containerVariants} // Kapsayıcı variantı bağladık
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {/* Yılbaşı Rozeti */}
            <motion.div variants={itemVariants} className="mb-6 flex justify-center">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-200/25 bg-amber-500/10 backdrop-blur-xl text-xs md:text-sm font-medium text-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.15)]">
                <span aria-hidden="true">✨</span>
                {t('hero.newYearBadge')}
                <span aria-hidden="true">✨</span>
              </span>
            </motion.div>

            {/* 1. Ana Başlık */}
            <motion.h1
              className="text-[84px] font-bold text-white leading-[1.1] tracking-[-0.04em] font-heading"
              style={{ textShadow: '0 2px 20px rgba(0, 0, 0, 0.9), 0 0 60px rgba(0, 0, 0, 0.7)' } as React.CSSProperties}
              variants={itemVariants}
            >
              {t('hero.title')}
              <button
                onClick={() => navigate({ to: '/tedi' })}
                style={{
                  display: 'inline-block',
                  width: '0.16em',
                  height: '0.16em',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'default',
                  verticalAlign: 'text-bottom',
                  marginLeft: '0.05em',
                  marginBottom: '0.29em',
                  lineHeight: 0,
                }}
                tabIndex={-1}
                aria-hidden="true"
              >
                <img
                  src="/tedi-dot.png"
                  alt=""
                  style={{ width: '100%', height: '100%', display: 'block' }}
                  draggable={false}
                />
              </button>
            </motion.h1>

            {/* 2. İsim */}
            <motion.p
              className="mt-6 text-3xl text-white/90 font-medium tracking-tight font-heading"
              style={{ textShadow: '0 2px 30px rgba(0, 0, 0, 0.7)' } as React.CSSProperties}
              variants={itemVariants}
            >
              {t('hero.subtitleName')}
            </motion.p>

            {/* 3. Role Badge */}
            <motion.div className="mt-8 flex flex-col items-center gap-4" variants={itemVariants}>
              <span className="px-5 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-xl text-sm md:text-base font-medium text-zinc-200 shadow-[0_0_20px_rgba(0,0,0,0.3)]">
                {t('hero.subtitle')}
              </span>
            </motion.div>

            {/* 4. CTA Button */}
            <motion.div
              className="mt-16 flex flex-col items-center gap-6"
              variants={itemVariants}
            >
              <button
                onClick={onSkipIntro}
                className="group relative px-10 py-4 rounded-full bg-white text-black font-semibold text-base overflow-hidden transition-all duration-500 hover:scale-105 hover:shadow-[0_0_40px_rgba(255,255,255,0.4)] active:scale-95"
              >
                <span className="relative z-10">
                  {t('hero.clickToContinue')}
                </span>
                <div className="absolute inset-0 bg-linear-to-r from-transparent via-white/80 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out" />
              </button>
            </motion.div>
          </motion.div>

        </motion.div>
      )}
    </AnimatePresence>
  )
}
