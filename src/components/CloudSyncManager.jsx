// src/components/CloudSyncManager.jsx
// Componente invisible montado en App: mantiene la sesión de Supabase, activa el
// respaldo automático cuando corresponde y sube los cambios locales con debounce.
// Si no hay nube configurada, no hace nada.

import { useEffect, useRef } from 'react';
import { supabase } from '../utils/supabaseClient';
import { EVENTO_DATOS, notificarEstadoNube } from '../utils/eventosDatos';
import {
  estaSyncActivo,
  activarSync,
  subirSiCambio,
  subirRespaldo,
  evaluarEstadoNube
} from '../utils/cloudBackup';

export default function CloudSyncManager() {
  const timerRef = useRef(null);
  const userIdRef = useRef(null);
  const enCursoRef = useRef(false);
  const procesandoSesionRef = useRef(false);

  useEffect(() => {
    if (!supabase) return undefined;
    let activo = true;

    const programarSubida = (delay = 2500) => {
      const userId = userIdRef.current;
      if (!userId || !estaSyncActivo(userId)) return;
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        if (!activo || enCursoRef.current) return;
        enCursoRef.current = true;
        notificarEstadoNube({ estado: 'sincronizando' });
        try {
          const res = await subirSiCambio(userId);
          if (!activo) return;
          if (res?.subido) {
            notificarEstadoNube({ estado: 'sincronizado', fecha: res.fecha, fechaISO: res.fechaISO, bytes: res.bytes });
          } else if (res?.offline) {
            notificarEstadoNube({ estado: 'offline' });
          } else if (res?.ok === false) {
            notificarEstadoNube({ estado: 'error', error: res.error || 'No se pudo subir el respaldo.' });
          } else {
            notificarEstadoNube({ estado: 'sincronizado', sinCambios: true });
          }
        } catch (err) {
          if (activo) notificarEstadoNube({ estado: 'error', error: err?.message || 'No se pudo subir el respaldo.' });
        } finally {
          enCursoRef.current = false;
        }
      }, delay);
    };

    const prepararUsuario = async (session) => {
      const userId = session?.user?.id || null;
      userIdRef.current = userId;
      if (!userId) {
        notificarEstadoNube({ estado: 'desconectado' });
        return;
      }
      if (procesandoSesionRef.current) return;
      procesandoSesionRef.current = true;
      try {
        if (estaSyncActivo(userId)) {
          notificarEstadoNube({ estado: 'sincronizado' });
        } else {
          const estado = await evaluarEstadoNube(userId);
          if (!activo) return;
          if (!estado.hayNube) {
            // Primer respaldo de esta cuenta: subimos lo que hay en este dispositivo.
            activarSync(userId);
            const res = await subirRespaldo(userId);
            if (res?.ok) {
              notificarEstadoNube({ estado: 'sincronizado', fecha: res.fecha, fechaISO: res.fechaISO, nuevo: true });
            } else {
              notificarEstadoNube({ estado: 'error', error: res?.error || 'No se pudo crear el respaldo inicial.' });
            }
          } else if (estado.mismoDispositivo) {
            // Mismo dispositivo que subió el respaldo: retomamos la sincronización.
            activarSync(userId);
            notificarEstadoNube({ estado: 'sincronizado', info: estado.info });
          } else {
            // Hay un respaldo de otro dispositivo: la UI pregunta qué hacer (no pisamos nada).
            notificarEstadoNube({ estado: 'conflicto', info: estado.info });
          }
        }
        if (activo && estaSyncActivo(userId)) programarSubida(800);
      } catch (err) {
        if (activo) notificarEstadoNube({ estado: 'error', error: err?.message || 'Error al consultar la nube.' });
      } finally {
        procesandoSesionRef.current = false;
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (activo) prepararUsuario(data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Supabase desaconseja awaits dentro del callback: diferimos al siguiente tick.
      setTimeout(() => {
        if (activo) prepararUsuario(session);
      }, 0);
    });

    const onDatos = () => programarSubida(2500);
    const onOnline = () => programarSubida(500);
    const onVis = () => {
      if (document.visibilityState === 'hidden') programarSubida(100);
    };
    window.addEventListener(EVENTO_DATOS, onDatos);
    window.addEventListener('online', onOnline);
    document.addEventListener('visibilitychange', onVis);
    const intervalo = setInterval(() => programarSubida(200), 30000);

    return () => {
      activo = false;
      clearTimeout(timerRef.current);
      clearInterval(intervalo);
      window.removeEventListener(EVENTO_DATOS, onDatos);
      window.removeEventListener('online', onOnline);
      document.removeEventListener('visibilitychange', onVis);
      try {
        sub.subscription.unsubscribe();
      } catch {
        /* noop */
      }
    };
  }, []);

  return null;
}
