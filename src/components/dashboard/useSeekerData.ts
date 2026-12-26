import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/components/auth/AuthProvider";
import { fetchCandidateProfile, fetchCandidateReferrals } from "@/lib/seeker-data";
import { listCandidateDocuments } from "@/lib/seeker-documents";
import { getSeekerStorage } from "@/lib/seeker-storage";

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

/** What the database can store for seekers; asked once and kept for the page's lifetime. */
export function useSeekerStorage() {
  return useQuery({
    queryKey: ["seeker-storage"],
    queryFn: getSeekerStorage,
    staleTime: Infinity,
  });
}

export function useCandidateDocuments() {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const storage = useSeekerStorage();
  return useQuery({
    queryKey: ["candidate-documents", userId],
    queryFn: () => listCandidateDocuments(userId),
    enabled: Boolean(userId) && storage.data?.documents === true,
    // Private links last an hour; refresh them well before that.
    staleTime: 20 * 60 * 1000,
    refetchInterval: 40 * 60 * 1000,
  });
}
