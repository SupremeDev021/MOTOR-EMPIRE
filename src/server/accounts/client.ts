import { createClient, type SupabaseClient } from "@supabase/supabase-js";
export class AccountError extends Error {
  constructor(
    message: string,
    public status = 503,
    public code = "account_unavailable",
  ) {
    super(message);
  }
}
export function accountRequired() {
  return process.env.MOTOR_REQUIRE_AUTH === "1" || process.env.VERCEL === "1";
}
export function accountConfigured() {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}
let client: SupabaseClient | undefined;
export function getAccountClient() {
  if (typeof window !== "undefined") throw Error("Server-only account adapter");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key =
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key)
    throw new AccountError(
      "O serviço de progresso da conta ainda não foi configurado.",
    );
  return (client ??= createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: init?.signal ?? AbortSignal.timeout(15000),
        }),
    },
  }));
}
export async function verifiedPlayer(
  request: Request,
  provider = getAccountClient,
): Promise<string | undefined> {
  const header = request.headers.get("authorization");
  if (!header) {
    if (accountRequired())
      throw new AccountError(
        "Entre na sua conta para continuar.",
        401,
        "sign_in_required",
      );
    return undefined;
  }
  const match = header.match(/^Bearer ([^\s]+)$/i);
  if (!match)
    throw new AccountError(
      "Sessão inválida. Entre novamente.",
      401,
      "invalid_session",
    );
  const { data, error } = await provider().auth.getUser(match[1]);
  if (
    error &&
    ((error.status ?? 0) >= 500 || error.name === "AuthRetryableFetchError")
  )
    throw new AccountError(
      "O serviço de autenticação está indisponível. Tente novamente em instantes.",
      503,
      "auth_unavailable",
    );
  if (error || !data.user || data.user.is_anonymous)
    throw new AccountError(
      "Sua sessão expirou. Entre novamente.",
      401,
      "invalid_session",
    );
  return data.user.id;
}
export function databaseError(error: {
  code?: string;
  message?: string;
}): never {
  if (error.code === "P0429")
    throw new AccountError(
      "Muitas requisições. Aguarde um minuto.",
      429,
      "rate_limit",
    );
  if (error.message?.includes("Revision mismatch"))
    throw new AccountError(
      "Seu progresso foi atualizado em outra sessão. Confira os dados e tente novamente.",
      409,
      "revision_conflict",
    );
  if (error.message?.includes("Legacy account requires migration"))
    throw new AccountError(
      "Esta conta tem dados anteriores que precisam ser migrados sem perda de progresso.",
      409,
      "migration_required",
    );
  if (error.message?.includes("Profile missing"))
    throw new AccountError(
      "Complete o cadastro e o aceite dos termos para jogar com esta conta.",
      409,
      "profile_required",
    );
  throw new AccountError(
    "Não foi possível acessar o progresso da conta. Tente novamente em instantes.",
    503,
    ["PGRST202", "PGRST205"].includes(error.code ?? "")
      ? "migration_missing"
      : "account_unavailable",
  );
}
