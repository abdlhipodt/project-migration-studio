import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/components/auth/AuthProvider";
import { fetchCandidateProfile, fetchCandidateReferrals } from "@/lib/seeker-data";

// The session lives in the browser, so these reads start only after sign-in is known there.
export function useCandidateProfile() {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  return useQuery({
    queryKey: ["candidate-profile", userId],
    queryFn: () => fetchCandidateProfile(userId),
    enabled: Boolean(userId),
  });
}

export function useCandidateReferrals() {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  return useQuery({
    queryKey: ["candidate-referrals", userId],
    queryFn: () => fetchCandidateReferrals(userId),
    enabled: Boolean(userId),
  });
}
