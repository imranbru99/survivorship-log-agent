import type { VisitCard } from "@/lib/visits";
import { toDateInput } from "@/lib/format";
import { DISCLAIMER } from "@/lib/constants";
import { createVisit, updateVisit } from "@/server/visit-actions";
import { login, register, updateProfile } from "@/server/auth-actions";
import { createUser, updateUser } from "@/server/admin-actions";
import { sendContact } from "@/server/content-actions";

type Person = { id: string; name: string; email: string };
type RoleOption = { id: string; key: string; name: string };

export function LoginForm({ next }: { next: string }) {
  return (
    <form className="card stack" action={login}>
      <input type="hidden" name="next" value={next} />
      <label>Email<input name="email" type="email" autoComplete="username" required defaultValue="staff@afterclinic.test" /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="btn btn-primary" type="submit">Sign in</button>
      <p className="hint">Demo logins: admin@afterclinic.test, staff@afterclinic.test, user@afterclinic.test.</p>
    </form>
  );
}

export function RegisterForm() {
  return (
    <form className="card stack" action={register}>
      <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
      <label>Email<input name="email" type="email" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete="new-password" required minLength={8} /></label>
      <label>Confirm password<input name="confirm" type="password" autoComplete="new-password" required minLength={8} /></label>
      <p className="hint">This creates a personal date page. The desk still enters the follow-up date and the symptom word.</p>
      <button className="btn btn-primary" type="submit">Create the login</button>
    </form>
  );
}

export function ContactForm() {
  return (
    <form className="card stack" action={sendContact}>
      <label>Name<input name="name" required minLength={2} maxLength={80} /></label>
      <label>Email<input name="email" type="email" required /></label>
      <label>Practice<input name="practice" maxLength={120} placeholder="Plum Court" /></label>
      <label>Topic
        <select name="topic" defaultValue="date-book">
          <option value="date-book">Date book</option>
          <option value="pricing">Pricing</option>
          <option value="partnership">Partnership</option>
          <option value="other">Something else about the book</option>
        </select>
      </label>
      <label>Message<textarea name="message" required minLength={12} maxLength={2000} placeholder="Ask about dates, the 14-day band, or visitEnabled. Do not send clinical questions." /></label>
      <button className="btn btn-primary" type="submit">Send</button>
    </form>
  );
}

export function VisitForm({
  mode,
  users,
  visit,
  returnTo,
}: {
  mode: "create" | "edit";
  users: Person[];
  visit?: VisitCard;
  returnTo: string;
}) {
  return (
    <form className="card stack" action={mode === "create" ? createVisit : updateVisit}>
      <input type="hidden" name="returnTo" value={returnTo} />
      {visit ? <input type="hidden" name="id" value={visit.id} /> : null}
      <label>Card label
        <input name="label" required minLength={2} maxLength={120} defaultValue={visit?.label || ""} placeholder="Ten-day follow-up" />
      </label>
      <p className="hint">A short name for the date the clinic already wrote. This is not a diagnosis.</p>
      <label>Follow-up date
        <input type="date" name="visitOn" required defaultValue={visit ? toDateInput(visit.visitOn) : ""} />
      </label>
      <label>Symptom word
        <input name="symptomWord" required minLength={2} maxLength={40} defaultValue={visit?.symptomWord || ""} placeholder="fever" />
      </label>
      <p className="hint">One word or a short phrase the person asked to store. The book does not interpret it.</p>
      <label>Status
        <select name="status" defaultValue={visit?.status || "scheduled"}>
          <option value="scheduled">scheduled</option>
          <option value="kept">kept</option>
        </select>
      </label>
      <label>Person
        <select name="holderId" defaultValue={visit?.holderId || ""}>
          <option value="">Unassigned</option>
          {users.map((person) => (
            <option key={person.id} value={person.id}>{person.name} · {person.email}</option>
          ))}
        </select>
      </label>
      <label>Note
        <textarea name="note" maxLength={2000} defaultValue={visit?.note || ""} placeholder="Copy words from the card. If the note contains fever or bleeding, and the date is within 14 days, VISIT_NEAR files one extra sentence." />
      </label>
      <p className="confirm">{DISCLAIMER}</p>
      <button className="btn btn-primary" type="submit">{mode === "create" ? "Save on the date book" : "Save changes"}</button>
    </form>
  );
}

export function ProfileForm({ user }: { user: { name: string; phone: string; theme: string; email: string } }) {
  return (
    <form className="card stack" action={updateProfile}>
      <p className="hint">{user.email}</p>
      <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={user.name} /></label>
      <label>Phone<input name="phone" maxLength={40} defaultValue={user.phone} /></label>
      <label>Theme
        <select name="theme" defaultValue={user.theme}>
          <option value="system">Match this device</option>
          <option value="light">Light cream</option>
          <option value="dark">Dark plum</option>
        </select>
      </label>
      <label>New password
        <input name="password" type="password" autoComplete="new-password" minLength={8} placeholder="Leave blank to keep the current password" />
      </label>
      <button className="btn btn-primary" type="submit">Save profile</button>
    </form>
  );
}

export function UserForm({
  mode,
  roles,
  user,
  actorIsAdmin,
}: {
  mode: "create" | "edit";
  roles: RoleOption[];
  actorIsAdmin: boolean;
  user?: { id: string; name: string; email: string; title: string; phone: string; roleId: string; active: boolean };
}) {
  const choices = actorIsAdmin ? roles : roles.filter((role) => role.key !== "ADMIN");
  return (
    <form className="card stack" action={mode === "create" ? createUser : updateUser}>
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>Name<input name="name" required minLength={2} maxLength={80} defaultValue={user?.name || ""} /></label>
      <label>Email<input name="email" type="email" required defaultValue={user?.email || ""} /></label>
      <label>Title<input name="title" maxLength={80} defaultValue={user?.title || ""} /></label>
      <label>Phone<input name="phone" maxLength={40} defaultValue={user?.phone || ""} /></label>
      <label>Role
        <select name="roleId" defaultValue={user?.roleId || choices[0]?.id || ""}>
          {choices.map((role) => (
            <option key={role.id} value={role.id}>{role.name}</option>
          ))}
        </select>
      </label>
      {!actorIsAdmin ? <p className="hint">Staff cannot assign the administrator role, cannot edit roles, and cannot delete users.</p> : null}
      <label>{mode === "create" ? "Password" : "New password"}
        <input name="password" type="password" autoComplete="new-password" required={mode === "create"} minLength={mode === "create" ? 8 : undefined} />
      </label>
      {mode === "edit" ? (
        <label className="check"><input type="checkbox" name="active" defaultChecked={user?.active} /> Active login</label>
      ) : null}
      <button className="btn btn-primary" type="submit">{mode === "create" ? "Create login" : "Save login"}</button>
    </form>
  );
}
