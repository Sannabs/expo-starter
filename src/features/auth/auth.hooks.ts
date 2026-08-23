import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { toast } from "@/lib/toast";
import type { SessionUser } from "./auth.types";

export const authKeys = {
  session: ["auth", "session"] as const,
};

export const useSession = () =>
  useQuery({
    queryKey: authKeys.session,
    queryFn: async (): Promise<SessionUser | null> => {
      const { data, error } = await authClient.getSession();
      if (error) throw new Error(error.message ?? "Could not load session");
      return data?.user ?? null;
    },
    staleTime: 1000 * 60 * 5,
  });

export const useSignOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authClient.signOut(),
    onSuccess: () => {
      toast.success("Signed out");
      // Session is gone; drop every cached query rather than refetching as a guest.
      queryClient.clear();
    },
  });
};
