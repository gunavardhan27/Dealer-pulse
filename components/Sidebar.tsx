"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Store, Menu, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { Branch } from "@/lib/interface";

interface SidebarProps {
  branches: Branch[];
}

export default function Sidebar({ branches }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside className={`w-full ${isCollapsed ? 'md:w-20' : 'md:w-64'} transition-all duration-300 border-b md:border-b-0 md:border-r border-gray-200 bg-gray-50/50 md:min-h-screen p-4 flex flex-col flex-shrink-0 relative z-20`}>
      <div className="mb-4 md:mb-8 px-2 flex items-center justify-between">
        <h1 className={`text-xl font-bold text-gray-900 flex items-center gap-2 ${isCollapsed ? 'hidden' : 'block'}`}>
          <div className="w-6 h-6 bg-blue-600 rounded-md flex-shrink-0"></div>
          DealerPulse
        </h1>
        {isCollapsed && (
          <div className="w-6 h-6 bg-blue-600 rounded-md flex-shrink-0 mx-auto hidden md:flex"></div>
        )}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)} 
          className="p-1 rounded-md hover:bg-gray-200 text-gray-500 transition-colors hidden md:block flex-shrink-0"
        >
          {isCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <nav className={`flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 scrollbar-hide text-sm font-medium ${isCollapsed ? 'md:items-center' : ''}`}>
        <Link
          href="/"
          className={`flex-shrink-0 flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${pathname === '/' ? 'bg-white shadow-sm border border-gray-200 text-blue-700' : 'text-gray-600 border border-transparent hover:bg-gray-100 hover:text-gray-900'} ${isCollapsed ? 'md:justify-center w-full px-0' : ''}`}
          title={isCollapsed ? "Overview" : undefined}
        >
          <LayoutDashboard className={`w-4 h-4 flex-shrink-0 ${pathname === '/' ? 'text-blue-600' : 'text-gray-400'}`} />
          <span className={isCollapsed ? 'md:hidden' : 'block'}>Overview</span>
        </Link>

        <div className={`hidden md:block pt-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider ${isCollapsed ? 'text-center w-full px-0' : 'px-3'}`}>
          {isCollapsed ? '...' : 'Branches'}
        </div>
        
        {branches.map((branch) => {
          const isActive = pathname.startsWith(`/branch/${branch.id}`);
          return (
            <Link
              key={branch.id}
              href={`/branch/${branch.id}`}
              className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-white shadow-sm border border-gray-200 text-blue-700' : 'text-gray-600 border border-transparent hover:bg-gray-100 hover:text-gray-900'} ${isCollapsed ? 'md:justify-center w-full px-0' : ''}`}
              title={isCollapsed ? branch.name : undefined}
            >
              <Store className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
              <span className={`whitespace-nowrap ${isCollapsed ? 'md:hidden' : 'block'}`}>{branch.name}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
