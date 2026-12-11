import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { FormEvent, ReactNode, useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { LuArrowLeft, LuMailCheck, LuPackage, LuShieldCheck, LuShoppingCart } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { Logo } from "../components/Header";
import { Button } from "../components/ui/Button";
import { Field, Input, PasswordInput, Select } from "../components/ui/Form";
import { auth } from "../Firebase";
import { usePageTitle } from "../hooks";
import { authErrorMessage } from "../lib/authErrors";
import { cn } from "../lib/utils";
import { getMe, useLoginMutation } from "../redux/api/userAPI";
import { userExists } from "../redux/reducer/userReducer";
import { MessageResponse } from "../types/apiTypes";
import { userReducerInitialState } from "../types/reducerTypes";

type Mode = "signin" | "signup" | "reset" | "complete";

const benefits = [
  { icon: LuShoppingCart, text: "Check out faster with a saved address" },
  { icon: LuPackage, text: "Track every order from processing to delivery" },
  { icon: LuShieldCheck, text: "Sign in with Google or your email, secured by Firebase" },
];

const titles: Record<Mode, [string, string]> = {
  signin: ["Welcome back", "Sign in to your account."],
  signup: ["Create your account", "It takes less than a minute."],
  reset: ["Reset your password", "We'll email you a link to choose a new one."],
  complete: ["One last step", "Tell us a little about yourself to finish your account."],
};

const today = new Date().toISOString().split("T")[0];
const MIN_PASSWORD = 8;

const Divider = () => (
  <div className="my-6 flex items-center gap-3 text-xs text-zinc-400">
    <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" /> or
    <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
  </div>
);

const ProfileFields = ({
  gender,
  dob,
  setGender,
  setDob,
}: {
  gender: string;
  dob: string;
  setGender: (v: string) => void;
  setDob: (v: string) => void;
}) => (
  <div className="grid gap-5 sm:grid-cols-2">
    <Field label="Gender" htmlFor="gender">
      <Select id="gender" value={gender} onChange={(e) => setGender(e.target.value)} required>
        <option value="">Select</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
      </Select>
    </Field>
    <Field label="Date of birth" htmlFor="dob">
      <Input id="dob" type="date" max={today} value={dob} onChange={(e) => setDob(e.target.value)} required />
    </Field>
  </div>
);

const Login = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((s: { userReducer: userReducerInitialState }) => s.userReducer);
  const [createAccount] = useLoginMutation();

  // Someone who arrives already signed in but without an account finishes it here
  const [mode, setMode] = useState<Mode>(auth.currentUser && !user ? "complete" : "signin");
  const [name, setName] = useState(auth.currentUser?.displayName ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const [dob, setDob] = useState("");
  const [busy, setBusy] = useState<"form" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  usePageTitle(mode === "signup" ? "Create account" : "Sign in");

  // Back to where they were going (e.g. checkout), or home
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  if (user) return <Navigate to={from} replace />;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setResetSent(false);
  };

  /** Load the account after Firebase sign-in, or ask for the missing profile details. */
  const finishSignIn = async () => {
    const account = await getMe();
    if (account) {
      dispatch(userExists(account));
      toast.success(`Welcome back, ${account.name.split(" ")[0]}`);
    } else {
      setName((n) => n || auth.currentUser?.displayName || "");
      switchMode("complete");
    }
  };

  /** POST /user/new for the signed-in Firebase user, then load the account. */
  const saveProfile = async (displayName: string) => {
    const res = await createAccount({
      name: displayName,
      gender,
      dob,
      photo: auth.currentUser?.photoURL ?? undefined,
    });
    if ("error" in res) {
      const { data } = res.error as FetchBaseQueryError;
      throw new Error((data as MessageResponse)?.message ?? "Couldn't create your account");
    }
    const account = await getMe();
    if (!account) throw new Error("Couldn't load your account");
    dispatch(userExists(account));
    toast.success(`Welcome, ${account.name.split(" ")[0]}!`);
  };

  const run = async (kind: "form" | "google", task: () => Promise<void>) => {
    setBusy(kind);
    setError(null);
    try {
      await task();
    } catch (err) {
      setError(err instanceof Error && !("code" in err) ? err.message : authErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const onGoogle = () =>
    run("google", async () => {
      await signInWithPopup(auth, new GoogleAuthProvider());
      await finishSignIn();
    });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mode === "signin")
      return run("form", async () => {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        await finishSignIn();
      });

    if (mode === "reset")
      return run("form", async () => {
        await sendPasswordResetEmail(auth, email.trim());
        setResetSent(true);
      });

    if (mode === "complete")
      return run("form", () => saveProfile(name.trim()));

    // signup
    if (password.length < MIN_PASSWORD)
      return setError(`Use at least ${MIN_PASSWORD} characters for your password.`);
    return run("form", async () => {
      const { user: fbUser } = await createUserWithEmailAndPassword(auth, email.trim(), password);
      try {
        await updateProfile(fbUser, { displayName: name.trim() });
        await saveProfile(name.trim());
      } catch (err) {
        // Don't leave a Firebase login without an account: remove it so they can retry
        await fbUser.delete().catch(() => signOut(auth));
        throw err;
      }
      sendEmailVerification(fbUser).catch(() => undefined);
    });
  };

  const cancelComplete = async () => {
    await signOut(auth);
    switchMode("signin");
  };

  const [title, subtitle] = titles[mode];
  const googleButton = (
    <Button variant="outline" size="lg" className="w-full" loading={busy === "google"} disabled={!!busy} onClick={onGoogle}>
      {busy !== "google" && <FcGoogle className="size-5" />} Continue with Google
    </Button>
  );

  let body: ReactNode;
  if (mode === "reset" && resetSent) {
    body = (
      <div className="mt-8 rounded-2xl bg-brand-50 p-5 text-sm dark:bg-brand-950/50">
        <LuMailCheck className="size-6 text-brand-700 dark:text-brand-300" />
        <p className="mt-3 font-medium">Check your inbox</p>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">
          If an account exists for <span className="font-medium">{email}</span>, you'll get a link to
          choose a new password. It can take a minute, and may land in spam.
        </p>
      </div>
    );
  } else {
    body = (
      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate={false}>
        {mode === "complete" && auth.currentUser?.email && (
          <p className="rounded-lg bg-zinc-100 px-3 py-2 text-sm text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            Signed in as <span className="font-medium">{auth.currentUser.email}</span>
          </p>
        )}

        {(mode === "signup" || mode === "complete") && (
          <Field label="Full name" htmlFor="name">
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)}
              autoComplete="name" required maxLength={80} />
          </Field>
        )}

        {mode !== "complete" && (
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              autoComplete="email" required placeholder="you@example.com" />
          </Field>
        )}

        {(mode === "signin" || mode === "signup") && (
          <Field
            label="Password"
            htmlFor="password"
            hint={mode === "signup" ? `At least ${MIN_PASSWORD} characters` : undefined}
            action={
              mode === "signin" && (
                <button type="button" onClick={() => switchMode("reset")}
                  className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-400">
                  Forgot password?
                </button>
              )
            }
          >
            <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              minLength={mode === "signup" ? MIN_PASSWORD : undefined} required />
          </Field>
        )}

        {(mode === "signup" || mode === "complete") && (
          <ProfileFields gender={gender} dob={dob} setGender={setGender} setDob={setDob} />
        )}

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" loading={busy === "form"} disabled={!!busy}>
          {{ signin: "Sign in", signup: "Create account", reset: "Send reset link", complete: "Finish" }[mode]}
        </Button>
      </form>
    );
  }

  return (
    <div className="container-page grid min-h-[calc(100dvh-4rem)] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <h1 className="text-4xl font-bold tracking-tight text-balance">
          Sign in to shop faster and keep track of your orders.
        </h1>
        <ul className="mt-8 space-y-4">
          {benefits.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-zinc-600 dark:text-zinc-400">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                <Icon className="size-5" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <Logo />

        {(mode === "signin" || mode === "signup") && (
          <div role="tablist" aria-label="Sign in or create an account"
            className="mt-6 grid grid-cols-2 rounded-xl bg-zinc-100 p-1 text-sm font-medium dark:bg-zinc-800">
            {(["signin", "signup"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchMode(m)}
                className={cn(
                  "rounded-lg py-2 transition-colors",
                  mode === m
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                )}>
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>
        )}

        {(mode === "reset" || mode === "complete") && (
          <button type="button" onClick={mode === "reset" ? () => switchMode("signin") : cancelComplete}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white">
            <LuArrowLeft className="size-4" />
            {mode === "reset" ? "Back to sign in" : "Use a different account"}
          </button>
        )}

        <h2 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>

        {body}

        {(mode === "signin" || mode === "signup") && (
          <>
            <Divider />
            {googleButton}
          </>
        )}

        {mode === "signup" && (
          <p className="mt-4 text-center text-xs text-zinc-500">
            We'll send a link to confirm your email address.
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
