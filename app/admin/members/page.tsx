'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { DeleteCmsItemButton } from '@/components/admin/DeleteCmsItemButton';
import { addMember, deleteMember, getAdminMembers, updateMember } from '@/lib/firestoreService';

type Member = {
  id?: string;
  _id?: string;
  name: { hi: string; en: string };
  role?: { hi?: string; en?: string };
  age: number | string;
  memberSince: string;
  contactNumber?: string;
  address?: string;
  photoUrl: string;
};

const emptyMember = {
  nameHi: '',
  nameEn: '',
  roleHi: '',
  roleEn: '',
  age: '',
  memberSince: '',
  contactNumber: '',
  address: '',
  photoUrl: '',
};

export default function AdminMembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [form, setForm] = useState(emptyMember);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [listError, setListError] = useState('');

  const fetchMembers = async () => {
    try {
      const data = await getAdminMembers();
      setMembers(data);
      setListError('');
    } catch (err) {
      setListError(err instanceof Error ? `Unable to load members: ${err.message}` : 'Failed to load members.');
    }
  };

  useEffect(() => {
    void fetchMembers();
  }, []);

  const memberPayload = () => ({
    name: { hi: form.nameHi.trim(), en: form.nameEn.trim() },
    role: { hi: form.roleHi.trim(), en: form.roleEn.trim() },
    age: Number(form.age),
    memberSince: form.memberSince,
    contactNumber: form.contactNumber.trim(),
    address: form.address.trim(),
    photoUrl: form.photoUrl,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.photoUrl) {
      setError('Member photo is required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (editingId) {
        await updateMember(editingId, memberPayload());
      } else {
        await addMember(memberPayload());
      }
      setForm(emptyMember);
      setEditingId(null);
      setShowForm(false);
      await fetchMembers();
    } catch (err) {
      setError(err instanceof Error ? `Unable to save member: ${err.message}` : 'Failed to save member.');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (member: Member) => {
    const id = member._id || member.id;
    if (!id) return;
    setEditingId(id);
    setForm({
      nameHi: member.name?.hi || '',
      nameEn: member.name?.en || '',
      roleHi: member.role?.hi || '',
      roleEn: member.role?.en || '',
      age: String(member.age || ''),
      memberSince: member.memberSince || '',
      contactNumber: member.contactNumber || '',
      address: member.address || '',
      photoUrl: member.photoUrl || '',
    });
    setShowForm(true);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setShowForm(false);
    setError('');
    setForm(emptyMember);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-cream-300 bg-white p-6 shadow-soft">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-serif text-2xl font-bold text-maroon-900">Members Manager</h1>
            <p className="text-xs text-gray-500">Manage member profiles and private contact details</p>
          </div>
          {!showForm && (
            <button
              type="button"
              onClick={() => {
                setForm(emptyMember);
                setEditingId(null);
                setError('');
                setShowForm(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-saffron-600 px-4 py-2.5 font-bold text-white shadow hover:bg-saffron-700"
            >
              <Plus className="h-4 w-4" />
              Add Member
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-cream-300 bg-white p-6 text-xs shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-serif text-sm font-bold text-maroon-900">
              {editingId ? 'Edit Member' : 'Add Member'}
            </h3>
            <button type="button" onClick={cancelEdit} className="rounded-lg p-1 text-gray-500 hover:bg-cream-100" aria-label="Close member form">
              <X className="h-4 w-4" />
            </button>
          </div>
          {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 font-medium text-red-700">{error}</div>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name (Hindi) *" value={form.nameHi} onChange={(value) => setForm({ ...form, nameHi: value })} />
            <Field label="Name (English) *" value={form.nameEn} onChange={(value) => setForm({ ...form, nameEn: value })} />
            <Field label="Role (Hindi)" value={form.roleHi} onChange={(value) => setForm({ ...form, roleHi: value })} />
            <Field label="Role (English)" value={form.roleEn} onChange={(value) => setForm({ ...form, roleEn: value })} />
            <Field label="Age *" type="number" value={form.age} onChange={(value) => setForm({ ...form, age: value })} />
            <Field label="Member Since *" type="date" value={form.memberSince} onChange={(value) => setForm({ ...form, memberSince: value })} />
            <Field label="Contact Number" type="tel" value={form.contactNumber} onChange={(value) => setForm({ ...form, contactNumber: value })} />
            <div className="sm:col-span-2">
              <label className="mb-1 block font-medium text-gray-700">Address</label>
              <textarea
                rows={3}
                value={form.address}
                onChange={(event) => setForm({ ...form, address: event.target.value })}
                className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2"
              />
            </div>
            <div className="sm:col-span-2">
              <ImageUploadField value={form.photoUrl} onChange={(photoUrl) => setForm({ ...form, photoUrl })} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button type="submit" disabled={loading || !form.nameHi || !form.nameEn || !form.age || !form.memberSince} className="inline-flex items-center gap-1.5 rounded-xl bg-saffron-600 px-5 py-2.5 font-bold text-white shadow disabled:opacity-50">
              {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {loading ? 'Saving…' : editingId ? 'Update Member' : 'Add Member'}
            </button>
            <button type="button" onClick={cancelEdit} className="inline-flex items-center gap-1.5 rounded-xl border border-cream-300 px-4 py-2.5 font-bold text-gray-700">
              <X className="h-4 w-4" /> Cancel
            </button>
          </div>
        </form>
      )}

      <section className="space-y-4 rounded-3xl border border-cream-300 bg-white p-6 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-lg font-bold text-maroon-900">Existing Members</h2>
          <span className="rounded-full bg-cream-100 px-3 py-1 text-xs font-semibold text-forest-800">{members.length}</span>
        </div>
        {listError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{listError}</p>}
        {members.length === 0 ? (
          <p className="py-3 text-xs text-gray-500">No members added yet.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {members.map((member) => {
              const id = member._id || member.id || '';
              return (
                <article key={id} className="space-y-4 rounded-2xl border border-cream-200 bg-cream-50/60 p-4">
                  <div className="flex items-start gap-3">
                    <img src={member.photoUrl} alt={member.name?.en} className="h-16 w-16 shrink-0 rounded-full border border-cream-300 object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-maroon-900">{member.name?.hi} / {member.name?.en}</h3>
                      {(member.role?.hi || member.role?.en) && <p className="mt-1 text-xs text-gray-600">{member.role?.hi || member.role?.en}</p>}
                      <p className="mt-1 text-xs text-gray-500">Age {member.age} · Member since {member.memberSince}</p>
                    </div>
                  </div>
                  <div className="space-y-2 border-t border-cream-200 pt-3 text-xs">
                    <p><span className="font-semibold text-gray-700">Contact:</span> {member.contactNumber || 'Not provided'}</p>
                    <p className="whitespace-pre-wrap break-words"><span className="font-semibold text-gray-700">Address:</span> {member.address || 'Not provided'}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 border-t border-cream-200 pt-3">
                    <button type="button" onClick={() => startEdit(member)} className="rounded-lg border border-cream-300 px-3 py-1.5 text-xs font-bold text-forest-800 hover:bg-white">Edit</button>
                    <DeleteCmsItemButton
                      collection="members"
                      docId={id}
                      itemLabel={member.name?.en || member.name?.hi || 'Member'}
                      onDeleted={fetchMembers}
                      deleteAction={() => deleteMember(id)}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div>
      <label className="mb-1 block font-medium text-gray-700">{label}</label>
      <input type={type} required={label.includes('*')} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-cream-300 bg-cream-50 px-3 py-2" />
    </div>
  );
}
