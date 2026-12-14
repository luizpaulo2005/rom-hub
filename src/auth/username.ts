// mesmas regras do validador padrão do plugin username do better-auth
// (letras, números, _ e ., de 3 a 30); usado no servidor e no formulário
const usernamePattern = /^[a-zA-Z0-9_.]{3,30}$/

export { usernamePattern }
