export function ThreadLensMark() {
  return (
    <div className="relative grid size-8 place-items-center rounded-xl bg-neutral-900 text-white shadow-sm dark:bg-white dark:text-neutral-950">
      <span className="absolute size-3.5 rounded-full border-[1.5px] border-current" />
      <span className="absolute ml-3 mt-3 h-[1.5px] w-2 rotate-45 rounded-full bg-current" />
    </div>
  );
}
