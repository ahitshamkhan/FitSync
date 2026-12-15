import { PageHeader } from "@/components/layout/page-header"
import { SectionTabs } from "@/components/ui/section-tabs"

/** Title and the My plan / Programs tabs, shared by both Workouts pages. */
export function WorkoutsHeader({ actions }: { actions?: React.ReactNode }) {
  return (
    <>
      <PageHeader title="Workouts" description="Stay consistent. Train smart." actions={actions} />
      <SectionTabs
        label="Workouts sections"
        className="mb-4"
        tabs={[
          { href: "/workouts", label: "My plan" },
          { href: "/workouts/programs", label: "Programs" },
        ]}
      />
    </>
  )
}
