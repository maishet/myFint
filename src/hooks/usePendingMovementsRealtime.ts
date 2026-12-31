import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { PENDING_CONFIRMED_KEYS, refreshFinance } from "../api/refreshFinance";
import { supabase } from "../auth/supabase";

let nextChannel = 0;

/**
 * Pendientes en tiempo real (Supabase): uno nuevo, o uno resuelto en otro dispositivo, refresca los pendientes; si se
 * confirmó, también los movimientos. Cada montaje usa su propio canal: con el mismo nombre, Supabase devuelve el que
 * ya está suscrito (el anterior tarda en cerrarse) y agregarle un aviso lanza un error.
 */
export function usePendingMovementsRealtime() {
  const queryClient = useQueryClient();
  useEffect(() => {
    let channel: ReturnType<typeof supabase.channel> | null = null;
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active || !data.user) return;
      channel = supabase
        .channel(`pending-movements-${data.user.id}-${++nextChannel}`)
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "pending_movements", filter: `user_id=eq.${data.user.id}` },
          (payload) => {
            const confirmed = (payload.new as { status?: string } | null)?.status === "confirmed";
            refreshFinance(queryClient, confirmed ? PENDING_CONFIRMED_KEYS : ["pending-movements"]);
          },
        )
        .subscribe();
    });
    return () => {
      active = false;
      if (channel) supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
