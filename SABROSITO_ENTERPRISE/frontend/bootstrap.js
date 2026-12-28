const API = (window.SABROSITO_API_URL || "").replace(/\/$/, "");
const STORAGE_KEY = "sabrosito_abastecimiento_v2";
const TOKEN_KEY = "sabrosito_access_token";
const $ = (s) => document.querySelector(s);

function showLogin(message = "") {
  document.querySelector("#sabrosito-auth")?.remove();
  const layer = document.createElement("div");
  layer.id = "sabrosito-auth";
  layer.innerHTML = `
    <style>
      #sabrosito-auth{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:rgba(4,10,18,.96);font-family:Manrope,Arial,sans-serif;padding:20px}
      #sabrosito-auth .panel{width:min(420px,100%);padding:32px;border:1px solid #29465a;border-radius:20px;background:#101d2b;color:#eef5fb;box-shadow:0 24px 80px #0008}
      #sabrosito-auth h2{margin:0 0 8px;font-size:25px}#sabrosito-auth p{color:#9fb1c2;font-size:13px;line-height:1.6}
      #sabrosito-auth label{display:block;margin:18px 0 7px;font-size:12px;color:#b9c9d8}
      #sabrosito-auth input{width:100%;box-sizing:border-box;padding:13px;border:1px solid #344b60;border-radius:10px;background:#0b1520;color:white;font:inherit}
      #sabrosito-auth button{width:100%;margin-top:22px;padding:13px;border:0;border-radius:10px;background:#20b889;color:#041b15;font-weight:800;cursor:pointer}
      #sabrosito-auth .error{color:#ffb36b;min-height:18px;font-size:12px}
    </style>
    <form class="panel">
      <div style="color:#31d5a3;font-weight:800;letter-spacing:2px;font-size:11px">SABROSITO · ENTERPRISE</div>
      <h2>Acceso al sistema</h2><p>Ingresa con las credenciales de administración configuradas en el servidor.</p>
      <label>Usuario</label><input name="username" autocomplete="username" required value="admin">
      <label>Contraseña</label><input name="password" type="password" autocomplete="current-password" required>
      <div class="error">${message}</div><button>Iniciar sesión</button>
    </form>`;
  document.body.append(layer);
  layer.querySelector("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = layer.querySelector("button");
    const error = layer.querySelector(".error");
    button.disabled = true; button.textContent = "Verificando…"; error.textContent = "";
    try {
      const form = new FormData(event.currentTarget);
      const response = await fetch(`${API}/api/auth/login`, {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({username:form.get("username"),password:form.get("password")})
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "No se pudo iniciar sesión.");
      sessionStorage.setItem(TOKEN_KEY, result.token);
      await startApplication(true);
    } catch (err) {
      error.textContent = err.message;
      button.disabled = false; button.textContent = "Iniciar sesión";
    }
  });
}

async function request(path, options = {}) {
  const token = sessionStorage.getItem(TOKEN_KEY);
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {...(options.headers || {}), ...(token ? {Authorization:`Bearer ${token}`} : {})}
  });
  if (response.status === 401) throw new Error("Sesión vencida. Vuelve a iniciar sesión.");
  if (!response.ok) {
    const body = await response.json().catch(()=>({}));
    throw new Error(body.message || `Error del servidor (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

async function startApplication(fromLogin = false) {
  try {
    // PostgreSQL es la fuente de verdad. Nunca importar automáticamente el localStorage
    // antiguo: podría contener catálogos de demostración o datos de otra instalación.
    const remote = await request("/api/state");
    if (!remote.state) throw new Error("La base de datos no tiene el estado inicial. Revisa la migración SQL.");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(remote.state));
    window.SABROSITO_API = {request, token:()=>sessionStorage.getItem(TOKEN_KEY), file:async(path)=>{const response=await fetch(`${API}${path}`,{headers:{Authorization:`Bearer ${sessionStorage.getItem(TOKEN_KEY)}`}});if(response.status===401)throw new Error('Sesión vencida. Vuelve a iniciar sesión.');if(!response.ok)throw new Error('No se pudo descargar el comprobante.');return response.blob();}};
    document.querySelector("#sabrosito-auth")?.remove();
    await import("/app.js");
    document.documentElement.dataset.apiReady = "true";
    window.dispatchEvent(new CustomEvent("sabrosito:ready"));
  } catch (err) {
    sessionStorage.removeItem(TOKEN_KEY);
    showLogin(err.message || "No se pudo conectar con el servidor.");
  }
}

const token = sessionStorage.getItem(TOKEN_KEY);
if (token) await startApplication();
else showLogin();
