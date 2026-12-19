import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  cancelFrame,
  frame,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import HeroVisual from '../components/HeroVisual'
import { BEINVOLVED_URL, DISCORD_INVITE } from '../data/site'

const problems = [
  {
    title: 'AI Alignment & Control',
    art: '/art/focus-alignment.jpg',
    lede: 'How can we ensure advanced AI systems act as intended and remain under human control?',
    facts: [
      {
        title: 'Aligned objectives',
        copy: 'Specifying goals clearly so systems do what we intend.',
      },
      {
        title: 'Unexpected behavior',
        copy: 'How models act unpredictably when operating beyond their training.',
      },
      {
        title: 'Human oversight',
        copy: 'Keeping the ability to monitor, intervene in, and stop capable systems.',
      },
    ],
  },
  {
    title: 'Geopolitical Competition',
    art: '/art/problem-race.jpg',
    lede: 'How can nations navigate competition over advanced AI while maintaining global stability and safety?',
    facts: [
      { title: 'Strategic competition', copy: 'How rivalry between nations shapes the pace and priorities of AI development.' },
      { title: 'AI leadership', copy: 'Who leads at the frontier, and what that leadership means for safety.' },
      { title: 'International cooperation', copy: 'Where shared standards and coordination can reduce risk.' },
    ],
  },
  {
    title: 'Economic Transformation',
    art: '/art/focus-jobs.jpg',
    lede: 'How will increasingly capable AI reshape labor markets, economic institutions, and the distribution of wealth?',
    facts: [
      { title: 'Automation', copy: 'Which tasks and roles AI is likely to transform first.' },
      { title: 'Labor markets', copy: 'How work, skills, and entry-level paths may change.' },
      { title: 'Economic inequality', copy: 'How gains from AI could be distributed across workers, firms, and countries.' },
    ],
  },
  {
    title: 'Biosecurity & Cybersecurity',
    art: '/art/focus-bio.jpg',
    lede: 'How can society mitigate the misuse of increasingly capable AI systems?',
    facts: [
      { title: 'Dual-use capabilities', copy: 'How the same systems can aid science and amplify malicious use.' },
      { title: 'Threat prevention', copy: 'Approaches to keeping dangerous capabilities out of the wrong hands.' },
      { title: 'Safety evaluations', copy: 'How models are tested for risky capabilities before release.' },
    ],
  },
  {
    title: 'AI & National Security',
    art: '/art/focus-war.jpg',
    lede: 'What are the implications of AI for military operations, strategic stability, and international security?',
    facts: [
      { title: 'Autonomous systems', copy: 'Systems that select and engage targets with less human involvement.' },
      { title: 'Human oversight', copy: 'Keeping people accountable for consequential decisions.' },
      { title: 'Escalation', copy: 'How faster decision cycles could push conflicts out of control.' },
    ],
  },
  {
    title: 'Openness & Access',
    art: '/art/focus-open.jpg',
    lede: 'How should access to advanced AI capabilities be balanced against security and safety concerns?',
    facts: [
      { title: 'Open-weight models', copy: 'Models anyone can download, study, and modify.' },
      { title: 'Democratization', copy: 'Broader access to capability, and the tradeoffs that come with it.' },
      { title: 'Concentration of power', copy: 'How closed systems keep influence with a few organizations.' },
    ],
  },
  {
    title: 'AI Consciousness & Welfare',
    art: '/art/focus-welfare.jpg',
    lede: 'Could artificial systems develop morally relevant experiences, and how should society respond?',
    facts: [
      { title: 'Consciousness', copy: 'What it would take for an AI system to have experiences.' },
      { title: 'Moral status', copy: 'Whether and when models deserve moral consideration.' },
      { title: 'Ethics', copy: 'How to act responsibly while the science remains uncertain.' },
    ],
  },
]

const risks = [
  {
    title: 'Misuse',
    art: '/art/risk-misuse.jpg',
    copy: 'The use of increasingly capable systems to facilitate cyberattacks, biological threats, and information warfare.',
  },
  {
    title: 'Misalignment',
    art: '/art/risk-misalignment.jpg',
    copy: 'The emergence of unintended behaviors and objectives that conflict with human intentions and values.',
  },
  {
    title: 'Loss of control',
    art: '/art/risk-control.jpg',
    copy: 'The inability of humans to effectively supervise, intervene in, or constrain increasingly autonomous systems.',
  },
  {
    title: 'Structural risks',
    art: '/art/risk-structural.jpg',
    copy: 'The disruption of economies and institutions, concentration of power, and intensification of geopolitical competition.',
  },
]

const missionPillars = [
  {
    title: 'Research',
    copy: 'Examining the technical, economic, geopolitical, and ethical implications of advanced AI.',
  },
  {
    title: 'Education',
    copy: 'Building understanding of AI safety and governance through discussions, workshops, and reading groups.',
  },
  {
    title: 'Public Engagement',
    copy: 'Contributing to the broader conversation on AI through reports, policy briefs, and expert dialogue.',
  },
]

function Plate({ src, className = '', loading = 'lazy' }) {
  return (
    <div className={`overflow-hidden rounded-sm bg-surface-muted ${className}`}>
      <img
        src={src}
        alt=""
        loading={loading}
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  )
}

/** Barely-there fade for major headings only. Static under reduced motion. */
function SoftReveal({
  children,
  className,
  duration = 0.95,
  delay = 0,
  margin = '-40px',
  angle = 105,
  fade = true,
}) {
  const reduceMotion = useReducedMotion()
  const [done, setDone] = useState(false)
  if (reduceMotion) return <div className={className}>{children}</div>
  const gradient = `linear-gradient(${angle}deg, #000 22%, rgba(0,0,0,0.65) 36%, rgba(0,0,0,0.22) 52%, transparent 70%)`
  return (
    <motion.div
      className={className}
      style={
        done
          ? undefined
          : {
              WebkitMaskImage: gradient,
              maskImage: gradient,
              WebkitMaskSize: '400% 100%',
              maskSize: '400% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskClip: 'no-clip',
              maskClip: 'no-clip',
            }
      }
      initial={{
        ...(fade ? { opacity: 0 } : {}),
        WebkitMaskPosition: '100% 0',
        maskPosition: '100% 0',
      }}
      whileInView={{
        ...(fade ? { opacity: 1 } : {}),
        WebkitMaskPosition: '0% 0',
        maskPosition: '0% 0',
      }}
      viewport={{ once: true, margin }}
      onAnimationComplete={() => setDone(true)}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
        ...(fade
          ? { opacity: { duration: duration * 0.6, delay, ease: 'easeOut' } }
          : {}),
      }}
    >
      {children}
    </motion.div>
  )
}

const MISSION_TEXT =
  'Our mission is to reduce the risks of advanced AI and contribute to its responsible development through research, education, and public engagement.'
const MISSION_WORDS = MISSION_TEXT.split(' ')

function MissionWord({ word, index, total, progress }) {
  const start = index / total
  const end = Math.min(1, (index + 1.6) / total)
  const opacity = useTransform(progress, [start, end], [0.2, 1])
  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  )
}

function MissionScrollReveal() {
  const reduceMotion = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.45'],
  })

  if (reduceMotion) {
    return (
      <p className="mx-auto max-w-4xl text-center font-display text-[1.65rem] leading-[1.3] tracking-tight text-ink sm:text-3xl sm:leading-[1.25] lg:text-[2.35rem]">
        {MISSION_TEXT}
      </p>
    )
  }

  return (
    <p
      ref={ref}
      className="mx-auto max-w-4xl text-center font-display text-[1.65rem] leading-[1.3] tracking-tight text-ink sm:text-3xl sm:leading-[1.25] lg:text-[2.35rem]"
    >
      {MISSION_WORDS.map((word, index) => (
        <span key={index}>
          <MissionWord
            word={word}
            index={index}
            total={MISSION_WORDS.length}
            progress={scrollYProgress}
          />
          {index < MISSION_WORDS.length - 1 ? ' ' : ''}
        </span>
      ))}
    </p>
  )
}

function RiskCard({ risk }) {
  return (
    <li className="group flex flex-col">
      <Plate src={risk.art} className="aspect-square sm:aspect-[4/5]" />
      <h4 className="mt-3 text-base font-medium tracking-tight text-ink sm:mt-5 sm:text-lg">
        {risk.title}
      </h4>
      <p className="mt-1.5 text-sm leading-snug text-muted sm:mt-2 sm:text-[0.95rem] sm:leading-relaxed">
        {risk.copy}
      </p>
    </li>
  )
}

function FocusItem({ problem, open, onToggle }) {
  const itemRef = useRef(null)
  const buttonRef = useRef(null)
  const contentRef = useRef(null)
  const reduceMotion = useReducedMotion()
  const prevOpenRef = useRef(open)

  useLayoutEffect(() => {
    const wasOpen = prevOpenRef.current
    prevOpenRef.current = open
    if (!open || wasOpen) return
    const el = itemRef.current
    if (!el) return
    if (reduceMotion) {
      const timer = window.setTimeout(() => {
        const rect = el.getBoundingClientRect()
        const block = rect.height < window.innerHeight * 0.85 ? 'center' : 'start'
        el.scrollIntoView({ behavior: 'auto', block })
      }, 360)
      return () => window.clearTimeout(timer)
    }

    const initialTop = el.getBoundingClientRect().top
    const headerH = buttonRef.current?.offsetHeight ?? 0
    const contentH = contentRef.current?.offsetHeight ?? 0
    const finalH = headerH + contentH
    let collapsingAbove = 0
    for (let sib = el.previousElementSibling; sib; sib = sib.previousElementSibling) {
      const panel = sib.querySelector('[data-focus-panel]')
      if (panel) collapsingAbove += panel.offsetHeight
    }
    const settledTop = initialTop - collapsingAbove
    const vh = window.innerHeight
    const navOffset = 88
    const fits = finalH < vh - navOffset - 24
    const alreadyVisible = fits
      ? settledTop >= navOffset && settledTop + finalH <= vh - 24
      : settledTop >= navOffset && settledTop <= vh * 0.42
    const desiredTop = alreadyVisible
      ? settledTop
      : fits
        ? Math.max(navOffset, (vh - finalH) / 2)
        : navOffset
    const distance = settledTop - desiredTop
    if (Math.abs(distance) < 4) return
    const startY = window.scrollY
    let stopped = false
    const startTime = performance.now()
    const duration = 550
    const ease = (t) => 1 - Math.pow(1 - t, 3)

    const step = () => {
      if (stopped) return
      const progress = Math.min(1, (performance.now() - startTime) / duration)
      window.scrollTo(0, startY + distance * ease(progress))
      if (progress >= 1) stop()
    }

    function stop() {
      stopped = true
      cancelFrame(step)
      document.documentElement.style.overflowAnchor = ''
    }

    document.documentElement.style.overflowAnchor = 'none'
    window.addEventListener('wheel', stop, { passive: true, once: true })
    window.addEventListener('touchstart', stop, { passive: true, once: true })
    frame.postRender(step, true)
    return () => {
      stop()
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
    }
  }, [open, reduceMotion])

  return (
    <div ref={itemRef} className="scroll-mt-20 border-b border-line">
      <button
        ref={buttonRef}
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left sm:py-6"
      >
        <h4 className="font-display text-xl tracking-tight text-ink sm:text-2xl">{problem.title}</h4>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="flex h-8 w-8 shrink-0 items-center justify-center text-xl leading-none text-muted"
        >
          +
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={open ? 'open' : 'closed'}
        variants={{
          open: {
            height: 'auto',
            transition: { height: { duration: 0.4, ease: [0.32, 0.72, 0, 1] } },
          },
          closed: {
            height: 0,
            transition: { height: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } },
          },
        }}
        className="overflow-hidden"
        data-focus-panel
        aria-hidden={!open}
        inert={!open}
      >
        <motion.div
          ref={contentRef}
          variants={{
            open: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
            closed: { opacity: 0, y: -6, transition: { duration: 0.12, ease: 'easeIn' } },
          }}
          style={{ willChange: 'opacity, transform' }}
        >
          <div className="grid gap-8 pb-10 pt-2 sm:gap-10 sm:pb-12 md:grid-cols-2 lg:gap-14">
            <div className="flex min-w-0 flex-col justify-center">
              <p className="max-w-xl font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl sm:leading-snug">
                {problem.lede}
              </p>
              <ul className="mt-7 max-w-xl space-y-6">
                {problem.facts.map((fact) => (
                  <li key={fact.title}>
                    <p className="text-[0.95rem] font-medium tracking-tight text-ink sm:text-base">
                      {fact.title}
                    </p>
                    <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{fact.copy}</p>
                  </li>
                ))}
              </ul>
            </div>
            <Plate src={problem.art} className="aspect-[4/3] w-full md:aspect-auto md:h-full md:min-h-[20rem]" loading="eager" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default function Home() {
  const underlineRef = useRef(null)
  const [openFocus, setOpenFocus] = useState(problems[0].title)

  useEffect(() => {
    const el = underlineRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-drawn')
          io.disconnect()
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -15% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div className="flex flex-1 flex-col">
      <section className="bg-paper">
        <div className="mx-auto flex max-w-site flex-col items-center px-5 pt-16 pb-12 text-center sm:px-8 sm:pt-20 lg:pt-24">
          <h1 className="animate-rise pb-2 -mb-2 font-display text-[2.5rem] leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
            Preparing for an age
            <br />
            of superintelligence
          </h1>
          <p className="animate-rise-delay mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            We&apos;re a community at IU dedicated to reducing the risks of advanced AI and
            shaping its future.
          </p>
          <div className="animate-rise-delay-2 mt-8 flex flex-wrap justify-center gap-3">
            <a href={DISCORD_INVITE} target="_blank" rel="noreferrer" className="btn-solid">
              Join Discord
            </a>
            <Link to="/resources" className="btn-outline">
              Explore Resources
            </Link>
          </div>

          <div className="animate-rise-delay-3 mt-8 h-96 w-full sm:mt-10 sm:h-[28rem] lg:h-[32rem]">
            <HeroVisual className="h-full w-full" />
          </div>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <h2 className="font-display text-[1.85rem] leading-[1.25] tracking-tight text-ink sm:text-4xl sm:leading-[1.2] lg:text-[2.75rem]">
              The future of AI is{' '}
              <span ref={underlineRef} className="scroll-underline">
                not predetermined
              </span>
              .
            </h2>
            <p className="mt-8 max-w-xl text-base leading-[1.75] text-ink-soft sm:text-lg sm:leading-[1.8]">
              Artificial intelligence is advancing rapidly, raising fundamental questions about how
              these systems should be developed, deployed, and governed. As their capabilities
              grow, so do the risks they pose.
            </p>
          </div>

          <div className="mt-16 sm:mt-20">
            <ul className="grid grid-cols-1 gap-x-4 gap-y-7 min-[360px]:grid-cols-2 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-y-12">
              {risks.map((risk) => (
                <RiskCard key={risk.title} risk={risk} />
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-surface">
        <div className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-28">
          <MissionScrollReveal />

          <ol className="mx-auto mt-16 grid max-w-5xl gap-0 border-t border-line sm:mt-20 sm:grid-cols-3">
            {missionPillars.map((pillar, i) => (
              <li
                key={pillar.title}
                className={`flex flex-col px-0 py-10 text-left sm:px-8 sm:py-12 ${
                  i > 0 ? 'border-t border-line sm:border-t-0 sm:border-l' : ''
                }`}
              >
                <span className="font-display text-3xl tracking-tight text-crimson sm:text-4xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-5 font-display text-2xl tracking-tight text-ink sm:text-[1.75rem]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{pillar.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-paper">
        <div className="mx-auto max-w-site px-5 py-20 sm:px-8 sm:py-28">
          <SoftReveal className="max-w-2xl">
            <h2 className="font-display text-3xl leading-[1.15] tracking-tight text-ink sm:text-4xl">
              Areas of focus
            </h2>
          </SoftReveal>

          <div className="mt-8 border-t border-line sm:mt-10">
            {problems.map((problem) => (
              <FocusItem
                key={problem.title}
                problem={problem}
                open={openFocus === problem.title}
                onToggle={() =>
                  setOpenFocus((prev) => (prev === problem.title ? null : problem.title))
                }
              />
            ))}
          </div>
        </div>
      </section>

      <section id="join" className="mt-auto bg-surface">
        <SoftReveal className="mx-auto flex max-w-site flex-col items-center gap-8 px-5 py-20 text-center sm:px-8 sm:py-24 lg:flex-row lg:justify-between lg:text-left lg:gap-12">
          <div className="mx-auto max-w-xl lg:mx-0">
            <h2 className="font-display text-3xl leading-[1.15] tracking-tight text-ink sm:text-4xl">
              Be part of the conversation
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              The future of AI concerns every discipline. Whether your interests lie in computer
              science, economics, philosophy, public policy, or something else entirely, there is a
              place for you in our community.
            </p>
            <p className="mt-3 text-base leading-relaxed text-muted">
              No prior experience with AI is required.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-3 lg:justify-start">
            <a href={DISCORD_INVITE} target="_blank" rel="noreferrer" className="btn-solid">
              Join Discord
            </a>
            <a href={BEINVOLVED_URL} target="_blank" rel="noreferrer" className="btn-outline">
              Register on beINvolved
            </a>
          </div>
        </SoftReveal>
      </section>
    </div>
  )
}
