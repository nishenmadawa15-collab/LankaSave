import Image from "next/image";

/**
 * The LankaSave wordmark. "auto" swaps to the light version in the dark theme;
 * "light" always uses it (for placing on the dark green brand band).
 */
export default function BrandLogo({
  variant = "auto",
  className = "h-8 w-auto",
  priority,
}: {
  variant?: "auto" | "light";
  className?: string;
  priority?: boolean;
}) {
  const light = (
    <Image
      src="/images/lankasave-logo-light.png"
      alt="LankaSave"
      width={240}
      height={80}
      priority={priority}
      className={`${className} ${variant === "auto" ? "hidden dark:block" : ""}`}
    />
  );
  if (variant === "light") return light;
  return (
    <>
      <Image
        src="/images/lankasave-logo.png"
        alt="LankaSave"
        width={240}
        height={80}
        priority={priority}
        className={`${className} dark:hidden`}
      />
      {light}
    </>
  );
}
