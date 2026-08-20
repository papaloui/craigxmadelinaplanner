import React, { useEffect, useMemo, useState } from 'react'

type Mode = 'Ideas'|'Research'|'Plans'|'Unavailability'

const IDEA_TIMING_OPTIONS = ['Evening', 'Full Day', 'Weekend', 'Vacation', 'Asynchronous', 'Weekly Classes']
const IDEA_SETTING_OPTIONS = ['Indoor', 'Outdoor', 'At Home']
const IDEA_ENERGY_OPTIONS = ['Sweaty', 'Medium Energy', 'Relaxing']
const IDEA_SEASON_OPTIONS = ['Summer', 'Fall', 'Winter', 'Spring']
const RESEARCH_OWNER_OPTIONS = [
  { value: 'CRAIG', label: 'Craig' },
  { value: 'MADALINA', label: 'Madalina' },
  { value: 'BOTH', label: 'Both' },
]
const RESEARCH_STATUS_OPTIONS = ['ACTIVE', 'PENDING', 'COMPLETE']
const RESEARCH_CADENCE_OPTIONS = [
  { value: 'ONE_TIME', label: 'One Time' },
  { value: 'ONGOING', label: 'Ongoing' },
]
const BUSY_RECURRENCE_OPTIONS = [
  { value: '', label: 'Does not repeat' },
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
]

type ManageWorkspaceProps = {
  onPlansUpdated?: (plans: any[]) => void
  onBusyUpdated?: (busyItems: any[]) => void
  onResearchUpdated?: (researchItems: any[]) => void
}

type ResearchFormProps = {
  form: any
  setForm: (next: any) => void
  onSave: () => void
  onCancel: () => void
  ideas: any[]
  plans: any[]
}

function ResearchForm({ form, setForm, onSave, onCancel, ideas, plans }: ResearchFormProps) {
  return (
    <div className="space-y-3 border rounded p-3 bg-slate-50">
      <div className="font-medium">Research details</div>
      <input className="w-full border p-2" placeholder="Research title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <select value={form.owner} onChange={e=>setForm({...form,owner:e.target.value})} className="w-full border p-2">
          {RESEARCH_OWNER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})} className="w-full border p-2">
          {RESEARCH_STATUS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
        <select value={form.cadence} onChange={e=>setForm({...form,cadence:e.target.value})} className="w-full border p-2">
          {RESEARCH_CADENCE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
        <input type="number" min="1" className="w-full border p-2" placeholder="Priority" value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} />
        <input type="date" className="w-full border p-2" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} />
        <input type="date" className="w-full border p-2" value={form.completedAt} onChange={e=>setForm({...form,completedAt:e.target.value})} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <select value={form.ideaId} onChange={e=>setForm({...form,ideaId:e.target.value})} className="w-full border p-2">
          <option value="">Link to idea (optional)</option>
          {ideas.map((idea) => <option key={idea.id} value={idea.id}>{idea.name}</option>)}
        </select>
        <select value={form.planId} onChange={e=>setForm({...form,planId:e.target.value})} className="w-full border p-2">
          <option value="">Link to plan (optional)</option>
          {plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.title}</option>)}
        </select>
      </div>
      <textarea className="w-full border p-2" rows={2} placeholder="Question / Goal" value={form.question} onChange={e=>setForm({...form,question:e.target.value})} />
      <textarea className="w-full border p-2" rows={2} placeholder="Next Step" value={form.nextStep} onChange={e=>setForm({...form,nextStep:e.target.value})} />
      <textarea className="w-full border p-2" rows={3} placeholder="Findings / Decision" value={form.findings} onChange={e=>setForm({...form,findings:e.target.value})} />
      <textarea className="w-full border p-2" rows={3} placeholder="Notes / Links" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} />
      <input className="w-full border p-2" placeholder="Links (comma separated)" value={form.links} onChange={e=>setForm({...form,links:e.target.value})} />
      <div className="flex gap-2">
        <button onClick={onSave} className="px-3 py-1 bg-slate-800 text-white rounded">Save</button>
        <button onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button>
      </div>
    </div>
  )
}

export default function ManageWorkspace({ onPlansUpdated, onBusyUpdated, onResearchUpdated }: ManageWorkspaceProps) {
  const [mode, setMode] = useState<Mode>('Ideas')

  // Shared state for each mode
  const [ideas, setIdeas] = useState<any[]>([])
  const [plans, setPlans] = useState<any[]>([])
  const [busyItems, setBusyItems] = useState<any[]>([])
  const [research, setResearch] = useState<any[]>([])

  // UI state
  const [csv, setCsv] = useState('')
  const [editing, setEditing] = useState<any | null>(null)
  const [creating, setCreating] = useState(false)
  const [ideasSearch, setIdeasSearch] = useState('')
  const [ideasCategory, setIdeasCategory] = useState('All')
  const [ideasStatus, setIdeasStatus] = useState('All')
  const [ideasSort, setIdeasSort] = useState<'name'|'category'|'newest'>('name')
  const [selectedIdeaId, setSelectedIdeaId] = useState<string>('')
  const [selectedTimingFilters, setSelectedTimingFilters] = useState<string>('')
  const [selectedSettingFilters, setSelectedSettingFilters] = useState<string>('')
  const [selectedEnergyFilter, setSelectedEnergyFilter] = useState<string>('')
  const [selectedSeasonFilters, setSelectedSeasonFilters] = useState<string>('')
  const [newIdeaForm, setNewIdeaForm] = useState({ name: '', category: '', topPick: false, status: 'ACTIVE', energy: '', notes: '', timingTags: '', settingTags: '', seasonTags: '' })
  const [newOptionForm, setNewOptionForm] = useState({ ideaId: '', name: '', cost: '', location: '', details: '', link: '', notes: '' })
  const [ideaEditForm, setIdeaEditForm] = useState<any | null>(null)
  const [researchSearch, setResearchSearch] = useState('')
  const [researchOwnerFilter, setResearchOwnerFilter] = useState('')
  const [researchStatusFilter, setResearchStatusFilter] = useState('')
  const [selectedResearchId, setSelectedResearchId] = useState('')
  const [researchForm, setResearchForm] = useState<any | null>(null)

  useEffect(() => { fetchAllForMode(mode) }, [mode])

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/ideas')
        const data = await res.json()
        setIdeas(data)
      } catch (e) {
        console.error(e)
      }
    })()
  }, [])

  async function fetchAllForMode(m: Mode) {
    try {
      if (m === 'Ideas') {
        const res = await fetch('/api/ideas')
        setIdeas(await res.json())
      }
      if (m === 'Plans') {
        const res = await fetch('/api/plans')
        const data = await res.json()
        setPlans(data)
        onPlansUpdated?.(data)
      }
      if (m === 'Unavailability') {
        const res = await fetch('/api/busy')
        const data = await res.json()
        setBusyItems(data)
        onBusyUpdated?.(data)
      }
      if (m === 'Research') {
        const [researchRes, ideasRes, plansRes] = await Promise.all([
          fetch('/api/research'),
          fetch('/api/ideas'),
          fetch('/api/plans'),
        ])
        const researchData = await researchRes.json()
        const ideasData = await ideasRes.json()
        const plansData = await plansRes.json()
        setResearch(researchData)
        onResearchUpdated?.(researchData)
        setIdeas(ideasData)
        setPlans(plansData)
        onPlansUpdated?.(plansData)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const ideaCategories = useMemo(() => {
    const categories = new Set<string>()
    ideas.forEach((idea) => idea.category && categories.add(idea.category))
    return ['All', 'Top picks', ...Array.from(categories).sort()]
  }, [ideas])

  const filteredIdeas = useMemo(() => {
    const query = ideasSearch.trim().toLowerCase()
    const sorted = [...ideas].filter((idea) => {
      const ideaTimings = idea.timings?.map((t: any) => t.tag) || []
      const ideaSettings = idea.settings?.map((s: any) => s.tag) || []
      const ideaSeasons = idea.seasons?.map((s: any) => s.tag) || []

      const matchesSearch = !query || [idea.name, idea.category, idea.notes, (idea.options || []).map((o: any) => o.name).join(' ')].join(' ').toLowerCase().includes(query)
      const matchesCategory = ideasCategory === 'All' || (ideasCategory === 'Top picks' ? !!idea.topPick : idea.category === ideasCategory)
      const matchesStatus = ideasStatus === 'All' || (idea.status || 'ACTIVE') === ideasStatus
      const matchesTiming = !selectedTimingFilters || !selectedTimingFilters.length || ideaTimings.includes(selectedTimingFilters)
      const matchesSetting = !selectedSettingFilters || !selectedSettingFilters.length || ideaSettings.includes(selectedSettingFilters)
      const matchesSeason = !selectedSeasonFilters || !selectedSeasonFilters.length || ideaSeasons.includes(selectedSeasonFilters)
      const matchesEnergy = !selectedEnergyFilter || idea.energy === selectedEnergyFilter

      return matchesSearch && matchesCategory && matchesStatus && matchesTiming && matchesSetting && matchesSeason && matchesEnergy
    })

    sorted.sort((a, b) => {
      if (!!a.topPick !== !!b.topPick) return a.topPick ? -1 : 1
      if (ideasSort === 'name') return (a.name || '').localeCompare(b.name || '')
      if (ideasSort === 'category') return (a.category || '').localeCompare(b.category || '')
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    })

    return sorted
  }, [ideas, ideasCategory, ideasSearch, ideasSort, ideasStatus, selectedTimingFilters, selectedSettingFilters, selectedEnergyFilter, selectedSeasonFilters])

  useEffect(() => {
    if (!selectedIdeaId && filteredIdeas[0]) {
      setSelectedIdeaId(filteredIdeas[0].id)
      return
    }
    if (selectedIdeaId && !filteredIdeas.some((idea) => idea.id === selectedIdeaId)) {
      setSelectedIdeaId(filteredIdeas[0]?.id || '')
    }
  }, [filteredIdeas, selectedIdeaId])

  const selectedIdea = useMemo(() => {
    return ideas.find((idea) => idea.id === selectedIdeaId) || null
  }, [ideas, selectedIdeaId])

  const filteredResearch = useMemo(() => {
    const query = researchSearch.trim().toLowerCase()
    const statusOrder: Record<string, number> = { ACTIVE: 0, PENDING: 1, COMPLETE: 2 }

    return [...research]
      .filter((item) => {
        const matchesSearch = !query || [
          item.title,
          item.question,
          item.nextStep,
          item.findings,
          item.notes,
          item.idea?.name,
          item.plan?.title,
        ].join(' ').toLowerCase().includes(query)

        const matchesOwner = !researchOwnerFilter || item.owner === researchOwnerFilter
        const matchesStatus = !researchStatusFilter || item.status === researchStatusFilter

        return matchesSearch && matchesOwner && matchesStatus
      })
      .sort((left, right) => {
        const statusDiff = (statusOrder[left.status] ?? 99) - (statusOrder[right.status] ?? 99)
        if (statusDiff !== 0) return statusDiff

        const leftDue = left.dueDate ? new Date(left.dueDate).getTime() : Number.MAX_SAFE_INTEGER
        const rightDue = right.dueDate ? new Date(right.dueDate).getTime() : Number.MAX_SAFE_INTEGER
        if (leftDue !== rightDue) return leftDue - rightDue

        return (left.title || '').localeCompare(right.title || '')
      })
  }, [research, researchOwnerFilter, researchSearch, researchStatusFilter])

  useEffect(() => {
    if (!selectedResearchId && filteredResearch[0] && !creating) {
      setSelectedResearchId(filteredResearch[0].id)
      return
    }
    if (selectedResearchId && !filteredResearch.some((item) => item.id === selectedResearchId)) {
      setSelectedResearchId(filteredResearch[0]?.id || '')
    }
  }, [creating, filteredResearch, selectedResearchId])

  const selectedResearch = useMemo(() => {
    return research.find((item) => item.id === selectedResearchId) || null
  }, [research, selectedResearchId])

  function createEmptyResearchForm() {
    return {
      title: '',
      owner: 'CRAIG',
      ideaId: '',
      planId: '',
      question: '',
      status: 'ACTIVE',
      nextStep: '',
      cadence: 'ONE_TIME',
      priority: '',
      dueDate: '',
      findings: '',
      notes: '',
      links: '',
      completedAt: '',
    }
  }

  function mapResearchToForm(item: any) {
    return {
      title: item.title || '',
      owner: item.owner || 'CRAIG',
      ideaId: item.ideaId || '',
      planId: item.planId || '',
      question: item.question || '',
      status: item.status || 'ACTIVE',
      nextStep: item.nextStep || '',
      cadence: item.cadence || 'ONE_TIME',
      priority: item.priority ?? '',
      dueDate: item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 10) : '',
      findings: item.findings || '',
      notes: item.notes || '',
      links: item.links || '',
      completedAt: item.completedAt ? new Date(item.completedAt).toISOString().slice(0, 10) : '',
    }
  }

  async function importCsv() {
    await fetch('/api/ideas/import', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ csv }) })
    await fetchAllForMode('Ideas')
    setCsv('')
  }

  async function createItem(kind: Mode, data: any) {
    const url = kind === 'Ideas' ? '/api/ideas' : kind === 'Plans' ? '/api/plans' : kind === 'Unavailability' ? '/api/busy' : '/api/research'
    const res = await fetch(url, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) })
    if (res.ok) {
      await fetchAllForMode(kind)
      return true
    }
    return false
  }

  async function updateItem(kind: Mode, id: string, data: any) {
    const url = kind === 'Ideas' ? `/api/ideas/${id}` : kind === 'Plans' ? `/api/plans/${id}` : kind === 'Unavailability' ? `/api/busy/${id}` : `/api/research/${id}`
    const res = await fetch(url, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) })
    if (res.ok) {
      await fetchAllForMode(kind)
      return true
    }
    return false
  }

  async function deleteItem(kind: Mode, id: string) {
    const url = kind === 'Ideas' ? `/api/ideas/${id}` : kind === 'Plans' ? `/api/plans/${id}` : kind === 'Unavailability' ? `/api/busy/${id}` : `/api/research/${id}`
    const res = await fetch(url, { method: 'DELETE' })
    if (res.ok) {
      await fetchAllForMode(kind)
      return true
    }
    return false
  }

  async function handleCreateIdea() {
    if (!newIdeaForm.name.trim()) return

    const timingTags = (newIdeaForm.timingTags || '').split(',').map((x) => x.trim()).filter(Boolean)
    const settingTags = (newIdeaForm.settingTags || '').split(',').map((x) => x.trim()).filter(Boolean)
    const seasonTags = (newIdeaForm.seasonTags || '').split(',').map((x) => x.trim()).filter(Boolean)

    const payload = {
      name: newIdeaForm.name,
      category: newIdeaForm.category || 'General',
      topPick: !!newIdeaForm.topPick,
      status: newIdeaForm.status || 'ACTIVE',
      energy: newIdeaForm.energy || null,
      notes: newIdeaForm.notes || '',
      links: null,
      timings: timingTags.length ? { create: timingTags.map((tag) => ({ tag })) } : undefined,
      settings: settingTags.length ? { create: settingTags.map((tag) => ({ tag })) } : undefined,
      seasons: seasonTags.length ? { create: seasonTags.map((tag) => ({ tag })) } : undefined,
    }

    const res = await fetch('/api/ideas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      const created = await res.json()
      setIdeas((current) => [created, ...current])
      setSelectedIdeaId(created.id)
      setNewIdeaForm({ name: '', category: '', topPick: false, status: 'ACTIVE', energy: '', notes: '', timingTags: '', settingTags: '', seasonTags: '' })
      setCreating(false)
    }
  }

  async function handleCreateOption() {
    const ideaId = newOptionForm.ideaId || selectedIdeaId
    if (!ideaId) return

    const payload = {
      ideaId,
      name: newOptionForm.name,
      cost: newOptionForm.cost ? Number(newOptionForm.cost) : null,
      location: newOptionForm.location || null,
      details: newOptionForm.details || null,
      link: newOptionForm.link || null,
      notes: newOptionForm.notes || null,
      status: 'ACTIVE',
    }

    if (!payload.name.trim()) return

    const res = await fetch('/api/ideaOptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      const updated = await fetch('/api/ideas')
      const data = await updated.json()
      setIdeas(data)
      setNewOptionForm({ ideaId: '', name: '', cost: '', location: '', details: '', link: '', notes: '' })
      setSelectedIdeaId(ideaId)
    }
  }

  async function handleSaveEditedIdea() {
    if (!ideaEditForm || !selectedIdea) return

    const timingTags = (ideaEditForm.timingTags || '').split(',').map((x: string) => x.trim()).filter(Boolean)
    const settingTags = (ideaEditForm.settingTags || '').split(',').map((x: string) => x.trim()).filter(Boolean)
    const seasonTags = (ideaEditForm.seasonTags || '').split(',').map((x: string) => x.trim()).filter(Boolean)

    const payload = {
      name: ideaEditForm.name,
      category: ideaEditForm.category || null,
      topPick: !!ideaEditForm.topPick,
      status: ideaEditForm.status || 'ACTIVE',
      energy: ideaEditForm.energy || null,
      notes: ideaEditForm.notes || null,
      timings: timingTags.map((tag: string) => ({ tag })),
      settings: settingTags.map((tag: string) => ({ tag })),
      seasons: seasonTags.map((tag: string) => ({ tag })),
    }

    const res = await fetch(`/api/ideas/${selectedIdea.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      const updated = await res.json()
      setIdeas((current) => current.map((idea) => idea.id === updated.id ? updated : idea))
      setSelectedIdeaId(updated.id)
      setIdeaEditForm(null)
    }
  }

  async function handleDeleteIdea() {
    if (!selectedIdea) return

    const confirmed = window.confirm(`Delete idea “${selectedIdea.name}”? This will remove the idea and its options.`)
    if (!confirmed) return

    const res = await fetch(`/api/ideas/${selectedIdea.id}`, { method: 'DELETE' })
    if (res.ok) {
      setIdeas((current) => current.filter((idea) => idea.id !== selectedIdea.id))
      setSelectedIdeaId('')
      setIdeaEditForm(null)
    }
  }

  function openIdeaEditor() {
    if (!selectedIdea) return
    setIdeaEditForm({
      name: selectedIdea.name || '',
      category: selectedIdea.category || '',
      topPick: !!selectedIdea.topPick,
      status: selectedIdea.status || 'ACTIVE',
      energy: selectedIdea.energy || '',
      notes: selectedIdea.notes || '',
      timingTags: (selectedIdea.timings || []).map((tag: any) => tag.tag).join(', '),
      settingTags: (selectedIdea.settings || []).map((tag: any) => tag.tag).join(', '),
      seasonTags: (selectedIdea.seasons || []).map((tag: any) => tag.tag).join(', '),
    })
  }

  function startCreatingResearch() {
    setCreating(true)
    setEditing(null)
    setSelectedResearchId('')
    setResearchForm(createEmptyResearchForm())
  }

  function startEditingResearch(item: any) {
    setCreating(false)
    setEditing(null)
    setSelectedResearchId(item.id)
    setResearchForm(mapResearchToForm(item))
  }

  function cancelResearchEditor() {
    setCreating(false)
    setResearchForm(null)
    if (!selectedResearchId && filteredResearch[0]) {
      setSelectedResearchId(filteredResearch[0].id)
    }
  }

  async function handleSaveResearch() {
    if (!researchForm?.title?.trim()) return

    const payload = {
      title: researchForm.title.trim(),
      owner: researchForm.owner || 'CRAIG',
      ideaId: researchForm.ideaId || null,
      planId: researchForm.planId || null,
      question: researchForm.question || null,
      status: researchForm.status || 'ACTIVE',
      nextStep: researchForm.nextStep || null,
      cadence: researchForm.cadence || null,
      priority: researchForm.priority === '' ? null : Number(researchForm.priority),
      dueDate: researchForm.dueDate || null,
      findings: researchForm.findings || null,
      notes: researchForm.notes || null,
      links: researchForm.links || null,
      completedAt: researchForm.completedAt || null,
    }

    const isCreating = creating || !selectedResearch
    const url = isCreating ? '/api/research' : `/api/research/${selectedResearch.id}`
    const method = isCreating ? 'POST' : 'PUT'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      const saved = await res.json()
      setResearch((current) => {
        if (isCreating) return [saved, ...current]
        return current.map((item) => item.id === saved.id ? saved : item)
      })
      setCreating(false)
      setSelectedResearchId(saved.id)
      setResearchForm(mapResearchToForm(saved))
    }
  }

  async function handleDeleteResearch() {
    if (!selectedResearch) return

    const res = await fetch(`/api/research/${selectedResearch.id}`, { method: 'DELETE' })
    if (res.ok) {
      setResearch((current) => current.filter((item) => item.id !== selectedResearch.id))
      setResearchForm(null)
      setSelectedResearchId('')
      setCreating(false)
    }
  }

  async function markResearchComplete() {
    if (!selectedResearch) return

    const res = await fetch(`/api/research/${selectedResearch.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...selectedResearch,
        status: 'COMPLETE',
        completedAt: new Date().toISOString(),
      }),
    })

    if (res.ok) {
      const updated = await res.json()
      setResearch((current) => current.map((item) => item.id === updated.id ? updated : item))
      setSelectedResearchId(updated.id)
      setResearchForm(mapResearchToForm(updated))
    }
  }

  function toggleFilter(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  }

  function toggleSingleSelect(current: string, value: string, setter: (next: string) => void) {
    setter(current === value ? '' : value)
  }

  function FilterChip({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) {
    const palette =
      label === 'Any'
        ? 'bg-slate-100 text-slate-700 border-slate-200'
        : label.includes('Full Day') || label.includes('Evening') || label.includes('Weekend') || label.includes('Vacation') || label.includes('Asynchronous') || label.includes('Weekly Classes')
          ? (active ? 'bg-blue-600 text-white border-blue-600' : 'bg-blue-100 text-blue-700 border-blue-200')
          : label.includes('Indoor') || label.includes('Outdoor') || label.includes('At Home')
            ? (active ? 'bg-violet-600 text-white border-violet-600' : 'bg-violet-100 text-violet-700 border-violet-200')
            : label.includes('Sweaty') || label.includes('Medium Energy') || label.includes('Relaxing')
              ? (active ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-100 text-emerald-700 border-emerald-200')
              : (active ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-100 text-amber-700 border-amber-200')

    return (
      <button type="button" onClick={onClick} className={"px-2 py-1 rounded-full border text-xs " + palette}>
        {label}
      </button>
    )
  }

  function IdeaForm({ item, onSave, onCancel }: any) {
    const [form, setForm] = useState<any>(item ?? { name: '', category: '', status: 'ACTIVE', timing: '', setting: '', energy: '', season: '', notes: '', links: '' })
    return (
      <div className="space-y-2">
        <input className="w-full border p-2" placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} />
        <input className="w-full border p-2" placeholder="Category" value={form.category} onChange={e=>setForm({...form,category:e.target.value})} />
        <div className="flex gap-2">
          <button onClick={()=>onSave({...form, timing: form.timing.split('|').map((s:string)=>s.trim()), setting: form.setting.split('|').map((s:string)=>s.trim()), season: form.season.split('|').map((s:string)=>s.trim()), links: form.links.split('|').map((s:string)=>s.trim())})} className="px-3 py-1 bg-slate-800 text-white rounded">Save</button>
          <button onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button>
        </div>
      </div>
    )
  }

  function PlanForm({ item, onSave, onCancel }: any) {
    const [form, setForm] = useState<any>({
      title: item?.title ?? '',
      planningStage: item?.planningStage ?? 'CONFIRMED',
      dateTbd: item?.dateTbd ?? false,
      startDate: item?.startDate ?? '',
      endDate: item?.endDate ?? '',
      startTime: item?.startTime ?? '',
      endTime: item?.endTime ?? '',
      allDay: item?.allDay ?? false,
      recurrence: item?.recurrence ?? '',
      recurrenceUntil: item?.recurrenceUntil ? item.recurrenceUntil.slice(0, 10) : '',
      location: item?.location ?? '',
      notes: item?.notes ?? '',
    })

    const handleSavePlan = () => {
      onSave({
        ...form,
        startDate: form.dateTbd ? '' : form.startDate,
        endDate: form.dateTbd ? '' : (form.recurrence ? form.startDate : form.endDate),
        recurrence: form.dateTbd ? '' : form.recurrence,
        recurrenceUntil: form.dateTbd ? '' : form.recurrenceUntil,
        startTime: form.allDay || form.dateTbd ? '' : form.startTime,
        endTime: form.allDay || form.dateTbd ? '' : form.endTime,
      })
    }

    return (
      <div className="space-y-2">
        <input className="w-full border p-2" placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
        <select value={form.planningStage} onChange={e=>setForm({...form,planningStage:e.target.value})} className="w-full border p-2">
          <option value="CONFIRMED">Confirmed</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="EXPLORING">Exploring</option>
          <option value="ASPIRATIONAL">Aspirational</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.allDay} onChange={e=>setForm({...form, allDay: e.target.checked})} />
          All day
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={!!form.dateTbd} onChange={e=>setForm({...form, dateTbd: e.target.checked, recurrence: e.target.checked ? '' : form.recurrence, recurrenceUntil: e.target.checked ? '' : form.recurrenceUntil})} />
          Date TBD
        </label>
        {!form.dateTbd && !form.recurrence ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Start date</div>
              <input type="date" value={form.startDate?.slice(0,10)||''} onChange={e=>setForm({...form,startDate:e.target.value})} className="border p-2 w-full" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">End date</div>
              <input type="date" value={form.endDate?.slice(0,10)||''} onChange={e=>setForm({...form,endDate:e.target.value})} className="border p-2 w-full" />
            </div>
          </div>
        ) : !form.dateTbd ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">First occurrence</div>
              <input type="date" value={form.startDate?.slice(0,10)||''} onChange={e=>setForm({...form,startDate:e.target.value})} className="border p-2 w-full" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Repeat until</div>
              <input type="date" value={form.recurrenceUntil||''} onChange={e=>setForm({...form,recurrenceUntil:e.target.value})} className="border p-2 w-full" />
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 px-1">No specific date yet. Save as TBD and schedule later.</div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <select value={form.recurrence} onChange={e=>setForm({...form,recurrence:e.target.value})} className="w-full border p-2">
            {BUSY_RECURRENCE_OPTIONS.map((option) => <option key={`plan-${option.value || 'none'}`} value={option.value}>{option.label}</option>)}
          </select>
          <div className="text-xs text-slate-500 flex items-center px-1">
            {form.dateTbd ? 'TBD plans do not repeat until a date is set.' : (form.recurrence === 'WEEKLY' ? 'Repeats every week on the weekday of the first occurrence.' : form.recurrence ? 'Repeats on the same cadence until the selected date.' : 'Single or multi-day plan.')}
          </div>
        </div>
        {!form.allDay && !form.dateTbd && (
          <div className="flex gap-2">
            <input type="time" value={form.startTime||''} onChange={e=>setForm({...form,startTime:e.target.value})} className="border p-2" />
            <input type="time" value={form.endTime||''} onChange={e=>setForm({...form,endTime:e.target.value})} className="border p-2" />
          </div>
        )}
        <input className="w-full border p-2" placeholder="Location" value={form.location||''} onChange={e=>setForm({...form,location:e.target.value})} />
        <textarea className="w-full border p-2" rows={2} placeholder="Notes" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})} />
        <div className="flex gap-2">
          <button onClick={handleSavePlan} className="px-3 py-1 bg-slate-800 text-white rounded">Save</button>
          <button onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button>
        </div>
      </div>
    )
  }

  function BusyForm({ item, onSave, onCancel }: any) {
    const [form, setForm] = useState<any>({
      title: item?.title ?? '',
      person: item?.person ?? 'CRAIG',
      startDate: item?.startDate ?? '',
      endDate: item?.endDate ?? '',
      startTime: item?.startTime ?? '',
      endTime: item?.endTime ?? '',
      allDay: item?.allDay ?? false,
      recurrence: item?.recurrence ?? '',
      recurrenceUntil: item?.recurrenceUntil ? item.recurrenceUntil.slice(0, 10) : '',
      notes: item?.notes ?? '',
    })

    const handleSaveBusy = () => {
      onSave({
        ...form,
        endDate: form.recurrence ? form.startDate : form.endDate,
        startTime: form.allDay ? '' : form.startTime,
        endTime: form.allDay ? '' : form.endTime,
      })
    }

    return (
      <div className="space-y-2">
        <input className="w-full border p-2" placeholder="Title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
        <select value={form.person} onChange={e=>setForm({...form,person:e.target.value})} className="w-full border p-2">
          <option value="CRAIG">Craig</option>
          <option value="MADALINA">Madalina</option>
          <option value="BOTH">Both</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={form.allDay} onChange={e=>setForm({...form, allDay: e.target.checked})} />
          All day
        </label>
        {!form.recurrence ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Start date</div>
              <input type="date" value={form.startDate?.slice(0,10)||''} onChange={e=>setForm({...form,startDate:e.target.value})} className="border p-2 w-full" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">End date</div>
              <input type="date" value={form.endDate?.slice(0,10)||''} onChange={e=>setForm({...form,endDate:e.target.value})} className="border p-2 w-full" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">First occurrence</div>
              <input type="date" value={form.startDate?.slice(0,10)||''} onChange={e=>setForm({...form,startDate:e.target.value})} className="border p-2 w-full" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 uppercase tracking-wide">Repeat until</div>
              <input type="date" value={form.recurrenceUntil||''} onChange={e=>setForm({...form,recurrenceUntil:e.target.value})} className="border p-2 w-full" />
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <select value={form.recurrence} onChange={e=>setForm({...form,recurrence:e.target.value})} className="w-full border p-2">
            {BUSY_RECURRENCE_OPTIONS.map((option) => <option key={option.value || 'none'} value={option.value}>{option.label}</option>)}
          </select>
          <div className="text-xs text-slate-500 flex items-center px-1">
            {form.recurrence === 'WEEKLY' ? 'Repeats every week on the weekday of the first occurrence.' : form.recurrence ? 'Repeats on the same cadence until the selected date.' : 'Single occurrence.'}
          </div>
        </div>
        {!form.allDay && (
          <div className="flex gap-2">
            <input type="time" value={form.startTime||''} onChange={e=>setForm({...form,startTime:e.target.value})} className="border p-2" />
            <input type="time" value={form.endTime||''} onChange={e=>setForm({...form,endTime:e.target.value})} className="border p-2" />
          </div>
        )}
        <div className="text-xs text-slate-500">
          {form.recurrence ? 'For recurring busy events, the first date sets the weekday and the repeat-until date ends the series.' : 'Use start and end date for one-time or multi-day unavailability.'}
        </div>
        <textarea className="w-full border p-2" rows={2} placeholder="Notes" value={form.notes||''} onChange={e=>setForm({...form,notes:e.target.value})} />
        <div className="flex gap-2">
          <button onClick={handleSaveBusy} className="px-3 py-1 bg-slate-800 text-white rounded">Save</button>
          <button onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-6">
      <div className="flex gap-2 mb-3">
        {['Ideas','Research','Plans','Unavailability'].map(m=> (
          <button key={m} onClick={()=>{ setMode(m as Mode); setEditing(null); setCreating(false); setResearchForm(null); }} className={"px-3 py-1 rounded " + (mode===m? 'bg-slate-800 text-white':'bg-slate-100')}>{m}</button>
        ))}
      </div>

      <div className="card">
        {mode==='Ideas' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="font-medium">Ideas</div>
              <button onClick={()=>setCreating(true)} className="px-3 py-1 border rounded">Create idea</button>
            </div>

            {creating && (
              <div className="border rounded p-3 bg-slate-50">
                <div className="font-medium mb-2">New idea</div>
                <div className="space-y-2">
                  <input className="w-full border p-2" placeholder="Idea name" value={newIdeaForm.name} onChange={e=>setNewIdeaForm({...newIdeaForm, name:e.target.value})} />
                  <input className="w-full border p-2" placeholder="Category" value={newIdeaForm.category} onChange={e=>setNewIdeaForm({...newIdeaForm, category:e.target.value})} />
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={newIdeaForm.topPick} onChange={e=>setNewIdeaForm({...newIdeaForm, topPick:e.target.checked})} />
                    Top pick
                  </label>
                  <select className="w-full border p-2" value={newIdeaForm.status} onChange={e=>setNewIdeaForm({...newIdeaForm, status:e.target.value})}>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="ARCHIVED">ARCHIVED</option>
                    <option value="NEW">NEW</option>
                  </select>
                  <select className="w-full border p-2" value={newIdeaForm.energy} onChange={e=>setNewIdeaForm({...newIdeaForm, energy:e.target.value})}>
                    <option value="">Energy</option>
                    {IDEA_ENERGY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                  <input className="w-full border p-2" placeholder="Timing tags (comma separated)" value={newIdeaForm.timingTags} onChange={e=>setNewIdeaForm({...newIdeaForm, timingTags:e.target.value})} />
                  <input className="w-full border p-2" placeholder="Setting tags (comma separated)" value={newIdeaForm.settingTags} onChange={e=>setNewIdeaForm({...newIdeaForm, settingTags:e.target.value})} />
                  <input className="w-full border p-2" placeholder="Season tags (comma separated)" value={newIdeaForm.seasonTags} onChange={e=>setNewIdeaForm({...newIdeaForm, seasonTags:e.target.value})} />
                  <input className="w-full border p-2" placeholder="Notes" value={newIdeaForm.notes} onChange={e=>setNewIdeaForm({...newIdeaForm, notes:e.target.value})} />
                  <div className="flex gap-2">
                    <button onClick={handleCreateIdea} className="px-3 py-1 bg-slate-800 text-white rounded">Save idea</button>
                    <button onClick={()=>setCreating(false)} className="px-3 py-1 border rounded">Cancel</button>
                  </div>
                </div>
              </div>
            )}

            <div className="border rounded p-3 bg-slate-50">
              <div className="space-y-3">
                <input value={ideasSearch} onChange={e=>setIdeasSearch(e.target.value)} className="w-full border p-2" placeholder="Search ideas" />

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Category</div>
                  <select value={ideasCategory} onChange={e=>setIdeasCategory(e.target.value)} className="w-full border p-2">
                    {ideaCategories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Timing</div>
                  <div className="flex flex-wrap gap-1.5">
                    <FilterChip label="Any" active={!selectedTimingFilters} onClick={() => setSelectedTimingFilters('')} />
                    {IDEA_TIMING_OPTIONS.map((tag) => <FilterChip key={tag} label={tag} active={selectedTimingFilters === tag} onClick={() => toggleSingleSelect(selectedTimingFilters, tag, setSelectedTimingFilters)} />)}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Setting</div>
                  <div className="flex flex-wrap gap-1.5">
                    <FilterChip label="Any" active={!selectedSettingFilters} onClick={() => setSelectedSettingFilters('')} />
                    {IDEA_SETTING_OPTIONS.map((tag) => <FilterChip key={tag} label={tag} active={selectedSettingFilters === tag} onClick={() => toggleSingleSelect(selectedSettingFilters, tag, setSelectedSettingFilters)} />)}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Energy</div>
                  <div className="flex flex-wrap gap-1.5">
                    <FilterChip label="Any" active={!selectedEnergyFilter} onClick={() => setSelectedEnergyFilter('')} />
                    {IDEA_ENERGY_OPTIONS.map((tag) => <FilterChip key={tag} label={tag} active={selectedEnergyFilter === tag} onClick={() => setSelectedEnergyFilter((current) => current === tag ? '' : tag)} />)}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 mb-2">Season</div>
                  <div className="flex flex-wrap gap-1.5">
                    <FilterChip label="Any" active={!selectedSeasonFilters} onClick={() => setSelectedSeasonFilters('')} />
                    {IDEA_SEASON_OPTIONS.map((tag) => <FilterChip key={tag} label={tag} active={selectedSeasonFilters === tag} onClick={() => toggleSingleSelect(selectedSeasonFilters, tag, setSelectedSeasonFilters)} />)}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 border rounded overflow-hidden bg-white">
              <div className="grid grid-cols-[1.5fr,1fr,0.6fr,0.7fr,0.45fr] gap-2 border-b bg-slate-50 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <div>Idea</div>
                <div>Category</div>
                <div>Options</div>
                <div>Status</div>
                <div className="text-center">★</div>
              </div>
              <div className="max-h-[210px] overflow-y-auto">
                {filteredIdeas.map((idea) => (
                  <div key={idea.id} className={"grid w-full grid-cols-[1.5fr,1fr,0.6fr,0.7fr,0.45fr] gap-2 border-b px-2 py-2 text-left text-xs " + (selectedIdea?.id === idea.id ? 'bg-slate-800 text-white' : 'bg-white hover:bg-slate-50')}>
                    <button type="button" onClick={()=>setSelectedIdeaId(idea.id)} className="font-medium truncate text-left">
                      {idea.name}{idea.topPick ? ' ★' : ''}
                    </button>
                    <button type="button" onClick={()=>setSelectedIdeaId(idea.id)} className={selectedIdea?.id === idea.id ? 'truncate text-left text-white' : 'truncate text-left text-slate-600'}>
                      {idea.category || 'General'}
                    </button>
                    <button type="button" onClick={()=>setSelectedIdeaId(idea.id)} className={selectedIdea?.id === idea.id ? 'text-left text-white' : 'text-left text-slate-600'}>
                      {idea.options?.length ?? 0}
                    </button>
                    <button type="button" onClick={()=>setSelectedIdeaId(idea.id)} className="truncate text-left">
                      <span className={selectedIdea?.id === idea.id ? 'text-white' : 'text-slate-600'}>{idea.status || 'ACTIVE'}</span>
                    </button>
                    <div className={selectedIdea?.id === idea.id ? 'text-center text-amber-300' : 'text-center text-amber-500'}>{idea.topPick ? '★' : ''}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-3">
              <div className="font-medium mb-2">Selected idea details</div>
              {selectedIdea ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm text-slate-500">Selected idea</div>
                      <div className="text-xl font-semibold flex items-center gap-2">{selectedIdea.name}{selectedIdea.topPick && <span className="text-amber-500" aria-label="Top pick">★</span>}</div>
                      <div className="text-sm text-slate-600">{selectedIdea.category || 'General'} · {selectedIdea.status || 'ACTIVE'}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={openIdeaEditor} className="px-2 py-1 border rounded text-xs">Edit</button>
                      <button onClick={handleDeleteIdea} className="px-2 py-1 border rounded text-xs text-red-600">Delete</button>
                    </div>
                  </div>

                  {ideaEditForm && (
                    <div className="border rounded p-3 bg-slate-50 space-y-2">
                      <div className="font-medium mb-1">Edit idea</div>
                      <input className="w-full border p-2" value={ideaEditForm.name} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, name: e.target.value })} placeholder="Idea name" />
                      <input className="w-full border p-2" value={ideaEditForm.category} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, category: e.target.value })} placeholder="Category" />
                      <label className="flex items-center gap-2 text-sm text-slate-700">
                        <input type="checkbox" checked={!!ideaEditForm.topPick} onChange={e => setIdeaEditForm({ ...ideaEditForm, topPick: e.target.checked })} />
                        Top pick
                      </label>
                      <select className="w-full border p-2" value={ideaEditForm.status} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, status: e.target.value })}>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="ARCHIVED">ARCHIVED</option>
                        <option value="NEW">NEW</option>
                      </select>
                      <select className="w-full border p-2" value={ideaEditForm.energy} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, energy: e.target.value })}>
                        <option value="">Energy</option>
                        {IDEA_ENERGY_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                      </select>
                      <input className="w-full border p-2" value={ideaEditForm.timingTags} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, timingTags: e.target.value })} placeholder="Timing tags (comma separated)" />
                      <input className="w-full border p-2" value={ideaEditForm.settingTags} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, settingTags: e.target.value })} placeholder="Setting tags (comma separated)" />
                      <input className="w-full border p-2" value={ideaEditForm.seasonTags} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, seasonTags: e.target.value })} placeholder="Season tags (comma separated)" />
                      <textarea className="w-full border p-2" rows={3} value={ideaEditForm.notes} onChange={(e) => setIdeaEditForm({ ...ideaEditForm, notes: e.target.value })} placeholder="Notes" />
                      <div className="flex gap-2">
                        <button onClick={handleSaveEditedIdea} className="px-3 py-1 bg-slate-800 text-white rounded">Save</button>
                        <button onClick={() => setIdeaEditForm(null)} className="px-3 py-1 border rounded">Cancel</button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {(selectedIdea.timings || []).map((tag: any) => <span key={tag.id} className="text-xs rounded-full bg-blue-100 text-blue-800 px-2 py-1">{tag.tag}</span>)}
                    {(selectedIdea.settings || []).map((tag: any) => <span key={tag.id} className="text-xs rounded-full bg-violet-100 text-violet-800 px-2 py-1">{tag.tag}</span>)}
                    {(selectedIdea.seasons || []).map((tag: any) => <span key={tag.id} className="text-xs rounded-full bg-amber-100 text-amber-800 px-2 py-1">{tag.tag}</span>)}
                    {selectedIdea.energy && <span className="text-xs rounded-full bg-emerald-100 text-emerald-800 px-2 py-1">{selectedIdea.energy}</span>}
                  </div>

                  <div className="text-sm text-slate-700 whitespace-pre-wrap">{selectedIdea.notes || 'No notes yet.'}</div>

                  <div className="border-t pt-3">
                    <div className="font-medium mb-2">Options</div>
                    <div className="space-y-2">
                      {(selectedIdea.options ?? []).map((option: any) => (
                        <div key={option.id} className="border rounded p-2 bg-slate-50">
                          <div className="font-medium">{option.name}</div>
                          <div className="text-xs text-slate-600">
                            {option.location ? `${option.location} · ` : ''}{option.cost ? `$${option.cost}` : 'No cost'}
                          </div>
                          {option.details && <div className="text-xs mt-1 text-slate-600">{option.details}</div>}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-3">
                    <div className="font-medium mb-2">Add option</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <input className="border p-2" placeholder="Option name" value={newOptionForm.name} onChange={e=>setNewOptionForm({...newOptionForm, ideaId: selectedIdea.id, name:e.target.value})} />
                      <input className="border p-2" placeholder="Cost" value={newOptionForm.cost} onChange={e=>setNewOptionForm({...newOptionForm, cost:e.target.value})} />
                      <input className="border p-2 md:col-span-2" placeholder="Location" value={newOptionForm.location} onChange={e=>setNewOptionForm({...newOptionForm, location:e.target.value})} />
                      <input className="border p-2 md:col-span-2" placeholder="Details" value={newOptionForm.details} onChange={e=>setNewOptionForm({...newOptionForm, details:e.target.value})} />
                      <input className="border p-2 md:col-span-2" placeholder="Link" value={newOptionForm.link} onChange={e=>setNewOptionForm({...newOptionForm, link:e.target.value})} />
                      <input className="border p-2 md:col-span-2" placeholder="Notes" value={newOptionForm.notes} onChange={e=>setNewOptionForm({...newOptionForm, notes:e.target.value})} />
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button onClick={handleCreateOption} className="px-3 py-1 bg-slate-800 text-white rounded">Save option</button>
                      <button onClick={()=>setNewOptionForm({ ideaId: selectedIdea.id, name: '', cost: '', location: '', details: '', link: '', notes: '' })} className="px-3 py-1 border rounded">Reset</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-slate-500">No idea selected.</div>
              )}
            </div>
          </div>
        )}

        {mode==='Research' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="font-medium">Research</div>
              <div className="flex gap-2">
                <button onClick={startCreatingResearch} className="px-3 py-1 border rounded">New Research</button>
                <button onClick={()=>fetchAllForMode('Research')} className="px-3 py-1 border rounded">Refresh</button>
              </div>
            </div>

            <div className="border rounded p-3 bg-slate-50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input value={researchSearch} onChange={e=>setResearchSearch(e.target.value)} className="w-full border p-2 md:col-span-3" placeholder="Search research, next steps, findings, linked ideas or plans" />
                <select value={researchOwnerFilter} onChange={e=>setResearchOwnerFilter(e.target.value)} className="w-full border p-2">
                  <option value="">All owners</option>
                  {RESEARCH_OWNER_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <select value={researchStatusFilter} onChange={e=>setResearchStatusFilter(e.target.value)} className="w-full border p-2">
                  <option value="">All statuses</option>
                  {RESEARCH_STATUS_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
                <div className="flex items-center text-sm text-slate-500 px-1">{filteredResearch.length} item{filteredResearch.length === 1 ? '' : 's'}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.95fr),minmax(0,1.35fr)] gap-4">
              <div className="border rounded overflow-hidden bg-white">
                <div className="grid grid-cols-[1.4fr,0.8fr,0.8fr] gap-2 border-b bg-slate-50 px-3 py-2 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  <div>Research</div>
                  <div>Owner</div>
                  <div>Status</div>
                </div>
                <div className="max-h-[320px] overflow-y-auto">
                  {filteredResearch.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => { setSelectedResearchId(item.id); setCreating(false); setResearchForm(null) }}
                      className={"grid w-full grid-cols-[1.4fr,0.8fr,0.8fr] gap-2 border-b px-3 py-3 text-left text-xs " + (selectedResearch?.id === item.id ? 'bg-slate-800 text-white' : 'bg-white hover:bg-slate-50')}
                    >
                      <div>
                        <div className="font-medium truncate">{item.title}</div>
                        <div className={selectedResearch?.id === item.id ? 'mt-1 truncate text-[11px] text-slate-200' : 'mt-1 truncate text-[11px] text-slate-500'}>{item.nextStep || 'No next step yet'}</div>
                      </div>
                      <div className={selectedResearch?.id === item.id ? 'text-white' : 'text-slate-600'}>{item.owner}</div>
                      <div className={selectedResearch?.id === item.id ? 'text-white' : 'text-slate-600'}>{item.status}</div>
                    </button>
                  ))}
                  {!filteredResearch.length && <div className="px-3 py-6 text-sm text-slate-500">No research items match these filters.</div>}
                </div>
              </div>

              <div className="space-y-4">
                {(creating || researchForm) ? (
                  <ResearchForm form={researchForm ?? createEmptyResearchForm()} setForm={setResearchForm} onSave={handleSaveResearch} onCancel={cancelResearchEditor} ideas={ideas} plans={plans} />
                ) : selectedResearch ? (
                  <div className="space-y-4 border rounded p-4 bg-white">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-sm text-slate-500">Selected research</div>
                        <div className="text-xl font-semibold">{selectedResearch.title}</div>
                        <div className="text-sm text-slate-600">{selectedResearch.owner} · {selectedResearch.status} · {selectedResearch.cadence || 'ONE_TIME'}</div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => startEditingResearch(selectedResearch)} className="px-2 py-1 border rounded text-xs">Edit</button>
                        {selectedResearch.status !== 'COMPLETE' && <button onClick={markResearchComplete} className="px-2 py-1 border rounded text-xs text-emerald-700">Mark Complete</button>}
                        <button onClick={handleDeleteResearch} className="px-2 py-1 border rounded text-xs text-red-600">Delete</button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Question / Goal</div>
                        <div className="mt-1 whitespace-pre-wrap text-slate-700">{selectedResearch.question || 'No question yet.'}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Next Step</div>
                        <div className="mt-1 whitespace-pre-wrap text-slate-700">{selectedResearch.nextStep || 'No next step yet.'}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Priority / Due</div>
                        <div className="mt-1 text-slate-700">{selectedResearch.priority ? `P${selectedResearch.priority}` : 'No priority'}{selectedResearch.dueDate ? ` · ${new Date(selectedResearch.dueDate).toLocaleDateString()}` : ''}</div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Linked To</div>
                        <div className="mt-1 text-slate-700">{selectedResearch.idea?.name || selectedResearch.plan?.title ? `${selectedResearch.idea?.name || '—'}${selectedResearch.idea?.name && selectedResearch.plan?.title ? ' · ' : ''}${selectedResearch.plan?.title || ''}` : 'Standalone research item'}</div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Findings / Decision</div>
                      <div className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{selectedResearch.findings || 'No findings yet.'}</div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Notes / Links</div>
                      <div className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{selectedResearch.notes || selectedResearch.links || 'No notes yet.'}</div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-500 border-t pt-3">
                      <div>Created {new Date(selectedResearch.createdAt).toLocaleDateString()}</div>
                      <div>{selectedResearch.completedAt ? `Completed ${new Date(selectedResearch.completedAt).toLocaleDateString()}` : 'Not completed yet'}</div>
                    </div>
                  </div>
                ) : (
                  <div className="border rounded p-4 bg-white text-sm text-slate-500">Select a research item or create a new one.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {mode==='Plans' && (
          <div>
            <div className="mb-2 font-medium">Plans</div>
            <div className="flex gap-2 mb-4">
              <button onClick={()=>{ setCreating(true); setEditing(null) }} className="px-3 py-1 border rounded">New Plan</button>
              <button onClick={()=>fetchAllForMode('Plans')} className="px-3 py-1 border rounded">Refresh</button>
            </div>

            {creating && (
              <PlanForm onSave={async (data:any)=>{ const saved = await createItem('Plans', data); if (saved) setCreating(false) }} onCancel={()=>setCreating(false)} />
            )}

            {editing && editing.type === 'Plan' && (
              <PlanForm item={editing} onSave={async (data:any)=>{ const saved = await updateItem('Plans', editing.id, data); if (saved) setEditing(null) }} onCancel={()=>setEditing(null)} />
            )}

            <ul className="mt-2 list-disc pl-5 text-sm">
              {plans.map(p=> (
                <li key={p.id} className="flex justify-between items-center">
                  <span>{p.title} — {p.dateTbd ? 'Date TBD' : new Date(p.startDate).toLocaleDateString()}{p.recurrence ? ` · ${p.recurrence}` : ''} {p.allDay? '(All day)':''}</span>
                  <span className="flex gap-2">
                    <button onClick={()=>setEditing({...p, type: 'Plan'})} className="text-xs px-2 py-1 border rounded">Edit</button>
                    <button onClick={()=>deleteItem('Plans', p.id)} className="text-xs px-2 py-1 border rounded">Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {mode==='Unavailability' && (
          <div>
            <div className="mb-2 font-medium">Unavailability</div>
            <div className="flex gap-2 mb-4">
              <button onClick={()=>{ setCreating(true); setEditing(null) }} className="px-3 py-1 border rounded">New Busy</button>
              <button onClick={()=>fetchAllForMode('Unavailability')} className="px-3 py-1 border rounded">Refresh</button>
            </div>

            {creating && (
              <BusyForm onSave={async (data:any)=>{ const saved = await createItem('Unavailability', data); if (saved) setCreating(false) }} onCancel={()=>setCreating(false)} />
            )}

            {editing && editing.type === 'Busy' && (
              <BusyForm item={editing} onSave={async (data:any)=>{ const saved = await updateItem('Unavailability', editing.id, data); if (saved) setEditing(null) }} onCancel={()=>setEditing(null)} />
            )}

            <ul className="mt-2 list-disc pl-5 text-sm">
              {busyItems.map(b=> (
                <li key={b.id} className="flex justify-between items-center">
                  <span>{b.title} — {b.person} — {new Date(b.startDate).toLocaleDateString()}{b.recurrence ? ` · ${b.recurrence}` : ''}{b.allDay ? ' · All day' : ''}</span>
                  <span className="flex gap-2">
                    <button onClick={()=>setEditing({...b, type: 'Busy'})} className="text-xs px-2 py-1 border rounded">Edit</button>
                    <button onClick={()=>deleteItem('Unavailability', b.id)} className="text-xs px-2 py-1 border rounded">Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
