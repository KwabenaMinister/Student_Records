export const STATUS_LABELS = {
  submitted: 'Submitted',
  reviewed: 'Reviewed',
  assigned: 'Assigned',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  verified: 'Verified',
  rejected: 'Rejected',
}
export const statusLabel = (s) => STATUS_LABELS[s] || s
export const formatDate = (d) =>
  d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''
