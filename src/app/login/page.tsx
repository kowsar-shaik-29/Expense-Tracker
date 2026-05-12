"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { FiShield } from "react-icons/fi";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseConfigured } from "@/lib/firebase";
import { loginSchema } from "@/lib/validators";

type LoginInput = {
  email: string;
  password: string;
  role: "student" | "parent";
  linkedChildUID?: string;
};
type LoginValues = {
  email: string;
  password: string;
  role: "student" | "parent";
  linkedChildUID?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const { login, register: createAccount } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState<LoginInput>({
    email: "student@example.com",
    password: "student123",
    role: "student",
    linkedChildUID: "demo-student",
  });

  function updateValue(name: keyof LoginInput, value: string) {
    setError("");
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const parsed = loginSchema.safeParse(values);
      if (!parsed.success) {
        setError("Enter a valid email, a password with 6+ characters, and a role.");
        return;
      }
      const safeValues = parsed.data;
      if (mode === "register") {
        await createAccount(safeValues.email, safeValues.password, safeValues.role, safeValues.linkedChildUID);
      } else {
        await login(safeValues.email, safeValues.password, safeValues.role);
      }
      router.replace(`/${safeValues.role}/dashboard`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 py-10">
      <Card className="w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <span className="rounded-md bg-blue-50 p-3 text-campus"><FiShield size={22} /></span>
          <div>
            <h1 className="text-xl font-bold text-ink">TrustLedger AI</h1>
            <p className="text-sm text-slate-500">Student Expense Tracker with Parental Trust & AI</p>
          </div>
        </div>
        {!isFirebaseConfigured ? (
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            Demo mode is active because Firebase env vars are not set. Use any email and password with 6+ characters.
          </div>
        ) : null}
        <form onSubmit={onSubmit} className="grid gap-4">
          <Field label="Email">
            <Input
              type="email"
              value={values.email}
              onChange={(event) => updateValue("email", event.target.value)}
            />
          </Field>
          <Field label="Password">
            <Input
              type="password"
              value={values.password}
              onChange={(event) => updateValue("password", event.target.value)}
            />
          </Field>
          <Field label="Role">
            <Select
              value={values.role}
              onChange={(event) => updateValue("role", event.target.value as LoginInput["role"])}
            >
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </Select>
          </Field>
          {mode === "register" && values.role === "parent" ? (
            <Field label="Linked child UID">
              <Input
                placeholder="Student Firebase UID"
                value={values.linkedChildUID ?? ""}
                onChange={(event) => updateValue("linkedChildUID", event.target.value)}
              />
            </Field>
          ) : null}
          {error ? <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
          <Button disabled={loading}>{loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}</Button>
        </form>
        <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="mt-4 text-sm font-semibold text-campus">
          {mode === "login" ? "Create a new account" : "Use an existing account"}
        </button>
      </Card>
    </main>
  );
}
