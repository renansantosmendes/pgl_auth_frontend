// Shared helpers used by every page: HTTP calls to the API, error messages
// and the password rules shown while the student types.
(function () {
  const API_BASE_URL = window.PGL_CONFIG.apiBaseUrl.replace(/\/+$/, "");

  const RULES = {
    registrationPattern: /^[0-9]{5,20}$/,
    emailPattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
    minLength: 10,
    maxBytes: 72,
    commonPasswords: [
      "12345678", "123456789", "1234567890", "password", "password1",
      "password123", "senha1234", "senha12345", "senhaforte", "qwerty123",
      "qwertyuiop", "abc12345", "abcd1234", "iloveyou", "admin123",
      "letmein123", "welcome123", "trustno1", "monkey123", "dragon123",
    ],
  };

  function registrationNumberProblems(value) {
    return RULES.registrationPattern.test(value || "")
      ? []
      : ["A matrícula deve conter apenas números, com 5 a 20 dígitos."];
  }

  function emailProblems(value) {
    return RULES.emailPattern.test((value || "").trim())
      ? []
      : ["Informe um e-mail válido."];
  }

  function passwordProblems(senha, registrationNumber) {
    const problems = [];
    const value = senha || "";
    if (value.length < RULES.minLength) {
      problems.push(`A senha deve ter pelo menos ${RULES.minLength} caracteres.`);
    }
    if (new TextEncoder().encode(value).length > RULES.maxBytes) {
      problems.push(`A senha deve ter no máximo ${RULES.maxBytes} bytes.`);
    }
    if (!/[a-z]/.test(value)) problems.push("A senha deve ter pelo menos uma letra minúscula.");
    if (!/[A-Z]/.test(value)) problems.push("A senha deve ter pelo menos uma letra maiúscula.");
    if (!/[0-9]/.test(value)) problems.push("A senha deve ter pelo menos um número.");
    if (!/[^A-Za-z0-9]/.test(value)) problems.push("A senha deve ter pelo menos um símbolo (ex.: @, #, !).");
    if (registrationNumber && value.includes(registrationNumber)) {
      problems.push("A senha não pode conter a matrícula.");
    }
    if (RULES.commonPasswords.includes(value.toLowerCase())) {
      problems.push("Essa senha é muito comum. Escolha outra.");
    }
    return problems;
  }

  // Turns an error response into a message for the student.
  function messageFromResponse(status, body) {
    const detail = body && body.detail;
    if (detail && typeof detail === "object") {
      return { message: detail.message || "Dados inválidos.", errors: detail.errors || [] };
    }
    if (typeof detail === "string") return { message: detail, errors: [] };
    if (status === 0) return { message: "Não foi possível falar com o servidor. Verifique sua conexão.", errors: [] };
    return { message: `Erro inesperado (código ${status}).`, errors: [] };
  }

  async function request(method, path, { body, token } = {}) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (networkError) {
      return { ok: false, status: 0, data: null, error: messageFromResponse(0, null) };
    }
    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      data = null;
    }
    if (response.ok) return { ok: true, status: response.status, data };
    return { ok: false, status: response.status, data, error: messageFromResponse(response.status, data) };
  }

  window.PGLApi = {
    request,
    registrationNumberProblems,
    emailProblems,
    passwordProblems,
    API_BASE_URL,
  };
})();
