import { useEffect, useState } from 'react'

type Note = {
  id: number
  title: string
  content: string
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function fetchNotes() {
    const token = localStorage.getItem('token')
    const res = await fetch('/api/notes', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const data = await res.json()
      setNotes(data)
    } else {
      setError('Failed to fetch notes')
    }
  }

  useEffect(() => {
    fetchNotes()
  }, [])

  async function addNote() {
    setError('')
    setMessage('')
    const token = localStorage.getItem('token')
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title, content }),
    })
    if (res.ok) {
      setTitle('')
      setContent('')
      setMessage('Note added.')
      fetchNotes()
    } else {
      const data = await res.json()
      setError(data.error || 'Failed to add note')
    }
  }

  return (
    <div>
      <h1>Your Notes</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {message && <p style={{ color: 'green' }}>{message}</p>}
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" />
      <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Content" />
      <button onClick={addNote}>Add Note</button>

      <ul>
        {notes.map(note => (
          <li key={note.id}><strong>{note.title}</strong>: {note.content}</li>
        ))}
      </ul>
    </div>
  )
}
