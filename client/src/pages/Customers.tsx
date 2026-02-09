import { useCustomers } from "@/hooks/use-dashboard";
import { Loader } from "@/components/Loader";
import { useState } from "react";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Customers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [clusterFilter, setClusterFilter] = useState<string>("");
  
  const { data, isLoading } = useCustomers({
    page,
    limit: 15,
    search,
    cluster: clusterFilter || undefined
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1); // Reset to page 1 on search
  };

  const statusColors: Record<string, string> = {
    'Active': 'bg-green-500/10 text-green-400 border-green-500/20',
    'At-Risk': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    'Churned': 'bg-red-500/10 text-red-400 border-red-500/20'
  };

  return (
    <div className="space-y-8 p-4 lg:p-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight">Customer Database</h2>
          <p className="text-muted-foreground mt-1">Manage and export individual customer records.</p>
        </div>
        
        <Button variant="outline" className="border-white/10 hover:bg-white/5">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl border border-white/5 overflow-hidden"
      >
        {/* Filters Bar */}
        <div className="p-4 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row gap-4 justify-between">
          <form onSubmit={handleSearch} className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search by ID or Contract Type..." 
              className="pl-9 bg-slate-900/50 border-white/10 text-white placeholder:text-slate-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </form>

          <div className="flex gap-2">
            <select 
              className="bg-slate-900/50 border border-white/10 rounded-md text-sm text-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
              value={clusterFilter}
              onChange={(e) => { setClusterFilter(e.target.value); setPage(1); }}
            >
              <option value="">All Clusters</option>
              <option value="Active">Active</option>
              <option value="At-Risk">At-Risk</option>
              <option value="Churned">Churned</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        <div className="relative min-h-[400px]">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm z-10">
              <Loader />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-white/[0.02]">
                <TableRow className="border-white/5 hover:bg-transparent">
                  <TableHead className="text-slate-400 font-medium">Customer ID</TableHead>
                  <TableHead className="text-slate-400 font-medium">Cluster</TableHead>
                  <TableHead className="text-slate-400 font-medium">Tenure</TableHead>
                  <TableHead className="text-slate-400 font-medium">Spend</TableHead>
                  <TableHead className="text-slate-400 font-medium">Usage Freq</TableHead>
                  <TableHead className="text-slate-400 font-medium">Last Interaction</TableHead>
                  <TableHead className="text-right text-slate-400 font-medium">Contract</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      No results found.
                    </TableCell>
                  </TableRow>
                ) : (
                  data?.items.map((customer) => (
                    <TableRow key={customer.id} className="border-white/5 hover:bg-white/[0.02] transition-colors">
                      <TableCell className="font-mono text-slate-300">#{customer.customerId}</TableCell>
                      <TableCell>
                        <span className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium border",
                          statusColors[customer.clusterLabel || 'Active']
                        )}>
                          {customer.clusterLabel}
                        </span>
                      </TableCell>
                      <TableCell className="text-slate-300">{customer.tenure} months</TableCell>
                      <TableCell className="text-slate-300 font-mono">${customer.totalSpend.toFixed(2)}</TableCell>
                      <TableCell className="text-slate-300">{customer.usageFrequency}x</TableCell>
                      <TableCell className="text-slate-300">{customer.lastInteraction} days ago</TableCell>
                      <TableCell className="text-right text-slate-300 capitalize">{customer.contractLength} Month</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="p-4 border-t border-white/5 bg-white/[0.02] flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Showing <span className="text-white font-medium">{data?.items.length || 0}</span> of <span className="text-white font-medium">{data?.total || 0}</span> customers
          </p>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || isLoading}
              className="border-white/10 hover:bg-white/5 disabled:opacity-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => p + 1)}
              disabled={!data || data.items.length < 15 || isLoading}
              className="border-white/10 hover:bg-white/5 disabled:opacity-50"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
