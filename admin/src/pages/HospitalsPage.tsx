import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { hospitalApi } from '../api/client'
import { FieldInput, FieldLabel, FormActions } from '../components/FormFields'
import { KpiCards } from '../components/KpiCards'
import { Modal } from '../components/Modal'

const emptyHospital = {
  name: '',
  email: '',
  website: '',
  phone_number: '',
  place_address: '',
  latitude: '',
  longitude: '',
  service_type: '',
  facilities_type: '',
  hospital_type: '',
  hospital_owner: '',
  hospital_size: '',
}

export function HospitalsPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyHospital)
  const [image, setImage] = useState<File | null>(null)
  const [formError, setFormError] = useState('')

  const { data = [], isLoading, error } = useQuery({
    queryKey: ['hospitals'],
    queryFn: async () => (await hospitalApi.all(true)).data,
  })

  const approve = useMutation({
    mutationFn: ({ id, is_approved }: { id: string; is_approved: boolean }) =>
      hospitalApi.approve(id, is_approved),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hospitals'] }),
  })

  const remove = useMutation({
    mutationFn: (id: string) => hospitalApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hospitals'] }),
  })

  const create = useMutation({
    mutationFn: (payload: FormData) => hospitalApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['hospitals'] })
      void qc.invalidateQueries({ queryKey: ['stats'] })
      closeModal()
    },
    onError: (err: unknown) => {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setFormError(typeof detail === 'string' ? detail : 'Failed to add hospital')
    },
  })

  function closeModal() {
    setOpen(false)
    setForm(emptyHospital)
    setImage(null)
    setFormError('')
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const fd = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      if (value.trim()) fd.append(key, value.trim())
    })
    if (image) fd.append('hospital_image', image)
    create.mutate(fd)
  }

  const total = data.length
  const approved = data.filter((h) => h.is_approved).length
  const pending = total - approved

  if (isLoading) return <p>Loading hospitals…</p>
  if (error) return <p className="text-red-600">Failed to load hospitals</p>

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Hospitals</h2>
          <p className="text-slate-600 text-sm">Add and manage hospital listings</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Add Hospital
        </button>
      </header>

      <KpiCards
        cards={[
          { label: 'Total hospitals', value: total },
          { label: 'Approved', value: approved },
          { label: 'Pending', value: pending },
        ]}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Owner email</th>
              <th className="px-4 py-3">Website</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((h) => (
              <tr key={h.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{h.name}</td>
                <td className="px-4 py-3">{h.user_email}</td>
                <td className="px-4 py-3">{h.website || '—'}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      h.is_approved
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {h.is_approved ? 'Approved' : 'Pending'}
                  </span>
                </td>
                <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                  {!h.is_approved ? (
                    <button
                      type="button"
                      className="text-teal-700 hover:underline"
                      onClick={() => approve.mutate({ id: h.id, is_approved: true })}
                    >
                      Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-amber-700 hover:underline"
                      onClick={() => approve.mutate({ id: h.id, is_approved: false })}
                    >
                      Unapprove
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-red-600 hover:underline"
                    onClick={() => {
                      if (confirm('Delete this hospital?')) remove.mutate(h.id)
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {data.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No hospitals yet
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Add Hospital" onClose={closeModal} wide>
        <form onSubmit={onSubmit} className="space-y-3">
          {formError ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <FieldLabel label="Name" required>
              <FieldInput
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Email" required>
              <FieldInput
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Website" required>
              <FieldInput
                required
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Phone number">
              <FieldInput
                value={form.phone_number}
                onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Address">
              <FieldInput
                value={form.place_address}
                onChange={(e) => setForm({ ...form, place_address: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Hospital type">
              <FieldInput
                value={form.hospital_type}
                onChange={(e) => setForm({ ...form, hospital_type: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Hospital owner">
              <FieldInput
                value={form.hospital_owner}
                onChange={(e) => setForm({ ...form, hospital_owner: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Hospital size">
              <FieldInput
                value={form.hospital_size}
                onChange={(e) => setForm({ ...form, hospital_size: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Latitude">
              <FieldInput
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Longitude">
              <FieldInput
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Service types">
              <FieldInput
                placeholder="Comma-separated"
                value={form.service_type}
                onChange={(e) => setForm({ ...form, service_type: e.target.value })}
              />
            </FieldLabel>
            <FieldLabel label="Facilities">
              <FieldInput
                placeholder="Comma-separated"
                value={form.facilities_type}
                onChange={(e) => setForm({ ...form, facilities_type: e.target.value })}
              />
            </FieldLabel>
          </div>
          <FieldLabel label="Hospital image">
            <FieldInput
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
            />
          </FieldLabel>
          <FormActions onCancel={closeModal} loading={create.isPending} submitLabel="Add Hospital" />
        </form>
      </Modal>
    </div>
  )
}
