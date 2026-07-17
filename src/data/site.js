const base = import.meta.env.BASE_URL;

export const mediaPath = (folder, file) => `${base}media/${folder}/${file}`;

export const property = {
  name: "Aurevia",
  descriptor: "Private Residence",
  availability: "Private viewings by appointment",
  location: "Location disclosed with the private dossier",
  email: "privateviewings@aurevia.example",
  hero: {
    eyebrow: "A private residence concept",
    title: "A home that begins before the door.",
    body: "Warm stone, tropical light and quiet geometry come together in a residence designed to unfold slowly.",
  },
};

export const chapters = [
  { id: "home", number: "01", label: "Arrival" },
  { id: "interiors", number: "02", label: "Interiors" },
  { id: "living", number: "03", label: "Living" },
  { id: "sanctuary", number: "04", label: "Sanctuary" },
  { id: "amenities", number: "05", label: "Rituals" },
  { id: "contact", number: "06", label: "Private Tour" },
];

export const gallery = [
  {
    src: mediaPath("image", "03-foyer.webp"),
    alt: "Double-height foyer with warm marble walls and sculptural pendant lights",
    title: "The threshold",
    caption: "A double-height arrival framed by warm stone and reflected light.",
  },
  {
    src: mediaPath("image", "04-living.webp"),
    alt: "Grand living room opening toward a tropical garden at sunset",
    title: "The social heart",
    caption: "Living spaces open outward, dissolving the line between room and garden.",
  },
  {
    src: mediaPath("image", "05-kitchen.webp"),
    alt: "Open marble kitchen and dining room with full-height glass walls",
    title: "Evenings, unhurried",
    caption: "A sculptural kitchen becomes part of the evening, never separate from it.",
  },
  {
    src: mediaPath("image", "06-suite.webp"),
    alt: "Warmly lit private bedroom suite overlooking the pool and palms",
    title: "The private wing",
    caption: "A quieter palette, a garden horizon and a direct connection to water.",
  },
];
