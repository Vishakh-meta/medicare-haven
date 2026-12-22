import React, { useState } from 'react';
import { Plus, ShieldAlert, Trash2, Power, Phone, Mail } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import ConfirmModal from '../components/ui/ConfirmModal';
import StaffFormModal from '../components/modals/StaffFormModal';

export default function StaffPage() {
  const { data, user, permissions, addStaff, toggleStaffActive, deleteStaff } = useApp();
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);

  if (!permissions.manageStaff) {
    return (
      <div className="bg-white rounded-2xl border border-[#dce8e7] p-8 text-center card-shadow max-w-lg mx-auto mt-8">
        <div className="w-12 h-12 rounded-2xl bg-[#fde9e6] text-[#c0392b] flex items-center justify-center mx-auto mb-3">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="font-display font-bold text-lg text-[#17323b]">Admin Access Required</h2>
        <p className="text-sm text-[#526c76] mt-1">
          Staff management is restricted to the Home Administrator role. You are currently signed in as <strong>{user?.role}</strong>.
        </p>
      </div>
    );
  }

  const activeCount = data.staff.filter((s) => s.active).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl text-[#17323b]">
            Staff Management ({data.staff.length})
          </h2>
          <p className="text-xs text-[#526c76]">
            {activeCount} active · {data.staff.length - activeCount} inactive · Admin-only module.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Staff Member
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#dce8e7] card-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#f4f9f9] text-[11px] font-bold uppercase tracking-wider text-[#526c76] border-b border-[#dce8e7]">
              <tr>
                <th className="px-5 py-3">Staff Member</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Shift</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebf2f1]">
              {data.staff.map((s) => {
                const isSelf = user && s.email.toLowerCase() === user.email.toLowerCase();
                return (
                  <tr
                    key={s.id}
                    className={`hover:bg-[#f8fcfc] ${!s.active ? 'opacity-70 bg-[#f9fbfb]' : ''}`}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} size="sm" />
                        <div>
                          <div className="font-bold text-[#17323b]">
                            {s.name}{' '}
                            {isSelf && (
                              <span className="text-[10px] font-semibold text-[#0e9594] ml-1">
                                (You)
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#6b828c] inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {s.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          s.role === 'Admin'
                            ? 'blue'
                            : s.role === 'Doctor'
                            ? 'teal'
                            : s.role === 'Nurse'
                            ? 'green'
                            : 'slate'
                        }
                      >
                        {s.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#35505a]">{s.shift}</td>
                    <td className="px-4 py-3 text-xs text-[#35505a]">
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-[#0e9594]" />
                        {s.phone}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={s.active ? 'green' : 'slate'} dot>
                        {s.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isSelf}
                          title={
                            isSelf
                              ? 'Cannot deactivate your own Admin account'
                              : s.active
                              ? 'Deactivate staff member'
                              : 'Activate staff member'
                          }
                          onClick={() => toggleStaffActive(s.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                            isSelf
                              ? 'opacity-40 cursor-not-allowed bg-[#edf2f3] text-[#526c76]'
                              : s.active
                              ? 'bg-[#fef3dc] hover:bg-[#fae4b8] text-[#9f620a] cursor-pointer'
                              : 'bg-[#e3f4ea] hover:bg-[#cdebd9] text-[#1f7a4a] cursor-pointer'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          {s.active ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          disabled={isSelf}
                          title={isSelf ? 'Cannot delete yourself' : 'Delete staff member'}
                          onClick={() => setDeleting(s)}
                          className={`p-1.5 rounded-lg border border-[#f5d0ca] text-[#c0392b] ${
                            isSelf
                              ? 'opacity-30 cursor-not-allowed'
                              : 'hover:bg-[#fde9e6] cursor-pointer'
                          }`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <StaffFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        onSave={addStaff}
      />

      <ConfirmModal
        isOpen={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteStaff(deleting.id)}
        title="Remove Staff Member"
        confirmLabel="Remove"
        message={
          deleting ? `Remove ${deleting.name} (${deleting.role}) from the staff directory?` : ''
        }
      />
    </div>
  );
}
