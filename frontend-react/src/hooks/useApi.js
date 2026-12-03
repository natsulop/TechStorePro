import { useState, useEffect, useContext } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";

// Pide datos al backend con el token de la sesión.
// Devuelve { datos, cargando, error } para que cada página decida qué dibujar.
function useApi(ruta) {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const ubicacion = useLocation();

    const [datos, setDatos] = useState(null);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function cargar() {
            try {
                const respuesta = await fetch("http://localhost:3000" + ruta, {
                    headers: {
                        Authorization: "Bearer " + localStorage.getItem("token")
                    }
                });

                // 401: no hay token. 403: el token ya no sirve (venció o está mal).
                // ... o la sesion esta bien pero falta el permiso ( el rol).   En ese caso no se cierra nada 
                // se cierra la sesion y se manda a ingresar, para volver despues a esta misma pagina 
                if (respuesta.status === 401 || respuesta.status === 403) {
                    const cuerpo = await respuesta.json();
                    if (respuesta.status === 403 && /rol/.test(cuerpo.error)){
                        setError("No tienes permiso para ver esto.");
                        return;
                    }
                    logout();
                    Navegar("/login", {
                        state: {
                            aviso: "Tu sesion termino. Ingresa de nuevo para continuar ",
                            desde: ubicacion.pathname,
                        },
                    });
                    return;
                }

                if (!respuesta.ok) throw new Error("respuesta no válida");

                setDatos(await respuesta.json());
            } catch {
                setError("No se pudieron cargar los datos. Revisa que el backend esté encendido.");
            } finally {
                setCargando(false);
            }
        }

        cargar();
    }, [ruta]);

    return { datos, cargando, error };
}

export default useApi;