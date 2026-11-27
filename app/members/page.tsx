'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/components/layout/LanguageContext';
import { Sun, Users } from 'lucide-react';
import { getMembers } from '@/lib/firestoreService';

type Member = {
  id?: string;
  _id?: string;
  name: { hi: string; en: string };
  role?: { hi?: string; en?: string };
  age: number;
  memberSince: string;
  photoUrl: string;
};

export default function MembersPage() {
  const { lang } = useLanguage();
  const [members, setMembers] = useState<Member[]>([]);

  useEffect(() => {
    getMembers().then((data) => {
      if (Array.isArray(data)) setMembers(data);
    }).catch((err) => console.error(err));
  }, []);

  const formatDate = (value: string) => {
    if (!value) return '';
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  };

  return (
    <div className="space-y-16 py-12">
      <section className="border-b-4 border-saffron-600 bg-gradient-to-r from-maroon-900 via-maroon-800 to-maroon-900 py-16 text-cream-100">
        <div className="mx-auto max-w-7xl space-y-4 px-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-maroon-700 bg-maroon-950 px-3.5 py-1.5 text-xs font-semibold text-saffron-400">
            <Sun className="h-4 w-4" />
            <span>{lang === 'hi' ? 'हमारे सदस्य' : 'Our Members'}</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-cream-50 sm:text-4xl lg:text-5xl">
            {lang === 'hi' ? 'संस्था के समर्पित सदस्य' : 'Our Dedicated Members'}
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {members.length === 0 ? (
          <div className="rounded-3xl border border-cream-300 bg-cream-50 py-16 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-forest-600" />
            <p className="text-sm font-semibold text-gray-600">
              {lang === 'hi' ? 'अभी कोई सदस्य सूची में नहीं है।' : 'No members are listed yet.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => {
              const name = lang === 'hi' ? member.name?.hi : member.name?.en;
              const role = lang === 'hi' ? member.role?.hi : member.role?.en;
              return (
                <article key={member._id || member.id} className="overflow-hidden rounded-3xl border border-cream-300 bg-white text-center shadow-soft">
                  <img
                    src={member.photoUrl}
                    alt={name || 'Member'}
                    className="mx-auto mt-6 h-48 w-48 rounded-full border border-cream-200 bg-cream-50 object-contain"
                  />
                  <div className="space-y-2 p-5">
                    <h2 className="font-serif text-xl font-bold text-maroon-900">{name}</h2>
                    {role && <p className="text-xs font-semibold text-saffron-700">{role}</p>}
                    <div className="border-t border-cream-200 pt-3 text-xs text-gray-600">
                      <p>{lang === 'hi' ? 'आयु' : 'Age'}: {member.age}</p>
                      <p className="mt-1">
                        {lang === 'hi' ? 'सदस्यता की शुरुआत' : 'Member since'}: {formatDate(member.memberSince)}
                      </p>
                    </div>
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
