import { motion } from "framer-motion";

export function Loader() {
  return (
    <div className="w-full h-[60vh] flex flex-col items-center justify-center">
      <div className="relative w-20 h-20">
        <motion.span
          className="absolute inset-0 border-4 border-slate-800 rounded-full"
        />
        <motion.span
          className="absolute inset-0 border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent rounded-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 text-muted-foreground font-mono text-sm animate-pulse"
      >
        Loading data model...
      </motion.p>
    </div>
  );
}
