import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationApi } from '../api/client'
import { FieldInput, FieldLabel, FieldArea, FormActions } from '../components/FormFields'
import { KpiCards } from '../components/KpiCards'
import { Modal } from '../components/Modal'

export function NotificationsPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [formError, setFormError] = useState('')

  const { data = [], isLoading, error } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await notificationApi.all()).data,
  })

  const create = useMutation({
    mutationFn: () => notificationApi.create({ title: title.trim(), content: content.trim() }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] })
      void qc.invalidateQueries({ queryKey: ['stats'] })
      closeModal()
    },
    onError: (err: unknown) => {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setFormError(typeof detail === 'string' ? detail : 'Failed to add notification')
    },
  })

  const remove = useMutation({
    mutationFn: (id: string) => notificationApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['notifications'] })
      void qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })

  function closeModal() {
    setOpen(false)
    setTitle('')
    setContent('')
    setFormError('')
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    create.mutate()
  }

  if (isLoading) return <p>Loading notifications…</p>
  if (error) return <p className="text-red-600">Failed to load notifications</p>

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Notifications</h2>
          <p className="text-slate-600 text-sm">Create and manage announcements</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Add Notification
        </button>
      </header>

      <KpiCards
        cards={[
          { label: 'Total notifications', value: data.length },
          {
            label: 'This week',
            value: data.filter(
              (n) => Date.now() - new Date(n.pub_date).getTime() < 7 * 24 * 60 * 60 * 1000,
            ).length,
          },
          {
            label: 'This month',
            value: data.filter(
              (n) => Date.now() - new Date(n.pub_date).getTime() < 30 * 24 * 60 * 60 * 1000,
            ).length,
          },
        ]}
      />

      <div className="space-y-3">
        {data.map((n) => (
          <article key={n.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-medium">{n.title}</h4>
                <p className="mt-1 text-sm text-slate-600">{n.content}</p>
                <p className="mt-2 text-xs text-slate-400">
                  {new Date(n.pub_date).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                className="text-sm text-red-600 hover:underline"
                onClick={() => {
                  if (confirm('Delete this notification?')) remove.mutate(n.id)
                }}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
        {data.length === 0 ? (
          <p className="text-sm text-slate-500">No notifications yet</p>
        ) : null}
      </div>

      <Modal open={open} title="Add Notification" onClose={closeModal}>
        <form onSubmit={onSubmit} className="space-y-3">
          {formError ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
          ) : null}
          <FieldLabel label="Title" required>
            <FieldInput required value={title} onChange={(e) => setTitle(e.target.value)} />
          </FieldLabel>
          <FieldLabel label="Content" required>
            <FieldArea
              required
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </FieldLabel>
          <FormActions
            onCancel={closeModal}
            loading={create.isPending}
            submitLabel="Publish"
          />
        </form>
      </Modal>
    </div>
  )
}
