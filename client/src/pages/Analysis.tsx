import { useClusterFeatures } from "@/hooks/use-dashboard";
import { Loader } from "@/components/Loader";
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid
} from 'recharts';
import { motion } from "framer-motion";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Analysis() {
  const { data: features, isLoading } = useClusterFeatures();
  const [activeFeature, setActiveFeature] = useState<string | null>(null);

  if (isLoading) return <Loader />;
  if (!features) return <div>No data available</div>;

  // Normalize data for Radar Chart (scale 0-100 relative to max)
  const radarData = features.map(f => {
    const maxVal = Math.max(f.Active, f["At-Risk"], f.Churned);
    return {
      subject: f.feature.replace(/([A-Z])/g, ' $1').trim(), // Add spaces to camelCase
      Active: (f.Active / maxVal) * 100,
      "At-Risk": (f["At-Risk"] / maxVal) * 100,
      Churned: (f.Churned / maxVal) * 100,
      fullMark: 100
    };
  });

  const displayFeatures = features.map(f => ({
    ...f,
    featureName: f.feature.replace(/([A-Z])/g, ' $1').trim()
  }));

  const currentFeatureData = activeFeature 
    ? [displayFeatures.find(f => f.feature === activeFeature)!]
    : displayFeatures;

  return (
    <div className="space-y-8 p-4 lg:p-8 max-w-7xl mx-auto">
      <div>
        <h2 className="text-3xl font-display font-bold text-white tracking-tight">Cluster Analysis</h2>
        <p className="text-muted-foreground mt-1">Deep dive into feature distributions across segments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Radar Chart */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card rounded-2xl p-6 min-h-[500px] flex flex-col"
        >
          <h3 className="text-lg font-semibold text-white mb-2 font-display">Feature Profile Comparison</h3>
          <p className="text-sm text-muted-foreground mb-6">Normalized metrics (0-100 scale) to compare shape.</p>
          
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                
                <Radar name="Active" dataKey="Active" stroke="#22c55e" strokeWidth={2} fill="#22c55e" fillOpacity={0.1} />
                <Radar name="At-Risk" dataKey="At-Risk" stroke="#f59e0b" strokeWidth={2} fill="#f59e0b" fillOpacity={0.1} />
                <Radar name="Churned" dataKey="Churned" stroke="#ef4444" strokeWidth={2} fill="#ef4444" fillOpacity={0.1} />
                
                <Legend iconType="circle" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Feature Breakdown */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card rounded-2xl p-6 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-white font-display">Detailed Breakdown</h3>
            <div className="flex gap-2">
              <Button 
                variant={activeFeature === null ? "secondary" : "ghost"} 
                size="sm" 
                onClick={() => setActiveFeature(null)}
                className="text-xs"
              >
                All
              </Button>
              {features.map(f => (
                <Button
                  key={f.feature}
                  variant={activeFeature === f.feature ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setActiveFeature(f.feature)}
                  className="text-xs"
                >
                  {f.feature}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto space-y-8 pr-2">
            {currentFeatureData.map((item) => (
              <div key={item.feature} className="space-y-2">
                <h4 className="text-sm font-medium text-slate-300 capitalize">{item.featureName}</h4>
                <div className="h-48 w-full bg-slate-900/50 rounded-lg border border-white/5 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={[
                        { name: 'Active', value: item.Active, fill: '#22c55e' },
                        { name: 'At-Risk', value: item["At-Risk"], fill: '#f59e0b' },
                        { name: 'Churned', value: item.Churned, fill: '#ef4444' },
                      ]}
                      margin={{ top: 0, right: 30, left: 40, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={60} tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
