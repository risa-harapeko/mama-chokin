"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "貯める" },
  { href: "/week", label: "振り返る" },
  { href: "/buttons", label: "よくやること" },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-white">
      <ul className="mx-auto flex max-w-md gap-2 px-3 py-2">
        {TABS.map(({ href, label }) => {
          const current = pathname === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-12 items-center justify-center rounded-full text-sm font-bold ${
                  current ? "bg-main text-white" : "text-sub"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
