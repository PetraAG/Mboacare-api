import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { blogApi } from '../api/client'
import { FieldArea, FieldInput, FieldLabel, FormActions } from '../components/FormFields'
import { KpiCards } from '../components/KpiCards'
import { Modal } from '../components/Modal'

const emptyBlog = {
  blog_title: '',
  blog_author: '',
  blog_web_link: '',
  content: '',
  blog_cat: '',
}

export function BlogsPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyBlog)
  const [image, setImage] = useState<File | null>(null)
  const [formError, setFormError] = useState('')

  const { data = [], isLoading, error } = useQuery({
    queryKey: ['blogs'],
    queryFn: async () => (await blogApi.all(true)).data,
  })

  const approve = useMutation({
    mutationFn: ({ id, is_approved }: { id: string; is_approved: boolean }) =>
      blogApi.approve(id, is_approved),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['blogs'] }),
  })

  const remove = useMutation({
    mutationFn: (id: string) => blogApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['blogs'] }),
  })

  const create = useMutation({
    mutationFn: (payload: FormData) => blogApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['blogs'] })
      void qc.invalidateQueries({ queryKey: ['stats'] })
      closeModal()
    },
    onError: (err: unknown) => {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
      setFormError(typeof detail === 'string' ? detail : 'Failed to add blog')
    },
  })

  function closeModal() {
    setOpen(false)
    setForm(emptyBlog)
    setImage(null)
    setFormError('')
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const fd = new FormData()
    fd.append('blog_title', form.blog_title.trim())
    fd.append('blog_author', form.blog_author.trim())
    if (form.blog_web_link.trim()) fd.append('blog_web_link', form.blog_web_link.trim())
    if (form.content.trim()) fd.append('content', form.content.trim())
    if (form.blog_cat.trim()) fd.append('blog_cat', form.blog_cat.trim())
    if (image) fd.append('blog_image', image)
    create.mutate(fd)
  }

  const total = data.length
  const approved = data.filter((b) => b.is_approved).length
  const pending = total - approved

  if (isLoading) return <p>Loading blogs…</p>
  if (error) return <p className="text-red-600">Failed to load blogs</p>

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Blogs</h2>
          <p className="text-slate-600 text-sm">Add and moderate blog posts</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
        >
          Add Blog
        </button>
      </header>

      <KpiCards
        cards={[
          { label: 'Total blogs', value: total },
          { label: 'Approved', value: approved },
          { label: 'Pending', value: pending },
        ]}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Submitter</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((b) => (
              <tr key={b.id} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium">{b.blog_title}</td>
                <td className="px-4 py-3">{b.blog_author}</td>
                <td className="px-4 py-3">{b.user_email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      b.is_approved
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {b.is_approved ? 'Approved' : 'Pending'}
                  </span>
                </td>
                <td className="px-4 py-3 space-x-2 whitespace-nowrap">
                  {!b.is_approved ? (
                    <button
                      type="button"
                      className="text-teal-700 hover:underline"
                      onClick={() => approve.mutate({ id: b.id, is_approved: true })}
                    >
                      Approve
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="text-amber-700 hover:underline"
                      onClick={() => approve.mutate({ id: b.id, is_approved: false })}
                    >
                      Unapprove
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-red-600 hover:underline"
                    onClick={() => {
                      if (confirm('Delete this blog?')) remove.mutate(b.id)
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
                  No blogs yet
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      <Modal open={open} title="Add Blog" onClose={closeModal}>
        <form onSubmit={onSubmit} className="space-y-3">
          {formError ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
          ) : null}
          <FieldLabel label="Title" required>
            <FieldInput
              required
              value={form.blog_title}
              onChange={(e) => setForm({ ...form, blog_title: e.target.value })}
            />
          </FieldLabel>
          <FieldLabel label="Author" required>
            <FieldInput
              required
              value={form.blog_author}
              onChange={(e) => setForm({ ...form, blog_author: e.target.value })}
            />
          </FieldLabel>
          <FieldLabel label="Web link">
            <FieldInput
              type="url"
              placeholder="https://"
              value={form.blog_web_link}
              onChange={(e) => setForm({ ...form, blog_web_link: e.target.value })}
            />
          </FieldLabel>
          <FieldLabel label="Content">
            <FieldArea
              rows={5}
              placeholder="Write blog content here…"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
          </FieldLabel>
          <FieldLabel label="Categories">
            <FieldInput
              placeholder="Comma-separated"
              value={form.blog_cat}
              onChange={(e) => setForm({ ...form, blog_cat: e.target.value })}
            />
          </FieldLabel>
          <FieldLabel label="Blog image">
            <FieldInput
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
            />
          </FieldLabel>
          <FormActions onCancel={closeModal} loading={create.isPending} submitLabel="Add Blog" />
        </form>
      </Modal>
    </div>
  )
}
