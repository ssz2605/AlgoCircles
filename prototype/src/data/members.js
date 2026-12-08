// Demo people. `color` is the avatar circle colour.
export const members = {
  aarav: { id: 'aarav', name: 'Aarav', color: '#d7263d', online: true },
  riya: { id: 'riya', name: 'Riya', color: '#e8672a', online: true },
  sahil: { id: 'sahil', name: 'Sahil', color: '#1f8f5f', online: false },
  meera: { id: 'meera', name: 'Meera', color: '#6a4fd0', online: true },
  kabir: { id: 'kabir', name: 'Kabir', color: '#b01e30', online: false },
  neha: { id: 'neha', name: 'Neha', color: '#0f8aa6', online: true },
  dev: { id: 'dev', name: 'Dev', color: '#c2417a', online: false },
  tara: { id: 'tara', name: 'Tara', color: '#8a6d1f', online: true },
  ishaan: { id: 'ishaan', name: 'Ishaan', color: '#3b6fd4', online: false },
  zoya: { id: 'zoya', name: 'Zoya', color: '#2f8f83', online: true },
};

export const me = members.aarav;
export const person = (id) => members[id] || { id, name: id, color: '#6b7285' };
