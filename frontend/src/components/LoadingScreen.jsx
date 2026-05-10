import { motion } from "framer-motion";

export default function LoadingScreen({ title = "Loading...", subtitle = "Preparing your next view." }) {
  return (
    <div className="flex min-h-[280px] items-center justify-center px-4">
      <div className="glass-panel theme-ring w-full max-w-xl rounded-[2rem] border p-8 text-center text-slate-800">
        <div className="mx-auto flex w-fit items-center gap-3">
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.2, ease: "easeInOut" }}
            className="h-3 w-3 rounded-full bg-sky-400"
          />
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.2, ease: "easeInOut", delay: 0.15 }}
            className="h-3 w-3 rounded-full bg-blue-500"
          />
          <motion.span
            animate={{ scale: [1, 1.2, 1], opacity: [0.45, 1, 0.45] }}
            transition={{ repeat: Number.POSITIVE_INFINITY, duration: 1.2, ease: "easeInOut", delay: 0.3 }}
            className="h-3 w-3 rounded-full bg-amber-400"
          />
        </div>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight text-slate-800">{title}</h2>
        <p className="mt-3 text-sm leading-7 text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}
