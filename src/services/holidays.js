import { useQuery } from "@tanstack/react-query";
import api from "@/utils/token";

export const useIndianHolidays = (year = new Date().getFullYear()) => {
  return useQuery({
    queryKey: ["indian-holidays", year],
    queryFn: async () => {
      const { data } = await api.get(`/holidays/indian?year=${year}`);
      return data.data;
    },
    staleTime: 1000 * 60 * 60 * 24, // Cache for 24 hours
  });
};
