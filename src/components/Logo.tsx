import Image from "next/image";

export default function Logo({ className = "h-7 w-auto" }: { className?: string }) {
  return <Image src="/brand/logo.svg" alt="TAS BERLIN" width={992} height={551} className={className} priority />;
}
