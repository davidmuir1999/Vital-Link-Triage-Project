import { getServerSession } from "next-auth";
import { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/src/lib/db";

/**
 * Server Actions are public POST endpoints: the route-level checks in
 * proxy.ts do not protect them. Every mutating action must call this
 * to authenticate the caller and enforce role-based access.
 */
export async function requireRole(allowedRoles: Role[]) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return { error: "You must be logged in to perform this action." } as const;
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    return { error: "User not found in database." } as const;
  }

  if (!allowedRoles.includes(user.role)) {
    return { error: "You do not have permission to perform this action." } as const;
  }

  return { user } as const;
}

/**
 * Route groups like (dashboard) are not part of the URL, so paths such as
 * "/dashboard/ward" never matched a real page. Revalidating from the root
 * layout refreshes every hospital view (ward, ops, cleaning, handover).
 */
export function revalidateHospitalViews() {
  revalidatePath("/", "layout");
}
