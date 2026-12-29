import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline" | "busy";
}

export function Avatar({
  src,
  name,
  size = "md",
  status,
  className,
  ...props
}: AvatarProps) {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: "h-8 w-8 text-caption",
    md: "h-10 w-10 text-body-sm",
    lg: "h-12 w-12 text-body",
    xl: "h-16 w-16 text-h4",
  };

  const statusColors = {
    online: "bg-nc-success",
    offline: "bg-nc-gray",
    busy: "bg-nc-critical",
  };

  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={cn(
        "relative inline-flex flex-shrink-0 items-center justify-center rounded-full bg-nc-lavender font-bold text-nc-purple-700 shadow-nc-sm select-none",
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {src && !imageError ? (
        <Image
          src={src}
          alt={name}
          fill
          sizes="64px"
          onError={() => setImageError(true)}
          className="rounded-full object-cover"
        />
      ) : (
        <span>{initials || "NC"}</span>
      )}

      {status && (
        <span
          className={cn(
            "absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-nc-surface",
            statusColors[status]
          )}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
