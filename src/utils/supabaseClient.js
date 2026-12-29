// src/utils/supabaseClient.js
// Cliente Supabase (navegador). Usa la PUBLISHABLE KEY (pública por diseño);
// la clave secreta (sb_secret_...) NUNCA va en la app.
// Se puede sobreescribir con variables de entorno de Vite (Vercel / .env.local).

import { createClient } from '@supabase/supabase-js';

const URL_DEFECTO = 'https://agylfdnlomoastaptnci.supabase.co';
// Publishable key del proyecto: está diseñada para el cliente y la seguridad se basa en RLS.
const KEY_DEFECTO = 'sb_publishable_wqUAP1B34zHI-5i3EibLLA_XNlkqTug';

export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || URL_DEFECTO;
export const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  KEY_DEFECTO;

export const supabaseConfigurado = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase = supabaseConfigurado
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
