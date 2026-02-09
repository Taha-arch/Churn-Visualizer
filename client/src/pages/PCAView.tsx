import { usePCAData } from "@/hooks/use-dashboard";
import { Loader } from "@/components/Loader";
import { 
  ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid 
} from 'recharts';
import { motion } from "framer-motion";
import { useState } from "react";
import { Info } from "lucide-react";

export default function PCAView() {
  const { data: pcaData, isLoading } = usePCAData();
  const [activeCluster, setActiveCluster] = useState<string | null>(null);

  if (isLoading) return <Loader />;
  if (!pcaData) return <div>No data available</div>;

  const getClusterColor = (cluster: string) => {
    const colors: Record<string, string> = {
      'Active': '#22c55e',
      'At-Risk': '#f59e0b',
      'Churned': '#ef4444'
    };
    return colors[cluster] || '#8884d8';
  };

  const filteredData = (activeCluster 
    ? pcaData.filter(d => d.cluster === activeCluster)
    : pcaData).map(d => ({
      ...d,
      fill: getClusterColor(d.cluster)
    }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="glass-card p-3 rounded-lg border border-white/10 shadow-xl">
          <p className="text-sm font-bold text-white mb-1">Customer #{data.details.customerId}</p>
          <div className="space-y-1 text-xs text-slate-300">
            <p>Cluster: <span style={{ color: data.fill }}>{data.cluster}</span></p>
            <p>Age: {data.details.age}</p>
            <p>Spend: ${data.details.spend.toFixed(2)}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 p-4 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">PCA Visualization</h2>
          <p className="text-muted-foreground mt-1">2D Projection of high-dimensional customer feature space.</p>
        </div>
        
        <div className="flex gap-2">
          {['Active', 'At-Risk', 'Churned'].map((cluster) => {
            const colors: Record<string, string> = {
              'Active': 'text-green-500 border-green-500/30 hover:bg-green-500/10',
              'At-Risk': 'text-amber-500 border-amber-500/30 hover:bg-amber-500/10',
              'Churned': 'text-red-500 border-red-500/30 hover:bg-red-500/10'
            };
            
            return (
              <button
                key={cluster}
                onClick={() => setActiveCluster(activeCluster === cluster ? null : cluster)}
                className={`px-4 py-2 rounded-lg border transition-all text-sm font-medium
                  ${activeCluster === cluster ? 'bg-white/10 ring-2 ring-white/20' : 'bg-transparent'}
                  ${colors[cluster]}
                `}
              >
                {cluster}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-2xl p-4 lg:p-8 h-[600px] relative overflow-hidden"
      >
        <div className="absolute top-6 right-6 z-10 p-4 bg-slate-900/80 backdrop-blur-md rounded-xl border border-white/5 max-w-xs">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
            <p className="text-xs text-slate-300 leading-relaxed">
              This scatter plot uses <strong>Principal Component Analysis (PCA)</strong> to reduce customer data into two dimensions (X and Y). 
              Points closer together represent customers with similar behaviors. The clear separation between colors indicates strong segmentation model performance.
            </p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
            <XAxis type="number" dataKey="x" name="PCA 1" stroke="#64748b" tick={{ fontSize: 12 }} />
            <YAxis type="number" dataKey="y" name="PCA 2" stroke="#64748b" tick={{ fontSize: 12 }} />
            <ZAxis type="number" range={[40, 40]} />
            <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Customers" data={filteredData} fill="#8884d8" animationDuration={1000}>
              {filteredData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
