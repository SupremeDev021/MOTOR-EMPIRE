import { z } from "zod";
export function normalizeUsername(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .trim()
    .toLowerCase()
    .replace(/^@/, "")
    .replace(/\s+/g, "_");
}
const label = (min: number, max: number, message: string) =>
  z
    .string()
    .transform((v) => v.normalize("NFC").trim().replace(/ +/g, " "))
    .refine(
      (v) =>
        Array.from(v).length >= min &&
        Array.from(v).length <= max &&
        !/[\p{Cc}\p{Cf}<>]/u.test(v),
      message,
    );
export const profileSchema = z.object({
  username: z
    .string()
    .transform(normalizeUsername)
    .pipe(
      z
        .string()
        .min(3, "Use pelo menos 3 caracteres no nome de usuário.")
        .max(24, "Use até 24 caracteres no nome de usuário.")
        .regex(
          /^[a-z0-9_]+$/,
          "Use letras, números e sublinhado no nome de usuário.",
        ),
    ),
  company_name: label(
    2,
    40,
    "Informe uma empresa com 2 a 40 caracteres, sem símbolos < > ou caracteres invisíveis.",
  ),
  city: label(2, 60, "Informe uma cidade com 2 a 60 caracteres."),
  accepted_terms: z.literal(true, {
    error: "Aceite os termos e a política de privacidade para criar a conta.",
  }),
});
export const emailSchema = z
  .string()
  .trim()
  .pipe(z.email({ error: "Informe um e-mail válido." }));
export const passwordSchema = z
  .string()
  .min(12, "Use uma senha com pelo menos 12 caracteres.");
export const registrationSchema = profileSchema.extend({
  email: emailSchema,
  password: passwordSchema,
});
export type FieldName =
  "username" | "company_name" | "city" | "email" | "password" | "terms";
export function fieldErrors(
  error: z.ZodError,
): Partial<Record<FieldName, string>> {
  const fields: Partial<Record<FieldName, string>> = {};
  for (const issue of error.issues) {
    const field =
      issue.path[0] === "accepted_terms"
        ? "terms"
        : (issue.path[0] as FieldName);
    if (field && !fields[field]) fields[field] = issue.message;
  }
  return fields;
}
export function authErrorMessage(error: unknown) {
  const value = (error ?? {}) as {
    code?: string;
    status?: number;
    name?: string;
  };
  if (value.code === "email_address_not_authorized")
    return "O serviço de e-mail ainda não permite enviar a confirmação para este endereço. A configuração de e-mail do jogo precisa ser concluída.";
  if (
    value.code === "over_email_send_rate_limit" ||
    value.code === "over_request_rate_limit" ||
    value.status === 429
  )
    return "O limite de tentativas ou envios foi atingido. Aguarde alguns minutos e tente novamente.";
  if (value.code === "email_not_confirmed")
    return "Confirme seu e-mail antes de entrar. Verifique também a pasta de spam.";
  if (value.code === "invalid_credentials")
    return "E-mail ou senha incorretos. Confira os dados ou recupere o acesso.";
  if (value.code === "weak_password")
    return "Escolha uma senha mais forte, com pelo menos 12 caracteres e sem sequências comuns.";
  if (value.code === "user_already_exists" || value.code === "email_exists")
    return "Já existe uma conta com esse e-mail. Entre ou recupere sua senha.";
  if (value.code === "signup_disabled")
    return "O cadastro está temporariamente indisponível. Tente novamente mais tarde.";
  if (value.code === "email_address_invalid")
    return "Informe um e-mail válido.";
  if (value.code === "unexpected_failure")
    return "Não foi possível concluir o cadastro no servidor. O nome de usuário pode estar em uso; tente outro ou procure o suporte.";
  if (value.name === "AuthRetryableFetchError" || error instanceof TypeError)
    return "Não foi possível conectar ao serviço de contas. Confira sua conexão e tente novamente.";
  return "Não foi possível concluir a solicitação. Tente novamente em instantes.";
}
