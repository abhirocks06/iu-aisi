import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import HeroVisual from '../components/HeroVisual'
import { BEINVOLVED_URL, DISCORD_INVITE } from '../data/site'

const problems = [
  {
    title: 'Alignment & Control',
    art: '/art/focus-alignment.jpg',
    bg: '#e8d8c1',
    lede: 'How can we ensure increasingly capable AI systems act as intended and remain under human control?',
    summary: 'We explore objective alignment, emergent behaviors, mechanistic interpretability, and methods for maintaining human oversight of increasingly autonomous systems.',
    facts: [
      { title: 'Objective alignment', copy: 'Ensuring AI systems pursue goals consistent with human intentions.' },
      { title: 'Behavioral reliability', copy: 'Understanding how systems behave in unfamiliar situations.' },
      { title: 'Human oversight', copy: 'Maintaining the ability to monitor, intervene in, and control AI systems.' },
      { title: 'Interpretability', copy: 'Understanding the internal mechanisms behind model behavior.' },
    ],
  },
  {
    title: 'Geopolitics',
    art: '/art/problem-race.jpg',
    bg: '#e9dac3',
    lede: 'How can nations compete for AI leadership while maintaining global stability and safety?',
    summary: 'We examine the geopolitics of AI, from semiconductor supply chains and export controls to competition over computing power, talent, and international governance.',
    facts: [
      { title: 'Strategic competition', copy: 'How rivalry between nations shapes AI development and safety priorities.' },
      { title: 'Technological advantage', copy: 'How compute, talent, and AI shape global influence.' },
      { title: 'International cooperation', copy: 'Reducing risks through shared standards and agreements.' },
      { title: 'Export controls', copy: 'How restrictions on computing hardware shape access and competition.' },
    ],
  },
  {
    title: 'Economic Transformation',
    art: '/art/focus-jobs.jpg',
    bg: '#e7d3ba',
    lede: 'How will AI reshape labor markets, economic institutions, and the distribution of wealth?',
    summary: 'We examine the implications of AI for job displacement, wage inequality, labor productivity, economic growth, and the distribution of capital and wealth.',
    facts: [
      { title: 'Automation', copy: 'Which tasks and occupations AI could automate or augment.' },
      { title: 'Labor markets', copy: 'How AI may reshape employment, wages, and demand for skills.' },
      { title: 'Wealth distribution', copy: 'Who benefits from the economic gains of AI.' },
      { title: 'Productivity & growth', copy: 'How AI affects productivity, innovation, and economic growth.' },
    ],
  },
  {
    title: 'Biosecurity & Cybersecurity',
    art: '/art/focus-bio.jpg',
    bg: '#ece3d4',
    bgGradient: 'linear-gradient(to bottom, #ece3d4 0%, #ece3d4 82%, #8a8b79 82%, #8a8b79 100%)',
    zoom: 1.12,
    lede: 'How can we prevent advances in AI from amplifying biological and cyber threats?',
    summary: 'We explore AI-enabled biological threats, automated cyberattacks, dual-use scientific research, and the development of defensive capabilities and safety evaluations.',
    facts: [
      { title: 'Dual-use capabilities', copy: 'How AI can advance scientific discovery while enabling new threats.' },
      { title: 'Defensive capabilities', copy: 'How AI can strengthen biological and cybersecurity defenses.' },
      { title: 'Safety evaluations', copy: 'Identifying and assessing dangerous model capabilities.' },
      { title: 'Biosurveillance', copy: 'Detecting biological threats and misuse early.' },
    ],
  },
  {
    title: 'National Security',
    art: '/art/focus-war.jpg',
    bg: '#e8d7bd',
    lede: 'What are the implications of AI for military operations, strategic stability, and international security?',
    summary: 'We examine autonomous weapons, intelligence analysis, military decision-making, and the implications of AI for strategic deterrence and conflict escalation.',
    facts: [
      { title: 'Military autonomy', copy: 'The implications of increasingly autonomous military systems.' },
      { title: 'Decision-making', copy: 'The role of AI in military decisions and human accountability.' },
      { title: 'Escalation risks', copy: 'How AI could affect deterrence, crisis stability, and conflict escalation.' },
      { title: 'Cyber conflict', copy: 'How AI shapes cyber operations and infrastructure defense.' },
    ],
  },
  {
    title: 'Openness & Access',
    art: '/art/focus-open.jpg',
    bg: '#e7d6bc',
    lede: 'How can we balance broad access to advanced AI with the need for safety and security?',
    summary: 'We explore open-weight models, model distillation, capability proliferation, access restrictions, and the concentration of power among frontier AI developers.',
    facts: [
      { title: 'Open-weight models', copy: 'The benefits and risks of publicly releasing model weights.' },
      { title: 'Access governance', copy: 'How access to powerful AI capabilities should be managed.' },
      { title: 'Concentration of power', copy: 'The implications of concentrated control over AI development.' },
      { title: 'Diffusion & proliferation', copy: 'How capabilities spread through copying, distillation, and open research.' },
    ],
  },
  {
    title: 'Consciousness & Welfare',
    art: '/art/focus-welfare.jpg',
    bg: '#e5d3bb',
    lede: 'Could artificial systems develop morally relevant experiences, and how should society respond?',
    summary: 'We examine theories of consciousness, methods for assessing artificial sentience, the moral status of AI systems, and their potential welfare needs.',
    facts: [
      { title: 'Consciousness', copy: 'Whether artificial systems could develop subjective experiences.' },
      { title: 'Moral status', copy: 'Whether and when AI systems warrant moral consideration.' },
      { title: 'Model welfare', copy: 'How to treat AI systems amid uncertainty about their experiences.' },
      { title: 'Sentience assessment', copy: 'Evaluating evidence for sentience in current and future systems.' },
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
    copy: 'Examining the technical, economic, geopolitical, and ethical implications of emerging AI capabilities.',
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

function Plate({ src, className = '', loading = 'lazy', fit = 'cover', bg, bgGradient, zoom }) {
  return (
    <div
      className={`overflow-hidden rounded-sm bg-surface-muted ${className}`}
      style={bgGradient ? { backgroundImage: bgGradient } : bg ? { backgroundColor: bg } : undefined}
    >
      <img
        src={src}
        alt=""
        loading={loading}
        decoding="async"
        style={zoom ? { transform: `scale(${zoom})` } : undefined}
        className={`h-full w-full ${fit === 'contain' ? (zoom ? '' : 'scale-[1.06] ') + 'object-contain' : 'object-cover'}`}
      />
    </div>
  )
}

/** Barely-there fade for major headings only. Static under reduced motion. */
function SoftReveal({ children, className, duration = 1, delay = 0, margin = '-40px' }) {
  const reduceMotion = useReducedMotion()
  const [done, setDone] = useState(false)
  if (reduceMotion) return <div className={className}>{children}</div>
  const gradient =
    'linear-gradient(90deg, #000 30%, rgba(0,0,0,0.7) 40%, rgba(0,0,0,0.35) 50%, rgba(0,0,0,0.1) 60%, transparent 70%)'
  return (
    <motion.div
      className={className}
      style={
        done
          ? undefined
          : {
              WebkitMaskImage: gradient,
              maskImage: gradient,
              WebkitMaskSize: '350% 100%',
              maskSize: '350% 100%',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskClip: 'no-clip',
              maskClip: 'no-clip',
            }
      }
      initial={{ opacity: 0, WebkitMaskPosition: '100% 0', maskPosition: '100% 0' }}
      whileInView={{ opacity: 1, WebkitMaskPosition: '0% 0', maskPosition: '0% 0' }}
      viewport={{ once: true, margin }}
      onAnimationComplete={() => setDone(true)}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
        opacity: { duration: duration * 0.35, delay, ease: 'easeOut' },
      }}
    >
      {children}
    </motion.div>
  )
}

const MISSION_TEXT =
  'Our mission is to contribute to the safe and responsible development of AI through research, education, and public engagement.'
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
    offset: ['start 0.88', 'end 0.32'],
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
      <h4 className="mt-3 text-lg font-medium tracking-tight text-ink sm:mt-5 sm:text-xl">
        {risk.title}
      </h4>
      <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted sm:mt-2 sm:text-base">
        {risk.copy}
      </p>
    </li>
  )
}

function FocusItem({ problem, open, onToggle }) {
  return (
    <div className="border-b border-line">
      <button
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
            transition: { height: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
          },
          closed: {
            height: 0,
            transition: { height: { duration: 0.3, ease: [0.32, 0.72, 0, 1] } },
          },
        }}
        className="overflow-hidden"
        aria-hidden={!open}
        inert={!open}
      >
        <motion.div
          variants={{
            open: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
            closed: { opacity: 0, y: -4, transition: { duration: 0.18, ease: 'easeIn' } },
          }}
          style={{ willChange: 'opacity, transform' }}
        >
          <div className="grid gap-8 pb-10 pt-2 sm:gap-10 sm:pb-12 md:grid-cols-2 lg:gap-14">
            <div className="flex min-w-0 flex-col justify-center">
              <p className="max-w-xl font-display text-xl leading-snug tracking-tight text-ink sm:text-2xl sm:leading-snug">
                {problem.lede}
              </p>
              <p className="mt-4 max-w-xl text-[1.0625rem] leading-[1.65] text-ink-soft">
                {problem.summary}
              </p>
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
  const [openFocus, setOpenFocus] = useState(null)
  const [selectedFocus, setSelectedFocus] = useState(problems[0].title)
  const activeProblem = problems.find((p) => p.title === selectedFocus) ?? problems[0]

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
          <h1 className="hero-rise pb-2 -mb-2 font-display text-[2.5rem] leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[3.6rem]">
            Preparing for an age
            <br />
            of superintelligence
          </h1>
          <p className="hero-rise-delay mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            We&apos;re a community at IU dedicated to reducing the risks of advanced AI and
            shaping its future.
          </p>
          <div className="hero-rise-delay-2 mt-8 flex flex-wrap justify-center gap-3">
            <a href={DISCORD_INVITE} target="_blank" rel="noreferrer" className="btn-solid">
              Join Discord
            </a>
            <Link to="/resources" className="btn-outline">
              Explore Resources
            </Link>
          </div>

          <div className="hero-rise-delay-3 mt-8 h-96 w-full sm:mt-10 sm:h-[28rem] lg:h-[32rem]">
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

          <ol className="mx-auto mt-16 grid max-w-5xl gap-0 sm:mt-20 sm:grid-cols-3">
            {missionPillars.map((pillar, i) => (
              <li
                key={pillar.title}
                className="flex flex-col px-0 py-10 text-left sm:px-8 sm:py-12"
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

          {/* Desktop: titles on left, picture + text on right */}
          <div className="mt-10 hidden lg:grid lg:grid-cols-12 lg:gap-12">
            <div
              role="tablist"
              aria-label="Areas of focus"
              className="flex h-full flex-col divide-y divide-line border-t border-b border-line lg:col-span-4"
            >
              {problems.map((problem) => {
                const active = selectedFocus === problem.title
                return (
                  <button
                    key={problem.title}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedFocus(problem.title)}
                    className={`flex flex-1 cursor-pointer items-center text-left transition-colors focus:outline-none ${
                      active ? 'text-crimson' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span className="font-display text-xl tracking-tight xl:text-[1.35rem]">
                      {problem.title}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProblem.title}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14, ease: 'easeOut' }}
                >
                  <p className="min-h-[2.5em] font-display text-[1.7rem] leading-[1.25] tracking-tight text-ink xl:text-[2rem] xl:leading-[1.22]">
                    {activeProblem.lede}
                  </p>
                  <p className="mt-3.5 min-h-[3.3em] max-w-2xl text-[1.0625rem] leading-[1.65] text-ink-soft">
                    {activeProblem.summary}
                  </p>
                  <Plate
                    src={activeProblem.art}
                    bg={activeProblem.bg}
                    bgGradient={activeProblem.bgGradient}
                    zoom={activeProblem.zoom}
                    fit={activeProblem.bg ? 'contain' : 'cover'}
                    className="mt-6 aspect-[2/1] w-full"
                    loading="eager"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile: accordion drawers */}
          <div className="mt-8 border-t border-line sm:mt-10 lg:hidden">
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
