# 🚀 Fynix iOS Build Guide (Windows/Simple)

Since you are on Windows, you cannot build the iOS app locally. Instead, we use **GitHub Actions** (the cloud) to do it for you.

## Schritt 1: Code hochladen
Stelle sicher, dass dein aktueller Code auf GitHub ist.

### Option A: Über Git / GitHub Desktop
- Falls du `git` nutzt: `git add .`, `git commit -m "iOS Build Update"`, `git push`.
- In GitHub Desktop: Auf **"Push origin"** klicken.

### Option B: Manueller Upload (WICHTIG!)
GitHub im Browser zeigt Ordner nur an, wenn du sie **als ganzes** hochlädst.
1. Öffne deinen Projekt-Ordner im Windows Explorer.
2. Gehe auf deine GitHub-Projektseite im Browser.
3. Klicke auf den Button **"Add file"** -> **"Upload files"**.
4. **WICHTIG:** Ziehe den kompletten Ordner `services` und den Ordner `.github` mit der Maus in das Fenster.
   - Wenn du nur die Dateien *aus* dem Ordner hochlädst, fehlt die Struktur und der Build bricht ab!
5. Klicke unten auf **"Commit changes"**.

## Schritt 2: Build starten (Cloud)
1. Gehe auf deine GitHub-Projektseite im Browser.
2. Klicke oben auf den Tab **"Actions"**.
3. **WICHTIG:** Schaue links in die Liste. Dort muss **"Build iOS IPA"** stehen.
    - *Falls du es nicht siehst:* Du hast den Ordner `.github` noch nicht hochgeladen. (Siehe Schritt 1).
    - *Falls du "Build and Test..." siehst:* Das ist eine Standard-Vorlage von GitHub, die nicht funktioniert. Nutze nur **"Build iOS IPA"**.
4. Wähle **"Build iOS IPA"** aus.
5. Klicke rechts auf den Button **"Run workflow"** und dann auf den grünen Button.

## Schritt 3: Download
1. Warte ca. 5-10 Minuten, bis der Build fertig ist (grüner Haken).
2. Klicke auf den fertigen Build (z.B. "Build iOS IPA #12").
3. Scrolle ganz nach unten zu **"Artifacts"**.
4. Klicke auf **"ios-archive"**, um die Datei herunterzuladen.

---

> [!IMPORTANT]
> **Wichtiger Hinweis zum Testen auf dem iPhone:**
> - Der Cloud-Build erstellt ein **unsigned Archive**. Um es direkt auf deinem iPhone zu installieren, muss die Datei normalerweise mit einem **Apple Developer Account** signiert werden.
> - Wenn du einen Developer Account hast, kann ich dir helfen, die `ios-build.yml` so anzupassen, dass sie eine fertig signierte `.ipa` Datei ausgibt!

---

### Was ich bereits für dich vorbereitet habe:
- ✅ **Notch Support**: Das Design rutscht nicht mehr unter die Kamera.
- ✅ **Home Indicator**: Der untere Bereich ist für Gesten optimiert.
- ✅ **CI Workflow**: Die Automatisierung in `.github/workflows/ios-build.yml` ist startklar.
