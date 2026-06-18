import Link from "next/link";
import { ReactNode } from "react";

interface NavItem {
  href: string;
  label: string;
  isActive?: boolean;
  hasIndicator?: boolean;
}

export default function NavBar({ id, page }: { id: string; page: string }) {
  const navItems: NavItem[] = [
    {
      href: `/pipeline/${id}`,
      label: "Details",
      isActive: page == "details" ? true : false,
    },
    {
      href: `/pipeline/${id}/photos`,
      label: "Photos",
      isActive: page == "photos" ? true : false,
    },
    {
      href: `/pipeline/${id}/documents`,
      label: "Documents",
      isActive: page == "documents" ? true : false,
    },
    {
      href: `/pipeline/${id}/financials`,
      label: "Financials",
      isActive: page == "financials" ? true : false,
    },
    {
      href: `/pipeline/${id}/comments`,
      label: "Comments",
      isActive: page == "comments" ? true : false,
    },
    {
      href: `/pipeline/${id}/activity`,
      label: "Activity",
      isActive: page == "activity" ? true : false,
    },
    {
      href: `/pipeline/${id}/tasks`,
      label: "Tasks",
      isActive: page == "tasks" ? true : false,
    },
  ];

  return (
    <nav className="mt-5 border-b border-[#2F2F2F]">
      <ul className="flex space-x-6 pl-8 max-w-screen-2xl mx-auto">
        {navItems.map((item) => (
          <NavItem key={item.href} {...item} />
        ))}
      </ul>
    </nav>
  );
}

function NavItem({ href, label, isActive, hasIndicator }: NavItem) {
  return (
    <li className="relative">
      <Link
        href={href}
        className={`
          text-base font-medium relative text-gray-400 hover:text-white border-b-2 py-1.5 border-transparent inline-block px-5
        `}
      >
        {label}
        {isActive && (
          <span className="text-primaryColor w-full left-0 hover:text-theme-green/90 border-b-2 border-primaryColor py-1.5 px-5 inline-block absolute -bottom-[3px]"></span>
        )}
      </Link>
      {hasIndicator && (
        <span className="absolute top-2 -right-1 rounded-full bg-white text-theme-black size-4 text-[10px] grid place-content-center font-medium">
          1
        </span>
      )}
    </li>
  );
}
