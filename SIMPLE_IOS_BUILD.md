# 🚀 Fynix iOS Build Guide (No-Account / Windows)

Da du keinen kostenpflichtigen Apple Developer Account hast, nutzen wir **GitHub Actions**, um eine "unsignierte" `.ipa` Datei zu erstellen. Diese kannst du dann mit **Sideloadly** auf dein iPhone laden.

## Schritt 1: Code auf GitHub aktualisieren
Damit die Cloud den neuesten Stand hat, musst du die Änderungen hochladen:
1. Falls du Git nutzt: `git add .`, `git commit -m "Build Update"`, `git push`.
2. Falls du keinen Git-Client hast: Lade die geänderten Dateien (besonders `.github/workflows/ios-build.yml`) manuell in dein GitHub-Repo hoch.

## Schritt 2: Build in der Cloud starten
1. Gehe in deinem Browser auf dein GitHub-Repository.
2. Klicke oben auf den Tab **"Actions"**.
3. Wähle links in der Liste **"Build iOS IPA (Unsigned)"** aus.
4. Klicke rechts auf den grauen Button **"Run workflow"** und dann auf den grünen Button.
5. Der Build dauert ca. **15-20 Minuten**. Ein grüner Haken erscheint, wenn er fertig ist.

## Schritt 3: Download & Installation
1. Klicke auf den fertigen Workflow-Lauf (z.B. "Build iOS IPA (Unsigned) #1").
2. Scrolle ganz nach unten zum Bereich **"Artifacts"**.
3. Lade die Datei **"Fynix_Unsigned_IPA"** herunter und entpacke sie (falls gezippt).
4. Öffne **Sideloadly** auf deinem PC.
5. Ziehe die `Fynix_Unsigned.ipa` in Sideloadly.
6. Gib deine Apple-ID ein und klicke auf **"Start"**.

---

> [!TIP]
> **Warum dieser Weg?**
> Da Expo (EAS) zwingend ein "Team" verlangt, baut dieser GitHub-Workflow die App manuell auf einem Mac-Server in der Cloud, ohne nach Zertifikaten zu fragen. Sideloadly übernimmt dann die Signierung direkt auf deinem PC.

---

### Was ich vorbereitet habe:
- ✅ **Expo Prebuild Support**: Die Cloud-Umgebung erstellt automatisch die nativen iOS-Dateien.
- ✅ **Unsigned Packaging**: Die App wird als `.ipa` verpackt, die bereit für Sideloadly ist.
- ✅ **Optimierte Dependencies**: Der Build nutzt `--legacy-peer-deps`, um Fehler zu vermeiden.
