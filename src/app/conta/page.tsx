"use client";
import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { getSupabase } from "@/services/supabase";
import { gameFetch } from "@/services/game-transport";
import { z } from "zod";
import {
  registrationSchema,
  profileSchema,
  emailSchema,
  passwordSchema,
  normalizeUsername,
  fieldErrors,
  authErrorMessage,
  type FieldName,
} from "@/account/registration";
export default function Account() {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [isError, setIsError] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  function changeMode(next: string) {
    setMode(next);
    setMessage("");
    setErrors({});
    setIsError(false);
  }
  function help(field: FieldName) {
    return (
      <>
        {errors[field] && (
          <span className="field-error" id={`${field}-error`}>
            {errors[field]}
          </span>
        )}
      </>
    );
  }
  function accessibility(field: FieldName) {
    const labels: Record<FieldName, string> = {
      username: "Nome de usuário",
      company_name: "Nome da empresa",
      city: "Cidade virtual",
      email: "E-mail",
      password: "Senha",
      terms: "Li e aceito os termos e a política de privacidade",
    };
    return {
      "aria-label": labels[field],
      "aria-invalid": errors[field] ? true : undefined,
      "aria-describedby": errors[field]
        ? `${field}-hint ${field}-error`
        : `${field}-hint`,
    };
  }
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const client = getSupabase();
  useEffect(() => {
    if (!client) return;
    let active = true;
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      setEmail(session?.user.email ?? null);
      setConnected(false);
      setIsError(false);
      if (session && event !== "PASSWORD_RECOVERY")
        setTimeout(() => {
          if (!active) return;
          void gameFetch("/api/game")
            .then(async (res) => {
              const data = await res.json();
              if (!active) return;
              if (!res.ok) {
                if (data.code === "profile_required") setMode("complete");
                throw Error(data.error);
              }
              setConnected(
                data.identity?.kind === "account" &&
                  data.identity.id === session.user.id,
              );
            })
            .catch((e) => {
              if (active) {
                setIsError(true);
                setMessage((e as Error).message);
              }
            });
        }, 0);
      if (event === "PASSWORD_RECOVERY") setMode("password");
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [client]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!client) return;
    setBusy(true);
    setMessage("");
    setErrors({});
    setIsError(false);
    const form = e.currentTarget;
    const data = new FormData(form);
    const mail = String(data.get("email") || "");
    const password = String(data.get("password") || "");
    try {
      if (mode === "complete") {
        const values = profileSchema.parse({
          username: data.get("username"),
          company_name: data.get("company_name"),
          city: data.get("city"),
          accepted_terms: data.get("terms") === "on",
        });
        const { error } = await client.auth.updateUser({ data: values });
        if (error) throw error;
        const res = await gameFetch("/api/game");
        const game = await res.json();
        if (!res.ok) {
          setIsError(true);
          setMessage(game.error);
          return;
        }
        setConnected(game.identity?.kind === "account");
        setMode("login");
        setMessage("Cadastro concluído. Seu progresso será salvo nesta conta.");
      } else if (mode === "signup") {
        const values = registrationSchema.parse({
          email: mail,
          password,
          username: data.get("username"),
          company_name: data.get("company_name"),
          city: data.get("city"),
          accepted_terms: data.get("terms") === "on",
        });
        setUsername(values.username);
        const { data: result, error } = await client.auth.signUp({
          email: values.email,
          password: values.password,
          options: {
            emailRedirectTo: location.origin + "/conta",
            data: {
              username: values.username,
              company_name: values.company_name,
              city: values.city,
              accepted_terms: true,
            },
          },
        });
        if (error) throw error;
        if (result.session) {
          setMode("login");
          setMessage("Conta criada. Verificando seu progresso salvo…");
        } else {
          setConfirmationEmail(values.email);
          setMode("confirmation");
          setMessage(
            "Confira seu e-mail para confirmar o cadastro. Verifique também a pasta de spam.",
          );
        }
      } else if (mode === "reset") {
        const values = z.object({ email: emailSchema }).parse({ email: mail });
        const { error } = await client.auth.resetPasswordForEmail(
          values.email,
          {
            redirectTo: location.origin + "/conta",
          },
        );
        if (error) throw error;
        setMessage(
          "Se o e-mail estiver cadastrado, você receberá as instruções.",
        );
      } else if (mode === "password") {
        z.object({ password: passwordSchema }).parse({ password });
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Senha atualizada.");
        setMode("login");
      } else {
        const values = z
          .object({
            email: emailSchema,
            password: z.string().min(1, "Informe sua senha."),
          })
          .parse({ email: mail, password });
        const { error } = await client.auth.signInWithPassword(values);
        if (error) throw error;
        setMessage("Sessão autenticada. Verificando o progresso salvo…");
      }
    } catch (e) {
      setIsError(true);
      if (e instanceof z.ZodError) {
        const invalid = fieldErrors(e);
        setErrors(invalid);
        const first = Object.keys(invalid)[0] as FieldName | undefined;
        setMessage(first ? invalid[first]! : "Confira os campos destacados.");
        if (first)
          requestAnimationFrame(() => {
            const input = form.elements.namedItem(first);
            if (input instanceof HTMLElement) input.focus();
          });
      } else setMessage(authErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="legal">
      <Brand />
      <span className="eyebrow">SUA CONTA / MOTOR EMPIRE</span>
      <h1>
        {mode === "signup" || mode === "complete"
          ? "Comece sua história."
          : mode === "reset"
            ? "Recuperar acesso."
            : mode === "password"
              ? "Definir nova senha."
              : mode === "confirmation"
                ? "Confirme seu e-mail."
                : "Bem-vindo de volta."}
      </h1>
      {!client ? (
        <section className="panel">
          <h2>Serviço de contas indisponível</h2>
          <p>
            O serviço de contas não pôde ser inicializado. Tente novamente mais
            tarde. O progresso já salvo na sua conta permanece no servidor.
          </p>
          <Link className="button primary" href="/jogar">
            Jogar Motor Empire ↗
          </Link>
        </section>
      ) : (
        <section className="panel">
          {mode === "confirmation" ? (
            <div className="account-confirmation">
              <h2>Seu próximo passo está no e-mail</h2>
              <p>
                Confira a caixa de entrada de{" "}
                <strong>{confirmationEmail}</strong>. Depois de confirmar, entre
                para começar sua história com o progresso salvo na conta. Se já
                tiver cadastro com esse e-mail, entre ou recupere sua senha.
              </p>
              <button
                className="button primary"
                onClick={() => changeMode("login")}
              >
                Voltar para entrar
              </button>
              <button
                className="text-button"
                onClick={() => changeMode("signup")}
              >
                Usar outro e-mail
              </button>
            </div>
          ) : email && mode !== "password" && mode !== "complete" ? (
            <>
              <p>Sessão ativa: {email}</p>
              <p>
                {connected
                  ? "Seu progresso está vinculado à conta. Entre com o mesmo e-mail em outro dispositivo para continuar sua história."
                  : "Verificando o armazenamento do seu progresso. Se houver uma pendência, ela aparecerá abaixo."}
              </p>
              <Link className="button primary" href="/jogar">
                Jogar Motor Empire
              </Link>
              <Link className="button subtle" href="/admin">
                Área administrativa
              </Link>
              <button
                className="text-button"
                onClick={async () => {
                  const { error } = await client.auth.signOut();
                  setMessage(
                    error
                      ? "Não foi possível encerrar a sessão. Tente novamente."
                      : "Sessão encerrada.",
                  );
                }}
              >
                Sair da conta
              </button>
            </>
          ) : (
            <form method="post" onSubmit={submit} noValidate>
              {(mode === "signup" || mode === "complete") && (
                <>
                  <label className="input-label">
                    Nome de usuário
                    <input
                      name="username"
                      required
                      minLength={3}
                      maxLength={64}
                      autoComplete="username"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Ex.: joao_silva"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      onBlur={(e) =>
                        setUsername(normalizeUsername(e.target.value))
                      }
                      {...accessibility("username")}
                    />
                    <span className="field-hint" id="username-hint">
                      De 3 a 24 letras, números ou _. Maiúsculas, acentos e
                      espaços são ajustados automaticamente.
                    </span>
                    {help("username")}
                  </label>
                  <label className="input-label">
                    Nome da empresa
                    <input
                      {...accessibility("company_name")}
                      name="company_name"
                      required
                      minLength={2}
                      maxLength={80}
                    />
                    <span className="field-hint" id="company_name-hint">
                      De 2 a 40 caracteres.
                    </span>
                    {help("company_name")}
                  </label>
                  <label className="input-label">
                    Cidade virtual
                    <input
                      {...accessibility("city")}
                      name="city"
                      required
                      defaultValue="Curitiba"
                      maxLength={120}
                    />
                    <span className="field-hint" id="city-hint">
                      Cidade da sua empresa no jogo.
                    </span>
                    {help("city")}
                  </label>
                </>
              )}
              {mode !== "password" && mode !== "complete" && (
                <label className="input-label">
                  E-mail
                  <input
                    {...accessibility("email")}
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                  <span className="field-hint" id="email-hint">
                    Use um e-mail ao qual você tenha acesso.
                  </span>
                  {help("email")}
                </label>
              )}
              {mode !== "reset" && mode !== "complete" && (
                <label className="input-label">
                  Senha {mode === "signup" ? "(mínimo 12 caracteres)" : ""}
                  <input
                    {...accessibility("password")}
                    name="password"
                    type="password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    required
                    minLength={mode === "login" ? 1 : 12}
                  />
                  <span className="field-hint" id="password-hint">
                    {mode === "login"
                      ? "Sua senha de acesso."
                      : "Pelo menos 12 caracteres."}
                  </span>
                  {help("password")}
                </label>
              )}
              {(mode === "signup" || mode === "complete") && (
                <label>
                  <input
                    name="terms"
                    type="checkbox"
                    required
                    {...accessibility("terms")}
                  />{" "}
                  Li e aceito os <Link href="/termos">termos</Link> e a{" "}
                  <Link href="/privacidade">política de privacidade</Link>.
                  <span className="field-hint" id="terms-hint">
                    Necessário para criar a conta.
                  </span>
                  {help("terms")}
                </label>
              )}
              <button className="button primary full" disabled={busy}>
                {busy
                  ? "Aguarde…"
                  : mode === "complete"
                    ? "Completar cadastro"
                    : mode === "signup"
                      ? "Criar conta"
                      : mode === "reset"
                        ? "Enviar recuperação"
                        : mode === "password"
                          ? "Atualizar senha"
                          : "Entrar"}
              </button>
            </form>
          )}
          {!email && mode !== "confirmation" && (
            <div className="hero-actions">
              <button
                className="text-button"
                onClick={() =>
                  changeMode(mode === "login" ? "signup" : "login")
                }
              >
                {mode === "login" ? "Criar uma conta" : "Voltar ao login"}
              </button>
              <button
                className="text-button"
                onClick={() => changeMode("reset")}
              >
                Esqueci minha senha
              </button>
            </div>
          )}
          <p
            className={`account-feedback ${isError ? "error" : ""}`}
            role={isError ? "alert" : "status"}
          >
            {message}
          </p>
        </section>
      )}
      <Link className="text-button" href="/jogar">
        Voltar ao jogo ↗
      </Link>
    </main>
  );
}
