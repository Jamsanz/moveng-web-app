import Image from "next/image";
import Link from "next/link";

export function Logo({ size = "default" }: { size?: "small" | "default" | "large" }) {
  const dimensions = {
    small: { img: 28, text: "text-lg" },
    default: { img: 36, text: "text-xl" },
    large: { img: 48, text: "text-2xl" },
  };

  const { img, text } = dimensions[size];

  return (
    <Link href="/" className="flex items-center gap-2 group" id="logo">
      <Image
        src="/logo.png"
        alt="MoveNG Logo"
        width={img}
        height={img}
        className="rounded-xl"
      />
      <span className={`${text} font-bold tracking-tight`}>
        Move<span className="text-primary">NG</span>
      </span>
    </Link>
  );
}
