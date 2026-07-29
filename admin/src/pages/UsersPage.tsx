import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../api/client'
import { useAuth } from '../auth/AuthContext'

export function UsersPage() {
  const { user: me } = useAuth()
  const qc = useQueryClient()
  const { data = [], isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await adminApi.users()).data,
  })

  const update = useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string
      body: { role?: string; is_active?: boolean }
    }) => adminApi.updateUser(id, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  })

  if (isLoading) return <p>Loading users…</p>
  if (error) return <p className="text-red-600">Failed to load users</p>

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-semibold">Users</h2>
        <p className="text-slate-600 text-sm">Manage roles and account status</p>
      </header>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((u) => (
              <tr key={u.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{u.email}</td>
                <td className="px-4 py-3">{u.display_name || '—'}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3">
                  {u.is_active ? (
                    <span className="text-emerald-700">Active</span>
                  ) : (
                    <span className="text-slate-500">Disabled</span>
                  )}
                  {!u.email_verified ? (
                    <span className="ml-2 text-xs text-amber-700">Unverified</span>
                  ) : null}
                </td>
                <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                  {u.role === 'admin' ? (
                    <button
                      type="button"
                      className="text-amber-700 hover:underline"
                      disabled={u.id === me?.id}
                      onClick={() => update.mutate({ id: u.id, body: { role: 'user' } })}
                    >
                      Demote
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-teal-700 hover:underline"
                      onClick={() => update.mutate({ id: u.id, body: { role: 'admin' } })}
                    >
                      Make admin
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-slate-700 hover:underline"
                    disabled={u.id === me?.id}
                    onClick={() =>
                      update.mutate({ id: u.id, body: { is_active: !u.is_active } })
                    }
                  >
                    {u.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    className="text-red-600 hover:underline"
                    disabled={u.id === me?.id}
                    onClick={() => {
                      if (confirm('Delete this user?')) remove.mutate(u.id)
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
