interface AppSidebarProps {
  src: string;
  alt: string;
}

/** Vertical plate along the left of an app body. */
export default function AppSidebar({ src, alt }: AppSidebarProps) {
  return (
    <div className="app-sidebar flex w-[6.6rem] shrink-0 justify-center self-stretch overflow-hidden bg-[#F4E6C8] sm:w-[9.9rem]">
      <img
        src={src}
        alt={alt}
        className="h-auto max-h-full w-full object-contain object-top"
        decoding="async"
      />
    </div>
  );
}
