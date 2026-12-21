import { useAdminList, useAdminMutation, PanelHeader } from "./AdminShared";

export default function UsersPanel() {
  const { data: users = [] } = useAdminList("/users");
  const m = useAdminMutation();

  return (
    <div data-testid="admin-users-panel">
      <PanelHeader title="Manajemen Pengguna" subtitle="Atur peran pengguna yang pernah masuk. Admin memiliki akses penuh ke CMS." />
      <div className="flex flex-col gap-2.5" data-testid="admin-users-list">
        {users.map((u) => (
          <div key={u.user_id} className="flex items-center justify-between gap-4 px-4 py-3.5 rounded-lg border border-white/10 bg-panel/70 flex-wrap" data-testid={`admin-user-${u.user_id}`}>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-zinc-100 truncate">{u.name || "Tanpa nama"}</div>
              <div className="text-xs text-zinc-500 mt-0.5 truncate">{u.email || u.user_id}</div>
            </div>
            <select
              value={u.role || "member"}
              data-testid={`admin-user-role-${u.user_id}`}
              onChange={(e) => m.mutate({ method: "patch", url: `/users/${u.user_id}/role`, data: { role: e.target.value }, successMsg: "Peran diperbarui" })}
              className="rounded-lg border border-white/15 bg-void px-3 py-1.5 text-xs font-tech uppercase tracking-wider text-zinc-200"
            >
              <option value="admin">admin</option>
              <option value="member">member</option>
            </select>
          </div>
        ))}
        {users.length === 0 && (
          <div className="px-4 py-8 text-center text-sm text-zinc-500 border border-dashed border-white/10 rounded-lg">
            Belum ada pengguna terdaftar. Pengguna muncul di sini setelah login pertama.
          </div>
        )}
      </div>
    </div>
  );
}
