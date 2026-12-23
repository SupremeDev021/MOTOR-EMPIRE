"use client";
import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { Brand } from "@/components/Brand";
import { getSupabase } from "@/services/supabase";
import { z } from "zod";
const signup = z.object({
  username: z.string().regex(/^[a-z0-9_]{3,24}$/),
  company_name: z.string().min(2).max(60),
  email: z.email(),
  password: z.string().min(12),
  accepted_terms: z.literal(true),
  city: z.string().min(2).max(60),
});
export default function Account() {
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const client = getSupabase();
  useEffect(() => {
    if (!client) return;
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      setEmail(session?.user.email ?? null);
      if (event === "PASSWORD_RECOVERY") setMode("password");
    });
    return () => subscription.unsubscribe();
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
      if (mode === "signup") {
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
        setMessage(
          "Sessão autenticada. A economia persistente ainda não está conectada ao jogo.",
        );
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
        {mode === "signup"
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
          {email && mode !== "password" ? (
            <>
              <p>Sessão ativa: {email}</p>
              <p>
                Sua conta de acesso ainda não recupera o progresso da partida.
                Para continuar, use o mesmo navegador.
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
                  await client.auth.signOut();
                  setMessage("Sessão encerrada.");
                }}
              >
                Sair da conta
              </button>
            </>
          ) : (
            <form onSubmit={submit}>
              {mode === "signup" && (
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
                      maxLength={60}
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
              {mode !== "password" && (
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
              {mode !== "reset" && (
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
              {mode === "signup" && (
                <label>
                  <input name="terms" type="checkbox" required /> Li e aceito os{" "}
                  <Link href="/termos">termos</Link> e a{" "}
                  <Link href="/privacidade">política de privacidade</Link>.
                </label>
              )}
              <button className="button primary full" disabled={busy}>
                {busy
                  ? "Aguarde…"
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
        Continuar sem cadastro ↗
      </Link>
    </main>
  );
}
