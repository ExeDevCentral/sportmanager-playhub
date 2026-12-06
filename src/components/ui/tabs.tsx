"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import gsap from "gsap"
import { Tabs as TabsPrimitive } from "radix-ui"
import { resolveDropletEdges, type LiquidBox } from "@/lib/water-math"
import { isReducedMotion, spawnWaterDropRipple } from "@/components/dashboard/water-motion"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  const listRef = React.useRef<HTMLDivElement>(null)
  const dropletRef = React.useRef<HTMLSpanElement>(null)
  const boxRef = React.useRef<LiquidBox | null>(null)

  React.useLayoutEffect(() => {
    if (variant !== "default") return
    const list = listRef.current
    const droplet = dropletRef.current
    if (!list || !droplet) return

    const syncDroplet = () => {
      const activeTrigger = list.querySelector<HTMLElement>(
        '[data-slot="tabs-trigger"][data-state="active"]'
      )
      if (!activeTrigger) {
        droplet.style.opacity = "0"
        return
      }

      const left = activeTrigger.offsetLeft
      const top = activeTrigger.offsetTop
      const right = Math.max(0, list.clientWidth - (left + activeTrigger.offsetWidth))
      const bottom = Math.max(0, list.clientHeight - (top + activeTrigger.offsetHeight))
      const to: LiquidBox = { top, right, bottom, left }

      const paint = (b: LiquidBox) => {
        droplet.style.opacity = "1"
        droplet.style.top = `${b.top.toFixed(2)}px`
        droplet.style.bottom = `${b.bottom.toFixed(2)}px`
        droplet.style.left = `${b.left.toFixed(2)}px`
        droplet.style.right = `${b.right.toFixed(2)}px`
      }

      const st = boxRef.current
      if (!st || isReducedMotion()) {
        boxRef.current = { ...to }
        paint(to)
      } else {
        const axis = list.closest('[data-orientation="vertical"]') ? "y" : "x"
        const { lead, trail } = resolveDropletEdges(st, to, axis)
        gsap.killTweensOf(st)
        gsap.to(st, {
          [lead]: to[lead],
          ...(axis === "x"
            ? { top: to.top, bottom: to.bottom }
            : { left: to.left, right: to.right }),
          duration: 0.34,
          ease: "power3.out",
          overwrite: "auto",
          onUpdate: () => paint(st),
        })
        gsap.to(st, {
          [trail]: to[trail],
          delay: 0.045,
          duration: 0.58,
          ease: "power3.inOut",
          overwrite: "auto",
          onUpdate: () => paint(st),
        })
      }
    }

    syncDroplet()

    const observer = new MutationObserver(() => syncDroplet())
    observer.observe(list, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-state"],
    })

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncDroplet) : null
    ro?.observe(list)

    return () => {
      observer.disconnect()
      ro?.disconnect()
      if (boxRef.current) gsap.killTweensOf(boxRef.current)
    }
  }, [variant])

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {variant === "default" && (
        <span
          ref={dropletRef}
          aria-hidden="true"
          className="pointer-events-none absolute z-0 rounded-md bg-background shadow-sm ring-1 ring-primary/30 opacity-0 dark:bg-input/45"
        />
      )}
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      onClick={(e) => {
        spawnWaterDropRipple(e.currentTarget, e.clientX, e.clientY)
        onClick?.(e)
      }}
      className={cn(
        "relative z-10 overflow-hidden inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/65 transition-colors group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent",
        "data-[state=active]:text-foreground dark:data-[state=active]:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-[state=active]:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
