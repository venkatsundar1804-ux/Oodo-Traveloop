import { motion } from "framer-motion";

const tones = {
  empty: "border-slate-200/80 bg-white/70 text-slate-800 shadow-[0_24px_60px_rgba(118,146,178,0.14)]",
  error: "border-rose-200 bg-rose-50 text-rose-600 shadow-[0_20px_50px_rgba(255,122,106,0.12)]"
};

export default function StatePanel({
  eyebrow,
  title,
  description,
  action,
  tone = "empty"
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className={`rounded-[1.9rem] border p-8 text-center backdrop-blur ${tones[tone]}`}
    >
      {eyebrow ? <p className="text-xs uppercase tracking-[0.28em] opacity-70">{eyebrow}</p> : null}
      <h2 className="mt-4 text-3xl font-semibold tracking-tight">{title}</h2>
      {description ? <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 opacity-80">{description}</p> : null}
      {action ? <div className="mt-7">{action}</div> : null}
    </motion.div>
  );
}
