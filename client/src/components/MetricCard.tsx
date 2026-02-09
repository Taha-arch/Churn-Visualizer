import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isUp: boolean;
  };
  colorClass?: string;
  delay?: number;
}

export function MetricCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend,
  colorClass = "text-primary",
  delay = 0 
}: MetricCardProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass-card rounded-2xl p-6 relative overflow-hidden group hover:bg-slate-800/40 transition-colors"
    >
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-3 rounded-xl bg-white/5 border border-white/5", colorClass)}>
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <div className={cn(
            "flex items-center text-xs font-medium px-2 py-1 rounded-full border",
            trend.isUp 
              ? "bg-green-500/10 text-green-400 border-green-500/20" 
              : "bg-red-500/10 text-red-400 border-red-500/20"
          )}>
            {trend.isUp ? "+" : "-"}{Math.abs(trend.value)}%
          </div>
        )}
      </div>
      
      <div>
        <h3 className="text-sm font-medium text-muted-foreground tracking-wide uppercase mb-1">{title}</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold text-foreground font-display tracking-tight">{value}</span>
          {subtitle && <span className="text-sm text-muted-foreground">{subtitle}</span>}
        </div>
      </div>

      {/* Decorative gradient glow */}
      <div className={cn(
        "absolute -right-6 -bottom-6 w-24 h-24 rounded-full blur-3xl opacity-20 transition-opacity group-hover:opacity-30",
        colorClass.replace("text-", "bg-")
      )} />
    </motion.div>
  );
}
