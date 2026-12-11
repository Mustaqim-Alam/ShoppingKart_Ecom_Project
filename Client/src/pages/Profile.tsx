import { sendEmailVerification, sendPasswordResetEmail, signOut } from "firebase/auth";
import { FormEvent, ReactNode, useState } from "react";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { LuBadgeCheck, LuChevronRight, LuLogOut, LuMail, LuPackage, LuAlertTriangle } from "react-icons/lu";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { resToast } from "../../Utils/features";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Feedback";
import { Field, Input, Select } from "../components/ui/Form";
import { auth } from "../Firebase";
import { usePageTitle } from "../hooks";
import { authErrorMessage } from "../lib/authErrors";
import { formatDate } from "../lib/utils";
import { useUpdateMeMutation } from "../redux/api/userAPI";
import { userExists } from "../redux/reducer/userReducer";
import { userReducerInitialState } from "../types/reducerTypes";

const today = new Date().toISOString().split("T")[0];

const Card = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-zinc-200 p-6 dark:border-zinc-800">
    <h2 className="font-semibold">{title}</h2>
    {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

const Profile = () => {
  usePageTitle("Your profile");
  const dispatch = useDispatch();
  const user = useSelector((s: { userReducer: userReducerInitialState }) => s.userReducer.user)!;
  const [updateMe, { isLoading }] = useUpdateMeMutation();

  const [name, setName] = useState(user.name);
  const [gender, setGender] = useState(user.gender);
  const [dob, setDob] = useState(user.dob ? user.dob.slice(0, 10) : "");
  const [sending, setSending] = useState<"verify" | "reset" | null>(null);

  const fbUser = auth.currentUser;
  const usesPassword = fbUser?.providerData.some((p) => p.providerId === "password") ?? false;
  const usesGoogle = fbUser?.providerData.some((p) => p.providerId === "google.com") ?? false;
  const changed = name.trim() !== user.name || gender !== user.gender || dob !== user.dob?.slice(0, 10);

  const onSave = async (e: FormEvent) => {
    e.preventDefault();
    const res = await updateMe({ name: name.trim(), gender, dob });
    resToast(res, null, "");
    if ("data" in res && res.data) dispatch(userExists(res.data.user));
  };

  const send = async (kind: "verify" | "reset") => {
    if (!fbUser) return;
    setSending(kind);
    try {
      if (kind === "verify") await sendEmailVerification(fbUser);
      else await sendPasswordResetEmail(auth, user.email);
      toast.success(kind === "verify" ? "Verification email sent" : "Password reset email sent");
    } catch (err) {
      toast.error(authErrorMessage(err) ?? "Couldn't send the email");
    } finally {
      setSending(null);
    }
  };

  const logout = async () => {
    await signOut(auth);
    toast.success("Signed out");
  };

  return (
    <div className="container-page max-w-4xl py-8 lg:py-12">
      {/* Identity */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 text-2xl font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100">
          {user.photo ? (
            <img src={user.photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
          ) : (
            user.name[0]?.toUpperCase()
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-bold tracking-tight">{user.name}</h1>
            {user.role === "admin" && <Badge tone="brand">Admin</Badge>}
          </div>
          <p className="truncate text-sm text-zinc-500">{user.email}</p>
          {user.createdAt && <p className="mt-0.5 text-xs text-zinc-400">Member since {formatDate(user.createdAt)}</p>}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <Card title="Personal details" description="Used for your account and delivery.">
          <form onSubmit={onSave} className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="name" className="sm:col-span-2">
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} autoComplete="name" />
            </Field>
            <Field label="Email" htmlFor="email" hint="Your sign-in email can't be changed here." className="sm:col-span-2">
              <Input id="email" value={user.email} disabled readOnly />
            </Field>
            <Field label="Gender" htmlFor="gender">
              <Select id="gender" value={gender} onChange={(e) => setGender(e.target.value)} required>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </Select>
            </Field>
            <Field label="Date of birth" htmlFor="dob">
              <Input id="dob" type="date" max={today} value={dob} onChange={(e) => setDob(e.target.value)} required />
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit" loading={isLoading} disabled={!changed || !name.trim()}>
                Save changes
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-6">
          {(usesGoogle || usesPassword) && (
          <Card title="Sign-in & security">
            <ul className="space-y-4 text-sm">
              {usesGoogle && (
                <li className="flex items-center gap-3">
                  <FcGoogle className="size-5 shrink-0" />
                  <span className="flex-1">Google account</span>
                  <Badge tone="success">Connected</Badge>
                </li>
              )}
              {usesPassword && (
                <>
                  <li className="flex items-center gap-3">
                    <LuMail className="size-5 shrink-0 text-zinc-400" />
                    <span className="flex-1">Email & password</span>
                    {fbUser?.emailVerified ? (
                      <Badge tone="success"><LuBadgeCheck className="size-3.5" /> Verified</Badge>
                    ) : (
                      <Badge tone="warning"><LuAlertTriangle className="size-3.5" /> Not verified</Badge>
                    )}
                  </li>
                  <li className="flex flex-col gap-2">
                    {!fbUser?.emailVerified && (
                      <Button variant="outline" size="sm" loading={sending === "verify"} onClick={() => send("verify")}>
                        Resend verification email
                      </Button>
                    )}
                    <Button variant="outline" size="sm" loading={sending === "reset"} onClick={() => send("reset")}>
                      Change password
                    </Button>
                  </li>
                </>
              )}
            </ul>
          </Card>
          )}

          <nav className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800" aria-label="Account">
            <Link to="/orders" className="flex items-center gap-3 px-5 py-4 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900">
              <LuPackage className="size-5 text-zinc-400" /> <span className="flex-1">My orders</span>
              <LuChevronRight className="size-4 text-zinc-400" />
            </Link>
            <button onClick={logout}
              className="flex w-full items-center gap-3 border-t border-zinc-200 px-5 py-4 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:border-zinc-800 dark:text-red-400 dark:hover:bg-red-950/40">
              <LuLogOut className="size-5" /> Sign out
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Profile;
