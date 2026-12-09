import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
      <div className="bg-sidebar lg:border-r lg:border-stroke"><Navbar /></div>
      <div className="mx-auto flex w-full min-w-0 max-w-[1536px] flex-col px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">{children}</main>
        <Footer />
      </div>
    </div>
  );
}
