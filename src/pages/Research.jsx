import { Fragment, useState } from 'react'
import { ArrowUpRightIcon } from '../components/icons'
import { AFFILIATED_AUTHORS, RESEARCH_CATEGORIES, researchEntries } from '../data/research'

const publicEntries = researchEntries.filter((entry) => entry.approved)

function AuthorList({ authors }) {
  return (
    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
      {authors.map((author, index) => {
        const isLast = index === authors.length - 1
        const isSecondLast = index === authors.length - 2
        const sep = isLast ? '' : authors.length === 2 ? ' and ' : isSecondLast ? ', and ' : ', '
        const affiliated = AFFILIATED_AUTHORS.has(author)
        return (
          <Fragment key={author}>
            {affiliated ? <strong className="font-semibold text-ink">{author}</strong> : author}
            {sep}
          </Fragment>
        )
      })}
    </p>
  )
}

function ResearchList({ entries }) {
  return (
    <div className="divide-y divide-line border-b border-line">
      {entries.map((entry) => (
        <article
          key={entry.id}
          className="grid gap-4 py-8 lg:grid-cols-[20fr_80fr] lg:gap-10"
        >
          <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 text-sm lg:flex-col lg:gap-y-1">
            <span className="font-medium text-crimson">
              {entry.categories.join(' · ')}
            </span>
            <span className="text-muted">
              {[entry.year, entry.type].filter(Boolean).join(' · ')}
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-[1.35rem] leading-[1.28] tracking-tight text-ink sm:text-[1.45rem] sm:leading-snug">
              {entry.href ? (
                <a
                  href={entry.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group transition-colors hover:text-crimson"
                >
                  {entry.title}
                  <ArrowUpRightIcon className="ml-1.5 inline h-3.5 w-3.5 -translate-y-0.5 text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-1 group-hover:text-crimson" />
                </a>
              ) : (
                entry.title
              )}
            </h3>

            <AuthorList authors={entry.authors} />

            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">
              {entry.summary}
            </p>
          </div>
        </article>
      ))}
    </div>
  )
}

export default function Research() {
  const [activeCategory, setActiveCategory] = useState('All')

  const visibleEntries =
    activeCategory === 'All'
      ? publicEntries
      : publicEntries.filter((entry) => entry.categories.includes(activeCategory))

  const publishedEntries = visibleEntries.filter((entry) => entry.section === 'publications')
  const inProgressEntries = visibleEntries.filter((entry) => entry.section === 'in-progress')

  return (
    <div className="flex flex-1 flex-col bg-paper">
      <section className="mx-auto w-full max-w-site px-5 pt-16 pb-20 sm:px-8 sm:pt-20 sm:pb-28">
        <h1 className="animate-rise font-display text-4xl tracking-tight text-ink sm:text-5xl">
          Research
        </h1>

        <div
          role="tablist"
          aria-label="Filter research by category"
          className="animate-rise mt-6 -mx-5 flex flex-nowrap gap-x-7 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:gap-y-2 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {RESEARCH_CATEGORIES.map((category) => {
            const active = activeCategory === category
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 cursor-pointer whitespace-nowrap text-base transition-colors focus:outline-none focus-visible:underline ${
                  active ? 'font-medium text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {category}
              </button>
            )
          })}
        </div>

        <div className="animate-rise mt-4 sm:mt-5">
          {visibleEntries.length > 0 ? (
            <>
              {publishedEntries.length > 0 ? <ResearchList entries={publishedEntries} /> : null}

              {inProgressEntries.length > 0 ? (
                <div className={publishedEntries.length > 0 ? 'mt-12 sm:mt-14' : ''}>
                  <h2 className="mb-1 font-display text-xl tracking-tight text-muted sm:text-2xl">
                    Work in Progress
                  </h2>
                  <ResearchList entries={inProgressEntries} />
                </div>
              ) : null}
            </>
          ) : (
            <p className="py-10 text-sm text-muted">No publications in this category yet.</p>
          )}
        </div>
      </section>
    </div>
  )
}
