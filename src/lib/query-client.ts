import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { toast } from "@/lib/toast";

const messageFrom = (error: unknown) => {
  if (isAxiosError(error)) {
    return error.response?.data?.error?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1 },
    mutations: {
      onError: (error) => {
        toast.error(messageFrom(error));
      },
    },
  },
});
