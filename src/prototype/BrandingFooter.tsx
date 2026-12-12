// Display the compact NPCL logo strip.
export function BrandingFooter({ signIn = false }: { signIn?: boolean }) {
  return (
    <footer className={`app-branding${signIn ? " signin-footer" : ""}`}>
      <img src="/npcl-logo.png" alt="NPCL" width={2640} height={956} />
    </footer>
  );
}

