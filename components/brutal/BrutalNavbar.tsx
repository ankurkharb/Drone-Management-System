'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function BrutalNavbar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/fleet', label: 'Fleet', icon: '🚁' },
    { href: '/missions', label: 'Missions', icon: '🗺️' },
    { href: '/monitoring', label: 'Monitoring', icon: '📡' },
    { href: '/reports', label: 'Reports', icon: '📈' },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <nav className="border-b-brutal border-brutal-black bg-brutal-black text-brutal-white">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">🚁</span>
            <span className="text-xl font-black uppercase">Drone Ops</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  border-2 border-brutal-black px-4 py-2 font-bold uppercase transition-all
                  ${
                    isActive(item.href)
                      ? 'bg-brutal-yellow text-brutal-black shadow-brutal-sm'
                      : 'bg-brutal-white text-brutal-black hover:translate-x-[2px] hover:translate-y-[2px]'
                  }
                `}
              >
                <span className="mr-2">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-4">
            <button className="border-2 border-brutal-white px-4 py-2 font-bold uppercase hover:bg-brutal-white hover:text-brutal-black">
              Profile
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
