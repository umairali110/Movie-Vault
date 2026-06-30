"use client";

import Link from "next/link";
import { getUser, clearAuth, saveUser } from "@/app/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import { Search, Bell, Menu, X, Sun, Moon } from "lucide-react";
import { useState, useEffect, useRef } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/movies/trending", label: "Trending" },
  { href: "/movies/popular", label: "Popular" },
  { href: "/movies/top-rated", label: "Top Rated" },
  { href: "/movies/upcoming", label: "Upcoming" },
  { href: "/movies/now-playing", label: "Now Playing" },
  { href: "/favourites", label: "Favorites" },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUser(getUser());
    setMobileOpen(false);
  }, [pathname]);

  // Pick up avatar/name changes immediately, even without navigating
  useEffect(() => {
    const refreshUser = () => setUser(getUser());

    window.addEventListener("focus", refreshUser);
    window.addEventListener("user-updated", refreshUser);

    return () => {
      window.removeEventListener("focus", refreshUser);
      window.removeEventListener("user-updated", refreshUser);
    };
  }, []);

  useEffect(() => {
    const saved = (localStorage.getItem("theme") as "dark" | "light") || "dark";
    setTheme(saved);
    document.documentElement.classList.toggle("dark", saved === "dark");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const logout = () => {
    clearAuth();
    setUser(null);
    setProfileOpen(false);
    setMobileOpen(false);
    router.push("/login");
  };

  const avatarSrc = user?.avatar
    ? `${process.env.NEXT_PUBLIC_API_URL}${user.avatar}`
    : "/user-placeholder.png";

  return (
    <nav className="bg-background/80 backdrop-blur-sm border-b border-border/50 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-md hover:bg-muted/50 transition-colors"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5 text-foreground" /> : <Menu className="h-5 w-5 text-foreground" />}
            </button>

            <Link href="/" className="flex items-center">
              <span className="h-8 w-8 flex items-center justify-center bg-primary/20 rounded-lg">
                <span className="text-primary text-xl font-bold">🎬</span>
              </span>
              <span className="hidden md:block text-xl font-bold text-primary ml-2">MovieVault</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`transition-colors ${
                  pathname === link.href ? "text-foreground font-medium" : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <button onClick={toggleTheme} className="p-2 rounded-md hover:bg-muted/50 transition-colors" aria-label="Toggle theme">
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-muted hover:text-foreground" />
              ) : (
                <Moon className="h-4 w-4 text-muted hover:text-foreground" />
              )}
            </button>

            <button
              onClick={() => router.push("/search")}
              className="p-2 rounded-md hover:bg-muted/50 transition-colors"
              aria-label="Search"
            >
              <Search className="h-4 w-4 text-muted hover:text-foreground" />
            </button>

            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-md hover:bg-muted/50 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4 text-muted hover:text-foreground" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3 items-center justify-center bg-primary text-[10px] font-medium text-white rounded-full">
                  3
                </span>
              </button>

              {notifOpen && (
                <div className="z-50 mt-2 w-72 origin-top-right absolute right-0 rounded-md shadow-lg bg-card/95 backdrop-blur-md border border-border/50 p-2">
                  <p className="px-3 py-2 text-xs uppercase tracking-wide text-muted">Notifications</p>
                  <div className="px-3 py-2 text-sm text-muted hover:bg-muted/10 hover:text-foreground rounded-md cursor-pointer">
                    New episode of your favorite show is out
                  </div>
                  <div className="px-3 py-2 text-sm text-muted hover:bg-muted/10 hover:text-foreground rounded-md cursor-pointer">
                    "Obsession" just hit 7.9 rating
                  </div>
                  <div className="px-3 py-2 text-sm text-muted hover:bg-muted/10 hover:text-foreground rounded-md cursor-pointer">
                    3 new titles added to Trending
                  </div>
                </div>
              )}
            </div>

            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center space-x-2 p-2 rounded-md hover:bg-muted/50 transition-colors"
                >
                  <div className="h-8 w-8 flex-shrink-0">
                    <img
                      src={avatarSrc}
                      alt="User avatar"
                      className="h-full w-full rounded-full object-cover bg-muted"
                    />
                  </div>
                  <span className="hidden md:inline text-sm font-medium text-foreground">{user.name}</span>
                  <svg
                    className={`h-4 w-4 text-muted transition-transform ${profileOpen ? "rotate-180" : ""}`}
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>

                {profileOpen && (
                  <div className="z-50 mt-2 w-56 origin-top-right absolute right-0 rounded-md shadow-lg bg-card/95 backdrop-blur-md border border-border/50 p-1">
                    <div className="py-1 space-y-1">
                      <Link
                        href="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-sm text-muted hover:bg-muted/10 hover:text-foreground rounded-md"
                      >
                        Profile
                      </Link>
                      <Link
                        href="/profile?tab=password"
                        onClick={() => setProfileOpen(false)}
                        className="block px-4 py-2 text-sm text-muted hover:bg-muted/10 hover:text-foreground rounded-md"
                      >
                        Settings
                      </Link>
                      <button
                        onClick={logout}
                        className="block w-full text-left px-4 py-2 text-sm text-muted hover:bg-muted/10 hover:text-foreground rounded-md"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center">
                <Link href="/login" className="px-3 py-2 rounded-md text-sm font-medium text-foreground hover:bg-muted/50 transition-colors">
                  Login
                </Link>
                <Link
                  href="/register"
                  className="ml-3 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-border/50 py-4 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm transition-colors ${
                  pathname === link.href ? "bg-muted/10 text-foreground" : "text-muted hover:bg-muted/10 hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {!user && (
              <div className="flex gap-3 px-3 pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-3 py-2 rounded-md text-sm font-medium text-foreground border border-border/50 hover:bg-muted/50 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center px-3 py-2 bg-primary text-white rounded-md hover:bg-primary-dark transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}