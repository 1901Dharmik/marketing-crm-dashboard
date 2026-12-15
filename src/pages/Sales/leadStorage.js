export const LEADS_STORAGE_KEY = 'crm_leads_v1'

export const DUMMY_LEADS = [
  { id: 'lead-1', name: 'Rohan Mehta', company: 'Nexa Retail', email: 'rohan@nexaretail.in', phone: '+91 98200 11223', status: 'Qualified', value: 125000, owner: 'Priya Shah', source: 'Website', createdAt: '2026-11-02' },
  { id: 'lead-2', name: 'Ananya Iyer', company: 'Bluepeak Logistics', email: 'ananya@bluepeak.co', phone: '+91 99300 44556', status: 'Contacted', value: 48000, owner: 'Karan Desai', source: 'Referral', createdAt: '2026-11-05' },
  { id: 'lead-3', name: 'Vikram Singh', company: 'Asterii Foods', email: 'vikram@asterii.com', phone: '+91 90040 77889', status: 'New', value: 90000, owner: 'Priya Shah', source: 'Cold call', createdAt: '2026-11-08' },
  { id: 'lead-4', name: 'Sneha Kulkarni', company: 'Loom Studio', email: 'sneha@loomstudio.in', phone: '+91 97650 33221', status: 'Qualified', value: 210000, owner: 'Rahul Nair', source: 'LinkedIn', createdAt: '2026-11-10' },
  { id: 'lead-5', name: 'Arjun Patel', company: 'Vertex Motors', email: 'arjun@vertexmotors.in', phone: '+91 98450 66778', status: 'Lost', value: 0, owner: 'Karan Desai', source: 'Trade show', createdAt: '2026-10-28' },
  { id: 'lead-6', name: 'Meera Krishnan', company: 'Skyline Interiors', email: 'meera@skyline.design', phone: '+91 98860 12345', status: 'Contacted', value: 65000, owner: 'Rahul Nair', source: 'Website', createdAt: '2026-11-14' },
  { id: 'lead-7', name: 'Devansh Joshi', company: 'Orbit Software', email: 'devansh@orbitsoft.io', phone: '+91 99090 55443', status: 'New', value: 150000, owner: 'Priya Shah', source: 'Referral', createdAt: '2026-11-18' },
  { id: 'lead-8', name: 'Fatima Sheikh', company: 'Meridian Health', email: 'fatima@meridian.health', phone: '+91 98220 99887', status: 'Qualified', value: 320000, owner: 'Rahul Nair', source: 'Website', createdAt: '2026-11-21' },
  { id: 'lead-9', name: 'Nikhil Rao', company: 'Peak Sports', email: 'nikhil@peaksports.in', phone: '+91 97400 22110', status: 'Contacted', value: 35000, owner: 'Karan Desai', source: 'Cold call', createdAt: '2026-11-23' },
  { id: 'lead-10', name: 'Ishita Banerjee', company: 'Craftline', email: 'ishita@craftline.co', phone: '+91 98310 77886', status: 'New', value: 72000, owner: 'Priya Shah', source: 'LinkedIn', createdAt: '2026-11-25' },
  { id: 'lead-11', name: 'Aditya Menon', company: 'Northwind Traders', email: 'aditya@northwind.in', phone: '+91 99870 45678', status: 'Qualified', value: 185000, owner: 'Rahul Nair', source: 'Referral', createdAt: '2026-11-26' },
  { id: 'lead-12', name: 'Priyanka Verma', company: 'Lumina Events', email: 'priyanka@lumina.events', phone: '+91 98110 33445', status: 'New', value: 58000, owner: 'Karan Desai', source: 'Website', createdAt: '2026-11-28' },
]

export const makeLeadId = () =>
  `lead-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

export const loadLeads = () => {
  try {
    const raw = localStorage.getItem(LEADS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // Ignore storage read errors.
  }
  return DUMMY_LEADS
}

export const saveLeads = (leads) => {
  try {
    localStorage.setItem(LEADS_STORAGE_KEY, JSON.stringify(leads))
  } catch {
    // Ignore storage quota errors.
  }
}

export const appendLead = (payload) => {
  const current = loadLeads()
  const created = {
    ...payload,
    id: makeLeadId(),
    createdAt: new Date().toISOString().slice(0, 10),
  }
  saveLeads([created, ...current])
  return created
}

export const appendManyLeads = (incoming, { skipDuplicates = true } = {}) => {
  const current = loadLeads()
  const existingEmails = new Set(current.map((item) => item.email.toLowerCase()))
  const toAdd = []
  let skipped = 0

  for (const item of incoming) {
    const email = item.email.toLowerCase()
    if (skipDuplicates && existingEmails.has(email)) {
      skipped += 1
      continue
    }
    existingEmails.add(email)
    toAdd.push({
      ...item,
      id: makeLeadId(),
      createdAt: new Date().toISOString().slice(0, 10),
    })
  }

  if (toAdd.length) {
    saveLeads([...toAdd, ...current])
  }

  return { added: toAdd.length, skipped }
}
