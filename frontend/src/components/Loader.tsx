const Loader = () => {
  return (
    <div className="flex-center h-screen w-full flex-col gap-3 dark:bg-[#1F1711] bg-[#DDD3C4]">
      <div className="w-10 h-10 rounded-lg border-2 border-[#E0672B] border-t-transparent animate-spin" />
      <span className="font-mono text-xs font-bold uppercase tracking-widest dark:text-[#B9A791] text-[#5C4938]">
        Loading Studio...
      </span>
    </div>
  );
};

export default Loader;
