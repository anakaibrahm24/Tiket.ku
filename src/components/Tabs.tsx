import { cn } from "@/lib/utils";

interface TabItem {
  id: string;
  label: string;
  icon?: string;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}

export const Tabs = ({ items, activeId, onChange, className = "" }: TabsProps) => {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={cn(
        "flex flex-wrap items-center gap-6 border-b border-light-outline-variant pt-2",
        className
      )}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={active}
            aria-controls={`panel-${item.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-2 border-b-2 pb-3.5 transition-colors duration-150 ease-out motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
              active
                ? "border-brand-blue text-light-on-surface"
                : "border-transparent text-light-outline hover:text-light-on-surface"
            )}
          >
            {item.icon ? (
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {item.icon}
              </span>
            ) : null}
            <span className="font-label text-label-lg">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;
