// Builds the Teil 2 tasks from the main app's two content files, so every text exists only once.
export function teil2(diskussionen, vorlagen) {
  return diskussionen.map((d) => {
    const v = vorlagen.find((x) => x.id === d.id);
    return {
      id: d.id, titel: d.title, text: d.content, hinweis: d.hinweis,
      einleitung: v.einleitung_de, pro: v.pro_de, contra: v.contra_de, schluss: v.schluss_de,
      dialog: v.dialog.map((z) => ({ rolle: z.role.slice(-1), schritt: z.schritt, de: z.de })),
    };
  });
}
