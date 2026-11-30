import { redirect } from "next/navigation";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getServerSession as getNextAuthSession } from "next-auth/next";
import { AppSidebar } from "@/src/components/AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/src/components/ui/sidebar";
import DemoRoleSwitcher from "@/src/components/demo/DemoRoleSwitcher";
import { DEMO_MODE } from "@/src/lib/demo";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getNextAuthSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar session={session} />
      <main className="relative flex min-w-0 flex-1 flex-col bg-background">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-card/80 print:hidden">
          <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
          {DEMO_MODE && <DemoRoleSwitcher role={session.user.role} />}
        </header>
        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 print:p-0">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </div>
      </main>
    </SidebarProvider>
  );
}
