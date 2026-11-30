import { getServerSession } from "next-auth"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { redirect } from "next/navigation"
import { UserX } from "lucide-react"
import { StatePanel } from "@/src/components/common/StatePanel"

export default async function DashboardIndex() {
  const session = await getServerSession(authOptions)
  
  if (!session) redirect("/login")

  const role = session.user.role

  switch (role) {
    case 'TRIAGE_NURSE':
      redirect('/triage')
      break
    case 'DOCTOR':
      redirect('/ward')
      break
    case 'CLEANER':
      redirect('/cleaning')
      break
    case 'SITE_MANAGER':
      redirect('/ops')
      break
    case 'WARD_NURSE':
      redirect('/ward') 
      break
    default:
      return (
        <StatePanel icon={UserX} title="No workspace for this role">
          Your account&apos;s role ({role}) isn&apos;t linked to a workspace.
          Contact an administrator.
        </StatePanel>
      )
  }
}
