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
      : ["The registration number must contain only digits, 5 to 20 of them."];
  }

  function emailProblems(value) {
    return RULES.emailPattern.test((value || "").trim())
      ? []
      : ["Enter a valid e-mail address."];
  }

  function passwordProblems(password, registrationNumber) {
    const problems = [];
    const value = password || "";
    if (value.length < RULES.minLength) {
      problems.push(`The password must have at least ${RULES.minLength} characters.`);
    }
    if (new TextEncoder().encode(value).length > RULES.maxBytes) {
      problems.push(`The password must have at most ${RULES.maxBytes} bytes.`);
    }
    if (!/[a-z]/.test(value)) problems.push("The password must have at least one lowercase letter.");
    if (!/[A-Z]/.test(value)) problems.push("The password must have at least one uppercase letter.");
    if (!/[0-9]/.test(value)) problems.push("The password must have at least one number.");
    if (!/[^A-Za-z0-9]/.test(value)) problems.push("The password must have at least one symbol (e.g. @, #, !).");
    if (registrationNumber && value.includes(registrationNumber)) {
      problems.push("The password must not contain the registration number.");
    }
    if (RULES.commonPasswords.includes(value.toLowerCase())) {
      problems.push("This password is too common. Choose another one.");
    }
    return problems;
  }

  // Turns an error response into a message for the student.
  function messageFromResponse(status, body) {
    const detail = body && body.detail;
    if (detail && typeof detail === "object") {
      return { message: detail.message || "Invalid data.", errors: detail.errors || [] };
    }
    if (typeof detail === "string") return { message: detail, errors: [] };
    if (status === 0) return { message: "Could not reach the server. Check your connection.", errors: [] };
    return { message: `Unexpected error (status ${status}).`, errors: [] };
  }

  // Logs go to the browser console (F12 > Console). Passwords, tokens and
  // e-mail addresses are never logged: only field names and status codes.
  function log(level, message, details) {
    const prefix = `[pgl-auth ${new Date().toISOString()}]`;
    console[level](prefix, message, details === undefined ? "" : details);
  }

  async function request(method, path, { body, token } = {}) {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    const started = performance.now();
    const requestSummary = {
      method,
      url: `${API_BASE_URL}${path}`,
      bodyFields: body && typeof body === "object" ? Object.keys(body) : [],
      authenticated: Boolean(token),
    };
    log("info", "request started", requestSummary);

    let response;
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (networkError) {
      log("error", "request failed before a response (network or CORS)", {
        ...requestSummary,
        errorName: networkError && networkError.name,
        errorMessage: networkError && networkError.message,
      });
      return { ok: false, status: 0, data: null, error: messageFromResponse(0, null) };
    }

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      data = null;
    }
    const elapsedMs = Math.round(performance.now() - started);
    if (response.ok) {
      log("info", `response ${response.status} in ${elapsedMs} ms`, {
        ...requestSummary,
        status: response.status,
      });
      return { ok: true, status: response.status, data };
    }
    const error = messageFromResponse(response.status, data);
    log("error", `response ${response.status} in ${elapsedMs} ms`, {
      ...requestSummary,
      status: response.status,
      serverMessage: error.message,
      serverErrors: error.errors,
    });
    return { ok: false, status: response.status, data, error };
  }

  window.PGLApi = {
    request,
    registrationNumberProblems,
    emailProblems,
    passwordProblems,
    API_BASE_URL,
  };
})();
