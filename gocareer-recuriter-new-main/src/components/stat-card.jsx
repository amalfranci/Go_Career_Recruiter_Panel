import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { ClientOnly } from "@/components/client-only";
import { staggerItem } from "@/components/motion";
import { cn } from "@/lib/utils";

const defaultSpark = [4, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 16];

export function StatCard({
  label,
  value,
  delta,
  hint,
  icon: Icon,
  spark = defaultSpark,
  index = 0,
  onClick,
}) {
  const isUp = (delta ?? 0) >= 0;
  const data = spark.map((v, i) => ({ i, v }));
  return (
    <motion.div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      variants={{
        ...staggerItem,
        show: {
          ...staggerItem.show,
          transition: {
            ...staggerItem.show.transition,
            delay: index * 0.07,
          },
        },
      }}
      whileHover={{ y: -6, transition: { type: "spring", stiffness: 400, damping: 22 } }}
      className={cn(
        'premium-card group relative flex flex-col justify-between overflow-hidden p-5',
        onClick && 'cursor-pointer',
      )}
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {Icon && (
            <motion.div
              whileHover={{ rotate: 8, scale: 1.08 }}
              className="icon-accent-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            >
              <Icon className="h-[18px] w-[18px]" />
            </motion.div>
          )}
          <span className="pt-2 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {label}
          </span>
        </div>
        {typeof delta === "number" && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 + index * 0.05 }}
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              isUp ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
            )}
          >
            {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(delta)}%
          </motion.span>
        )}
      </div>

      <div className="relative mt-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 + index * 0.06, type: "spring" }}
          className="text-[28px] font-semibold leading-none tracking-tight"
        >
          {value}
        </motion.div>
        {hint && <div className="mt-1.5 text-xs text-muted-foreground">{hint}</div>}
      </div>

      <div className="relative mt-4 -mx-1 h-10 opacity-80 transition-opacity group-hover:opacity-100">
        <ClientOnly fallback={<div className="h-full w-full animate-pulse rounded-md bg-muted/50" />}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`spark-${label.replace(/\s/g, "")}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="v"
                stroke="var(--primary)"
                strokeWidth={1.5}
                fill={`url(#spark-${label.replace(/\s/g, "")})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ClientOnly>
      </div>
    </motion.div>
  );
}
