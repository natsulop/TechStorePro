import { useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

// Devuelve una funcion para GUARDAR cambios en el backend (put por defecto , o el metodo que se indica)
// con el token de la sesion 
// si el token vencio. cierra la sesion y manda a ingresar, igual que useApi
function useEnviar() {
  const { logout } = useContext(AuthContext);
  const navegar = useNavigate();
  const ubicacion = useLocation();

  async function enviar(ruta, cuerpo, metodo = "PUT") {
    const respuesta = await fetch("http://localhost:3000" + ruta, {
      method: metodo,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
      body: JSON.stringify(cuerpo),
    });

    const datos = await respuesta.json();
    // 401 o 403: la sesion no sirve. pero un 403 de "rol" es otra cosa: la sesion esta bien pero falta permiso

    if (respuesta.status === 401 || (respuesta.status === 403 && 
      !/rol/.test(datos.error))) {
      logout();
      navegar("/login", {
        state: {
          aviso: "Tu sesión terminó. Ingresa de nuevo para continuar",
          desde: ubicacion.pathname,
        },
      });
      return null;
    }

    
    return { ok: respuesta.ok, datos };
  }

  return enviar;
}

export default useEnviar;