// The finishes come from the company's own catalogue.
// head / handle: colour. rough: 0 is a mirror, 1 is matt. metal: 1 is bare metal, 0 is enamel.
export const finishes = [
  { id: 'steel', name: 'Mirror steel', note: 'Stainless steel, polished until it reflects the room.', head: '#e9efee', handle: '#e9efee', rough: 0.07, handleRough: 0.07, bg: '#0b7a6e', ink: '#eef3f1' },
  { id: 'gold', name: 'PVD gold', note: 'Gold colour bonded to steel, not painted on it.', head: '#f2bd55', handle: '#f2bd55', rough: 0.16, handleRough: 0.16, bg: '#053b34', ink: '#eef3f1' },
  { id: 'harmony', name: 'Black enamel', note: 'Gold heads on black enamel handles. We call it Harmony.', head: '#f2bd55', handle: '#0a0b0b', rough: 0.2, handleRough: 0.32, handleMetal: 0, bg: '#f1dc72', ink: '#02211d' },
  { id: 'rose', name: 'Rose gold', note: 'Warm pink metal, polished or rustic.', head: '#f3a98a', handle: '#f3a98a', rough: 0.14, handleRough: 0.14, bg: '#f3dcd5', ink: '#02211d' },
  { id: 'black', name: 'Black titanium', note: 'Dark all the way through the set.', head: '#4a4648', handle: '#4a4648', rough: 0.18, handleRough: 0.18, bg: '#dfe8e5', ink: '#02211d' },
  { id: 'rainbow', name: 'Rainbow PVD', note: 'Handles that change colour as they turn.', head: '#f2bd55', handle: '#ffffff', rough: 0.14, handleRough: 0.1, rainbow: 1, bg: '#101a3a', ink: '#eef3f1' },
  { id: 'antique', name: 'Antique', note: 'A soft, worn finish that hides daily use.', head: '#a9a39b', handle: '#a9a39b', rough: 0.46, handleRough: 0.46, bg: '#28564d', ink: '#eef3f1' },
  { id: 'copper', name: 'Steel and copper', note: 'Steel where you eat, pure copper where you hold.', head: '#e9efee', handle: '#ee8f5e', rough: 0.07, handleRough: 0.12, bg: '#02211d', ink: '#eef3f1' },
];
