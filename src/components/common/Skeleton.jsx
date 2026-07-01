import React from "react";

export const Skeleton = ({ className = "", variant = "rect", width, height }) => {
  const variantClasses = {
    circle: "rounded-full",
    rect: "rounded-lg",
    text: "rounded h-4 w-full",
  };

  return (
    <div
      className={`animate-pulse bg-slate-200/80 dark:bg-slate-700/50 ${variantClasses[variant] || ""} ${className}`}
      style={{
        width: width || undefined,
        height: height || undefined,
      }}
    />
  );
};

export const CardSkeleton = () => (
  <div className="glass-card p-6 flex flex-col gap-4">
    <Skeleton variant="rect" className="w-full h-48" />
    <div className="flex justify-between items-start gap-4">
      <div className="flex-1">
        <Skeleton variant="text" className="w-3/4 mb-2" />
        <Skeleton variant="text" className="w-1/2" />
      </div>
      <Skeleton variant="circle" className="w-10 h-10 shrink-0" />
    </div>
    <div className="flex gap-2">
      <Skeleton variant="rect" className="w-16 h-6" />
      <Skeleton variant="rect" className="w-16 h-6" />
    </div>
    <div className="flex items-center justify-between mt-2 pt-4 border-t border-slate-100">
      <Skeleton variant="text" className="w-20" />
      <Skeleton variant="rect" className="w-24 h-10" />
    </div>
  </div>
);

export const ListSkeleton = ({ count = 3 }) => (
  <div className="flex flex-col gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="glass p-4 flex gap-4 items-center">
        <Skeleton variant="rect" className="w-16 h-16 shrink-0" />
        <div className="flex-1 flex flex-col gap-2">
          <Skeleton variant="text" className="w-1/3" />
          <Skeleton variant="text" className="w-1/2" />
        </div>
        <Skeleton variant="rect" className="w-20 h-8" />
      </div>
    ))}
  </div>
);

export default Skeleton;
