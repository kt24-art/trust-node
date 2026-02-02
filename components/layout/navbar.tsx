import Link from "next/link";
import { Search, Bell } from "lucide-react";
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/60 bg-white/80 backdrop-blur-xl">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <Link href="/" className="flex items-center gap-2 group transition-all">
          <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-3 h-3 bg-white rounded-sm rotate-45" />
          </div>
          <span className="text-xl font-bold text-slate-900 tracking-tight">
            TrustNode
          </span>
        </Link>

        <div className="flex-1 max-w-lg hidden md:block">
          <div className="relative group">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-slate-900 transition-colors" />
            <input
              type="text"
              placeholder="知見を検索..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-100/50 border border-transparent rounded-2xl text-sm focus:bg-white focus:border-slate-200 focus:ring-4 focus:ring-slate-900/5 transition-all outline-none"
            />
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-1">
          {[
            { name: "ホーム", href: "/" },
            { name: "コミュニティ", href: "/communities" },
            { name: "スコア", href: "/dashboard" },
          ].map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button className="p-2.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-blue-500 rounded-full border-2 border-white" />
          </button>
          
          <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="text-sm font-semibold text-slate-600 hover:text-slate-900 px-4 py-2 transition-colors">
                  ログイン
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="text-sm font-semibold bg-slate-900 text-white px-5 py-2.5 rounded-xl hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/10 transition-all active:scale-95">
                  はじめる
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <UserButton 
                afterSignOutUrl="/" 
                appearance={{
                  elements: {
                    avatarBox: "w-9 h-9 rounded-xl overflow-hidden shadow-sm border border-slate-200"
                  }
                }}
              />
            </SignedIn>
          </div>
        </div>
      </div>
    </header>
  );
}
