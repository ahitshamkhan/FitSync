"use client"

// TEMPORARY: interactive part of the component gallery.

import { useState } from "react"
import { MoreHorizontal, Pencil, Trash2, User, Target, Lock } from "lucide-react"

import { Avatar } from "@/components/ui/avatar"
import { StatusPill } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Field } from "@/components/ui/field"
import { FilterChip, FilterChipGroup } from "@/components/ui/filter-chip"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { ProgressBar } from "@/components/ui/progress-bar"
import { RatingScale } from "@/components/ui/rating-scale"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/components/ui/toast"

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-label text-subtle-foreground uppercase">{title}</h2>
      {children}
    </section>
  )
}

export function InteractiveDemo() {
  const [range, setRange] = useState<"7" | "30">("7")
  const [filter, setFilter] = useState("all")
  const [stars, setStars] = useState<number | null>(4)
  const [energy, setEnergy] = useState<number | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [notify, setNotify] = useState(true)
  const [gender, setGender] = useState<string>()

  return (
    <>
      <Block title="Toast">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => toast("Activity saved")}>Success toast</Button>
          <Button variant="outline" onClick={() => toast("Couldn't save. Try again.", "error")}>Error toast</Button>
          <Button variant="outline" onClick={() => toast("Your data export is being prepared", "info")}>Info toast</Button>
        </div>
      </Block>

      <Block title="Dialog / ConfirmDialog / DropdownMenu">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Button variant="destructive" onClick={() => setConfirmOpen(true)}>Open confirm</Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton variant="outline" size="sm" label="Goal actions">
                <MoreHorizontal aria-hidden="true" />
              </IconButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => toast("Edit chosen", "info")}>
                <Pencil aria-hidden="true" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem destructive onSelect={() => setConfirmOpen(true)}>
                <Trash2 aria-hidden="true" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Log activity</DialogTitle>
              <DialogDescription>Calories burned are estimated from your steps and weight.</DialogDescription>
            </DialogHeader>
            <div>
              <Field label="Steps">
                <Input inputMode="numeric" endSlot="steps" />
              </Field>
              <Field label="Active minutes" error="Active minutes can't be more than 1,440">
                <Input defaultValue="1,600" endSlot="min" />
              </Field>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={() => { setDialogOpen(false); toast("Activity saved") }}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Leave December 100K Steps?"
          description="Your score will be removed from the leaderboard."
          confirmLabel="Leave"
          onConfirm={() => { setConfirmOpen(false); toast("You left December 100K Steps") }}
        />
      </Block>

      <Block title="Tabs (underline, vertical) / Select / Switch">
        <Tabs defaultValue="how">
          <TabsList aria-label="Exercise sections">
            <TabsTrigger value="how">How to</TabsTrigger>
            <TabsTrigger value="sets">Sets</TabsTrigger>
            <TabsTrigger value="alt">Alternatives</TabsTrigger>
          </TabsList>
          <TabsContent value="how" className="pt-4 text-sm text-soft-foreground">How-to panel</TabsContent>
          <TabsContent value="sets" className="pt-4 text-sm text-soft-foreground">Sets panel</TabsContent>
          <TabsContent value="alt" className="pt-4 text-sm text-soft-foreground">Alternatives panel</TabsContent>
        </Tabs>
        <Tabs variant="vertical" defaultValue="profile" className="flex gap-6">
          <TabsList aria-label="Settings sections" className="w-60 rounded-3xl border border-border bg-linear-to-b from-card to-card-end p-2.5 shadow-card">
            <TabsTrigger value="profile"><User aria-hidden="true" />Profile</TabsTrigger>
            <TabsTrigger value="targets"><Target aria-hidden="true" />Daily targets</TabsTrigger>
            <TabsTrigger value="password"><Lock aria-hidden="true" />Password</TabsTrigger>
          </TabsList>
          <TabsContent value="profile" className="flex-1 text-sm">Profile panel</TabsContent>
          <TabsContent value="targets" className="flex-1 text-sm">Targets panel</TabsContent>
          <TabsContent value="password" className="flex-1 text-sm">Password panel</TabsContent>
        </Tabs>
        <div className="grid max-w-2xl grid-cols-1 items-end gap-6 sm:grid-cols-2">
          <Field label="Gender">
            <Select
              value={gender}
              onValueChange={setGender}
              placeholder="Choose…"
              options={[
                { value: "f", label: "Female" },
                { value: "m", label: "Male" },
                { value: "n", label: "Prefer not to say" },
              ]}
            />
          </Field>
          <label className="mb-7 flex items-center justify-between gap-4 text-sm font-medium">
            New assigned workout
            <Switch checked={notify} onCheckedChange={setNotify} />
          </label>
        </div>
      </Block>

      <Block title="SegmentedControl / FilterChip">
        <div className="flex flex-wrap items-center gap-6">
          <SegmentedControl
            label="Chart range"
            value={range}
            onValueChange={setRange}
            options={[{ value: "7", label: "7 days" }, { value: "30", label: "30 days" }]}
          />
          <SegmentedControl
            label="Measurement range"
            size="sm"
            value="3M"
            onValueChange={() => {}}
            options={["1M", "3M", "6M", "All"].map((v) => ({ value: v, label: v }))}
          />
        </div>
        <FilterChipGroup label="Filter feedback">
          {["all", "complaints", "feedback"].map((f) => (
            <FilterChip key={f} pressed={filter === f} onClick={() => setFilter(f)} count={f === "all" ? 5 : undefined}>
              {f[0]!.toUpperCase() + f.slice(1)}
            </FilterChip>
          ))}
        </FilterChipGroup>
      </Block>

      <Block title="RatingScale (star, scale)">
        <RatingScale
          label="Rating"
          variant="star"
          value={stars}
          onValueChange={setStars}
          valueLabels={["Very poor", "Poor", "Okay", "Good", "Excellent"]}
        />
        <div className="max-w-md">
          <RatingScale label="Energy this week" value={energy} onValueChange={setEnergy} />
        </div>
      </Block>

      <Block title="Avatar / ProgressBar / StatusPill">
        <div className="flex flex-wrap items-center gap-3">
          {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => <Avatar key={s} name="Ali Raza" size={s} />)}
          <Avatar name="Sara Khan" tone="teal" size="md" />
          <Avatar name="Usman Tariq" tone="neutral" size="md" />
        </div>
        <div className="flex max-w-md flex-col gap-3">
          <ProgressBar label="Steps goal" value={8430} max={10000} valueText="8,430 of 10,000 steps" />
          <ProgressBar label="Water" tone="teal" value={5} max={8} />
          <ProgressBar label="Challenge" tone="warning" size="sm" value={30} />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["open", "in-progress", "resolved", "paid", "due", "overdue", "active", "upcoming", "ended", "awaiting", "replied"] as const).map((s) => (
            <StatusPill key={s} status={s} />
          ))}
        </div>
      </Block>
    </>
  )
}
