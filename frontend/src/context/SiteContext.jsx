import { createContext, useContext, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const SiteContext = createContext(null);
export const useSite = () => useContext(SiteContext) || {};

export default function SiteProvider({ children }) {
  const { data: settings } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await api.get("/settings")).data,
    staleTime: 10_000,
  });

  useEffect(() => {
    if (!settings) return;
    const r = document.documentElement.style;
    r.setProperty("--brand", settings.primary_color || "#00F0FF");
    r.setProperty("--brand2", settings.secondary_color || "#FF1744");
    document.title = `${settings.agency_name} — Virtual Talent Agency`;
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon && settings.logo_url) favicon.href = fileUrlSafe(settings.logo_url);
  }, [settings]);

  return <SiteContext.Provider value={settings}>{children}</SiteContext.Provider>;
}

function fileUrlSafe(p) {
  return p.startsWith("http") ? p : `${process.env.REACT_APP_BACKEND_URL}/api/files/${p}`;
}
