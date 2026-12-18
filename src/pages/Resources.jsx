import JoinCTA from '../components/JoinCTA'
import { ArrowUpRightIcon } from '../components/icons'
import { researchOrganizations, resourceSections } from '../data/resources'

const [courseSection, ...otherSections] = resourceSections
const course = courseSection?.items?.[0]

function ResourceLink({ item }) {
  return (
    <a
      href={item.href ?? '#'}
      {...(item.href
        ? { target: '_blank', rel: 'noreferrer' }
        : { onClick: (event) => event.preventDefault() })}
      className="group inline-flex items-center gap-1.5 no-underline"
    >
      <span className="text-base leading-snug tracking-tight text-ink underline-offset-4 group-hover:underline">
        {item.title}
      </span>
      <ArrowUpRightIcon className="h-3.5 w-3.5 shrink-0 text-muted transition duration-200 group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-crimson" />
    </a>
  )
}

export default function Resources() {
  return (
    <div className="flex flex-1 flex-col bg-paper">
      <section className="bg-paper">
        <div className="mx-auto w-full max-w-site px-5 pt-16 pb-10 sm:px-8 sm:pt-20 sm:pb-12">
          <h1 className="animate-rise font-display text-4xl tracking-tight text-ink sm:text-5xl">
            Resources
          </h1>
        </div>
      </section>

      {course ? (
        <section className="bg-surface">
          <div className="mx-auto flex max-w-site flex-col gap-6 px-5 py-12 sm:px-8 sm:py-16 md:flex-row md:items-center md:justify-between md:gap-12">
            <div className="max-w-2xl animate-rise">
              <h2 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
                {course.title}
              </h2>
              {course.description ? (
                <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
                  {course.description}
                </p>
              ) : null}
            </div>
            {course.href ? (
              <a
                href={course.href}
                target="_blank"
                rel="noreferrer"
                className="btn-solid shrink-0 self-start md:self-center"
              >
                View course
              </a>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-site px-5 py-14 sm:px-8 sm:py-20">
        <div className="animate-rise-delay border-b border-line">
          {[...otherSections, { title: 'Research Organizations', items: researchOrganizations }].map(
            (section) => (
              <div
                key={section.title}
                className="grid gap-6 border-t border-line py-10 sm:py-12 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-12"
              >
                <h2 className="font-display text-2xl font-normal tracking-tight text-ink sm:text-[1.75rem]">
                  {section.title}
                </h2>
                <ul className="grid gap-x-12 gap-y-4 sm:grid-cols-2">
                  {section.items.map((item) => (
                    <li key={item.href ?? item.title}>
                      <ResourceLink item={item} />
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </div>
      </section>

      <JoinCTA title="New members always welcome." />
    </div>
  )
}
