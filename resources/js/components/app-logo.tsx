export default function AppLogo({ showText = true }: { showText?: boolean }) {
    return (
        <>
            <div className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl">
                <img
                    src="/logo.jpg"
                    alt="Advanced HMS"
                    className="h-9 w-auto max-w-[2.25rem] rounded-lg object-contain shadow-xs"
                />
            </div>
            {showText && (
                <div className="ms-2.5 grid flex-1 text-start group-data-[collapsible=icon]:hidden transition-opacity duration-200">
                    <span className="truncate text-[14px] leading-tight font-bold tracking-tight text-[#0D4E8A] dark:text-[#EAF7FD]">
                        ADVANCED HMS
                    </span>
                    <span className="truncate text-[11px] leading-tight font-medium text-[#64748B] dark:text-[#94A3B8]">
                        Hospital Management
                    </span>
                </div>
            )}
        </>
    );
}
