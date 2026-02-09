import { useDashboardStats } from "@/hooks/use-dashboard";
import { MetricCard } from "@/components/MetricCard";
import { Users, UserMinus, DollarSign, Activity } from "lucide-react";
import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from "recharts";
import { motion } from "framer-motion";
import { Loader } from "@/components/Loader";
import { cn } from "@/lib/utils";

// Standardized palette
const COLORS = ['#22c55e', '#f59e0b', '#ef4444']; // Green, Amber, Red

export default function Home() {
  const { data: stats, isLoading, error } = useDashboardStats();

  if (isLoading) return <Loader />;
  if (error || !stats) return <div className="p-8 text-center text-red-400">Error loading dashboard data.</div>;

  // Format data for charts
  const clusterData = stats.clusters.map(c => ({
    name: c.label,
    value: c.count,
    color: c.color
  }));

  const comparisonData = stats.clusters.map(c => ({
    name: c.label,
    Spend: Math.round(c.avgSpend),
    Tenure: Math.round(c.avgTenure)
  }));

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
    return (
      <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" className="text-xs font-bold">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-8 p-4 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">Executive Overview</h2>
          <p className="text-muted-foreground mt-1">Real-time customer segmentation and churn analysis.</p>
        </div>
        <div className="flex gap-2 text-xs font-mono bg-slate-900/50 p-1.5 rounded-lg border border-white/5">
          <span className="px-2 py-1 rounded bg-white/5 text-white">Monthly View</span>
          <span className="px-2 py-1 rounded text-muted-foreground hover:bg-white/5 hover:text-white transition-colors cursor-pointer">Quarterly</span>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <MetricCard 
          title="Total Customers" 
          value={stats.totalCustomers.toLocaleString()} 
          icon={Users} 
          colorClass="text-blue-400"
          delay={0}
        />
        <MetricCard 
          title="Churn Rate" 
          value={`${stats.churnRate.toFixed(1)}%`} 
          subtitle="Below industry avg (15%)"
          icon={UserMinus} 
          colorClass="text-rose-400"
          trend={{ value: 2.4, isUp: false }}
          delay={0.1}
        />
        <MetricCard 
          title="Avg. Spend" 
          value={`$${stats.averageSpend.toFixed(0)}`} 
          icon={DollarSign} 
          colorClass="text-emerald-400"
          trend={{ value: 5.1, isUp: true }}
          delay={0.2}
        />
        <MetricCard 
          title="Active Clusters" 
          value={stats.clusters.length} 
          subtitle="Identified Segments"
          icon={Activity} 
          colorClass="text-purple-400"
          delay={0.3}
        />
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="lg:col-span-1 glass-card rounded-2xl p-6 flex flex-col"
        >
          <h3 className="text-lg font-semibold text-white mb-6 font-display">Customer Distribution</h3>
          <div className="flex-1 min-h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={clusterData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={100}
                  innerRadius={60}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {clusterData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                  itemStyle={{ color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Absolute center text */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <span className="block text-3xl font-bold text-white">{stats.totalCustomers}</span>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">Total</span>
              </div>
            </div>
          </div>
          
          <div className="mt-6 space-y-3">
            {stats.clusters.map((cluster) => (
              <div key={cluster.label} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cluster.color }} />
                  <span className="font-medium text-slate-200">{cluster.label}</span>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-white">{cluster.count}</div>
                  <div className="text-xs text-muted-foreground">{cluster.percentage.toFixed(1)}%</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bar Chart Section */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="lg:col-span-2 glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold text-white font-display">Segment Performance Comparison</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-indigo-500" />
                <span className="text-xs text-slate-400">Avg Spend ($)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm bg-slate-600" />
                <span className="text-xs text-slate-400">Avg Tenure (Months)</span>
              </div>
            </div>
          </div>
          
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                barGap={8}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8' }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  tick={{ fill: '#94a3b8' }} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(value) => `$${value}`} 
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
                <Bar 
                  dataKey="Spend" 
                  fill="#6366f1" 
                  radius={[6, 6, 0, 0]} 
                  barSize={60}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            {stats.clusters.map((cluster) => (
              <div key={cluster.label} className="text-center p-4 rounded-xl bg-white/5 border border-white/5">
                <p className="text-xs text-muted-foreground uppercase mb-1">{cluster.label} Avg Spend</p>
                <p className={cn("text-xl font-bold font-mono", 
                  cluster.label === 'Active' ? 'text-green-400' : 
                  cluster.label === 'Churned' ? 'text-red-400' : 'text-amber-400'
                )}>
                  ${cluster.avgSpend.toFixed(0)}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
