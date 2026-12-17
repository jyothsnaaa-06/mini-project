import React, { useState } from 'react'
import { Flag, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function ReportContentModal({ open, onClose, targetType = 'Room Content', targetId = '' }) {
  const { submitContentReport } = useApp()
  const [reason, setReason] = useState('Unfriendly or off-topic message')
  const [details, setDetails] = useState('')

  if (!open) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    submitContentReport({ targetType, targetId, reason, details })
    setDetails('')
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-purple-950/35 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="cozy-card max-w-md w-full p-6 border-2 border-pink-200 shadow-2xl space-y-4 animate-pop-in"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-700">
            <Flag className="w-5 h-5" />
            <h3 className="text-lg font-extrabold text-purple-950">Report Inappropriate Content</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#FFF5F8] cursor-pointer"
          >
            <X className="w-5 h-5 text-purple-900" />
          </button>
        </div>

        <p className="text-xs font-medium text-purple-900/75">
          StreakMates keeps every room safe, kind, and family-friendly. Tell us what looks wrong:
        </p>

        <div>
          <label className="block text-xs font-bold text-purple-950 mb-1">Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-semibold"
          >
            <option>Unfriendly or off-topic message</option>
            <option>Spam or unwanted invitation</option>
            <option>Inaccurate fact or question</option>
            <option>Privacy concern</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-purple-950 mb-1">Details (optional)</label>
          <textarea
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Share a quick note so moderators or room creators can help..."
            className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF7F2] border-2 border-purple-100 text-sm font-medium"
          />
        </div>

        <button
          type="submit"
          className="cozy-btn w-full py-2.5 rounded-full bg-gradient-to-r from-violet-500 to-pink-400 text-white font-bold text-sm cursor-pointer"
        >
          Submit Safety Report
        </button>
      </form>
    </div>
  )
}
