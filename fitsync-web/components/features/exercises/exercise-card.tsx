import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Plus } from "lucide-react"

import { BarbellIcon } from "@/components/icons/barbell-icon"
import { Card } from "@/components/ui/card"
import { IconButton } from "@/components/ui/icon-button"
import type { ExerciseSummary } from "@/lib/types/exercises"
import { DifficultyBars } from "./difficulty-bars"

type ExerciseCardProps = {
  exercise: ExerciseSummary
  /** Shows the round + button on the photo. */
  onAdd?: () => void
}

/**
 * The whole card opens the exercise: the link in the title is stretched over it
 * with ::after, and the + button sits above that layer.
 */
export function ExerciseCard({ exercise: e, onAdd }: ExerciseCardProps) {
  return (
    <Card
      asChild
      padding="none"
      className="group flex h-full flex-col transition-colors focus-within:border-border-hover hover:border-border-hover"
    >
      <article>
        <div className="relative h-44 bg-radial-[ellipse_at_50%_30%] from-border to-card-end to-70%">
          <Image
            src={e.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 270px, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: e.imagePosition }}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-b from-transparent from-50% to-card-end/90" />
          {onAdd && (
            <IconButton
              variant="overlay"
              size="md"
              label={`Add ${e.name} to today's workout`}
              onClick={onAdd}
              className="absolute top-3 right-3 z-10 [&_svg]:size-[18px]"
            >
              <Plus />
            </IconButton>
          )}
        </div>
        <div className="flex flex-1 flex-col px-[18px] pt-4 pb-[18px]">
          <h3 className="font-heading text-[21px] leading-[1.15] font-bold uppercase">
            <Link
              href={`/exercises/${e.id}`}
              className="text-foreground after:absolute after:inset-0 after:rounded-3xl focus-visible:after:outline-2 focus-visible:after:outline-ring"
            >
              {e.name}
            </Link>
          </h3>
          <p className="mt-1.5 mb-3.5 flex items-center gap-2 text-meta text-soft-foreground">
            <span aria-hidden="true" className="size-[7px] shrink-0 rounded-full bg-primary" />
            {[e.primaryMuscle, ...e.secondaryMuscles].join(" · ")}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2.5">
            <span className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-meta text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <BarbellIcon className="size-[15px]" />
                {e.equipment}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <DifficultyBars level={e.difficulty} />
                {e.difficulty}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="flex size-[34px] shrink-0 items-center justify-center rounded-full border border-border-strong text-soft-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
            >
              <ArrowRight className="size-4" />
            </span>
          </div>
        </div>
      </article>
    </Card>
  )
}
