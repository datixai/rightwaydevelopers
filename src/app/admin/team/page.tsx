'use client';
import CollectionManager from '@/components/admin/CollectionManager';

export default function TeamAdmin() {
  return (
    <CollectionManager
      collectionName="team"
      title="Team"
      singular="team member"
      emptyHint="No team members. The Leadership section on the About page is hidden until you add one."
      defaults={{ name: '', role: '', bio: '', image: '' }}
      fields={[
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'role', label: 'Role (e.g. CEO)', type: 'text', required: true },
        { name: 'image', label: 'Photo (portrait works best)', type: 'image' },
        { name: 'bio', label: 'Short bio', type: 'textarea' },
        { name: 'order', label: 'Display order', type: 'number', half: true },
      ]}
      display={(r) => ({ primary: String(r.name), secondary: String(r.role ?? ''), image: String(r.image ?? '') })}
    />
  );
}
