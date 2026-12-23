"use client";
import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { getSupabase } from "@/services/supabase";
import { gameFetch } from "@/services/game-transport";
import { z } from "zod";
const signup = z.object({
  username: z.string().regex(/^[a-z0-9_]{3,24}$/),
  company_name: z.string().trim().min(2).max(40),
  email: z.email(),
  password: z.string().min(12),
  accepted_terms: z.literal(true),
  city: z.string().min(2).max(60),
});
export default function Account() {
  const [mode, setMode] = useState("login");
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
              if (active) setMessage((e as Error).message);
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
    const data = new FormData(e.currentTarget);
    const mail = String(data.get("email") || "");
    const password = String(data.get("password") || "");
    try {
      if (mode === "complete") {
        const values = signup
          .omit({ email: true, password: true })
          .parse({
            username: data.get("username"),
            company_name: data.get("company_name"),
            city: data.get("city"),
            accepted_terms: data.get("terms") === "on",
          });
        const { error } = await client.auth.updateUser({ data: values });
        if (error) throw error;
        const res = await gameFetch("/api/game");
        const game = await res.json();
        if (!res.ok) throw Error(game.error);
        setConnected(game.identity?.kind === "account");
        setMode("login");
        setMessage("Cadastro concluído. Seu progresso será salvo nesta conta.");
      } else if (mode === "signup") {
        const values = signup.parse({
          email: mail,
          password,
          username: data.get("username"),
          company_name: data.get("company_name"),
          city: data.get("city"),
          accepted_terms: data.get("terms") === "on",
        });
        const { error } = await client.auth.signUp({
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
        setMessage(
          "Solicitação enviada. Confira seu e-mail para confirmar a conta.",
        );
      } else if (mode === "reset") {
        const { error } = await client.auth.resetPasswordForEmail(mail, {
          redirectTo: location.origin + "/conta",
        });
        if (error) throw error;
        setMessage(
          "Se o e-mail estiver cadastrado, você receberá as instruções.",
        );
      } else if (mode === "password") {
        z.string().min(12).parse(password);
        const { error } = await client.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Senha atualizada.");
        setMode("login");
      } else {
        const { error } = await client.auth.signInWithPassword({
          email: mail,
          password,
        });
        if (error) throw error;
        setMessage("Sessão autenticada. Verificando o progresso salvo…");
      }
    } catch (e) {
      setMessage(
        e instanceof z.ZodError
          ? "Confira os dados: usuário de 3–24 caracteres (a-z, 0-9, _), empresa válida, senha de 12 caracteres e aceite dos termos."
          : (e as Error).message,
      );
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
              : "Bem-vindo de volta."}
      </h1>
      {!client ? (
        <section className="panel">
          <h2>Cadastro ainda não habilitado</h2>
          <p>
            O cadastro está indisponível no momento. Você pode continuar na
            partida deste navegador, sem criar uma conta.
          </p>
          <Link className="button primary" href="/jogar">
            Jogar Motor Empire ↗
          </Link>
        </section>
      ) : (
        <section className="panel">
          {email && mode !== "password" && mode !== "complete" ? (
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
            <form onSubmit={submit}>
              {(mode === "signup" || mode === "complete") && (
                <>
                  <label className="input-label">
                    Nome de usuário
                    <input
                      name="username"
                      required
                      minLength={3}
                      maxLength={24}
                      pattern="[a-z0-9_]+"
                      autoComplete="username"
                    />
                  </label>
                  <label className="input-label">
                    Nome da empresa
                    <input
                      name="company_name"
                      required
                      minLength={2}
                      maxLength={40}
                    />
                  </label>
                  <label className="input-label">
                    Cidade virtual
                    <input
                      name="city"
                      required
                      defaultValue="Curitiba"
                      maxLength={60}
                    />
                  </label>
                </>
              )}
              {mode !== "password" && mode !== "complete" && (
                <label className="input-label">
                  E-mail
                  <input
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                  />
                </label>
              )}
              {mode !== "reset" && mode !== "complete" && (
                <label className="input-label">
                  Senha {mode === "signup" ? "(mínimo 12 caracteres)" : ""}
                  <input
                    name="password"
                    type="password"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    required
                    minLength={mode === "login" ? 1 : 12}
                  />
                </label>
              )}
              {(mode === "signup" || mode === "complete") && (
                <label>
                  <input name="terms" type="checkbox" required /> Li e aceito os{" "}
                  <Link href="/termos">termos</Link> e a{" "}
                  <Link href="/privacidade">política de privacidade</Link>.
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
          {!email && (
            <div className="hero-actions">
              <button
                className="text-button"
                onClick={() => setMode(mode === "login" ? "signup" : "login")}
              >
                {mode === "login" ? "Criar uma conta" : "Voltar ao login"}
              </button>
              <button className="text-button" onClick={() => setMode("reset")}>
                Esqueci minha senha
              </button>
            </div>
          )}
          <p role="status">{message}</p>
        </section>
      )}
      <Link className="text-button" href="/jogar">
        Voltar ao jogo ↗
      </Link>
    </main>
  );
}
