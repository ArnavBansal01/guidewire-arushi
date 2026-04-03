import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { auth } from "../firebase";
import { buildApiUrl } from "./api";
import type { AdminStats, UserProfile } from "../types/domain";

export const fetchAdminDashboardData = async (): Promise<{
  stats: AdminStats;
  users: UserProfile[];
}> => {
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      const response = await fetch(
        buildApiUrl("/api/admin/dashboard/summary"),
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const payload = await response.json();
        if (payload?.stats && Array.isArray(payload?.users)) {
          return {
            users: payload.users as UserProfile[],
            stats: payload.stats as AdminStats,
          };
        }
      }
    }
  } catch (error) {
    console.warn("Admin API unavailable, using Firestore fallback", error);
  }

  const usersSnap = await getDocs(collection(db, "users"));
  const usersData: UserProfile[] = [];
  let policyCount = 0;

  usersSnap.forEach((doc) => {
    const data = doc.data();
    usersData.push({ id: doc.id, ...data } as UserProfile);
    if (data.activePlan) {
      policyCount++;
    }
  });

  const claimsSnap = await getDocs(collection(db, "claims"));
  let totalMoneyPaid = 0;
  let flaggedClaims = 0;

  claimsSnap.forEach((doc) => {
    const data = doc.data();
    const status = String(data.status || "").toUpperCase();

    if (status === "PAID" || status === "APPROVED") {
      totalMoneyPaid += Number(data.amount || 0);
    }

    if (status === "FLAGGED" || status === "REJECTED") {
      flaggedClaims++;
    }
  });

  return {
    users: usersData,
    stats: {
      totalUsers: usersData.length,
      activePolicies: policyCount,
      totalPayouts: totalMoneyPaid,
      fraudAlerts: flaggedClaims,
    },
  };
};
