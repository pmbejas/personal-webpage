import { useEffect, useState } from "react";
import { servicioCatalogo } from "@/services/ServicioCatalogo";
import type { EstimacionRequest, EstimacionResponse } from "@/types/Catalogo";

export function useEstimacion(seleccion: EstimacionRequest | null) {
  const [intento, cambiarIntento] = useState(0);
  const [resultado, guardar] = useState<{
    clave: string; datos: EstimacionResponse | null; intento: number;
  }>();
  const clave = JSON.stringify(seleccion);

  useEffect(() => {
    if (clave === "null") return;
    const control = new AbortController();
    const espera = setTimeout(async () => {
      const respuesta = await servicioCatalogo.estimar(JSON.parse(clave), control.signal);
      if (!control.signal.aborted) guardar({ clave, datos: respuesta.exito ? respuesta.datos : null, intento });
    }, 300);
    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [clave, intento]);

  const vigente = resultado?.clave === clave && resultado.intento === intento;
  return {
    estimacion: vigente ? resultado.datos : undefined,
    reintentar: () => cambiarIntento(valor => valor + 1),
  };
}
