// src/components/PerfilProfesionalBar.jsx
// Barra compacta editable con los datos del profesional (Felipe René) que se imprimen en los PDFs.
import React, { useState } from 'react';
import { UserCheck, Pencil, Check } from 'lucide-react';
import { getPerfilProfesional, guardarPerfilProfesional } from '../utils/perfilProfesional';

export default function PerfilProfesionalBar({ onChange }) {
  const [perfil, setPerfil] = useState(() => getPerfilProfesional());
  const [editando, setEditando] = useState(false);

  const actualizar = (campo, valor) => {
    setPerfil((prev) => ({ ...prev, [campo]: valor }));
  };

  const guardar = () => {
    const guardado = guardarPerfilProfesional(perfil);
    setPerfil(guardado);
    setEditando(false);
    if (onChange) onChange(guardado);
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-4 border border-slate-700 shadow-xs">
      {!editando ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600/20 text-blue-300 border border-blue-500/30 rounded-xl">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-blue-300">
                Encabezado oficial para PDF
              </div>
              <div className="text-sm font-black">{perfil.nombre}</div>
              <div className="text-[11px] text-slate-300">
                {perfil.titulo}
                {perfil.matricula ? ` · Mat. ${perfil.matricula}` : ' · (Sin matrícula cargada)'}
                {perfil.localidad ? ` · ${perfil.localidad}` : ''}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="flex items-center gap-1.5 text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-2 rounded-xl cursor-pointer transition"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Editar datos</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-blue-300">
              Datos del Profesional (se guardan en este dispositivo)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={perfil.nombre}
              onChange={(e) => actualizar('nombre', e.target.value)}
              placeholder="Nombre completo"
              className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={perfil.titulo}
              onChange={(e) => actualizar('titulo', e.target.value)}
              placeholder="Título (ej: Lic. / Téc. en HyS)"
              className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={perfil.matricula}
              onChange={(e) => actualizar('matricula', e.target.value)}
              placeholder="Matrícula profesional"
              className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={perfil.localidad}
              onChange={(e) => actualizar('localidad', e.target.value)}
              placeholder="Localidad / Provincia"
              className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              value={perfil.email}
              onChange={(e) => actualizar('email', e.target.value)}
              placeholder="Correo electrónico"
              className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={perfil.telefono}
              onChange={(e) => actualizar('telefono', e.target.value)}
              placeholder="Teléfono / WhatsApp"
              className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setPerfil(getPerfilProfesional());
                setEditando(false);
              }}
              className="text-xs font-bold text-slate-300 hover:text-white px-3 py-2 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={guardar}
              className="flex items-center gap-1.5 text-xs font-black bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl cursor-pointer transition"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Guardar perfil</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
