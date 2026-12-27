# Checklist de Lojas — Na Ponta da Língua (React Native CLI)

## 1. Fontes e Assets Nativos
- Copie `Fredoka-Medium.ttf` e `Fredoka-Bold.ttf` para `npdl-app/assets/fonts/`.
- Execute `npx react-native-asset` dentro de `npdl-app/` para vincular fontes e `assets/sounds/*.wav` no Android e iOS.
- Exporte `assets/branding/icon.svg` (1024x1024 PNG sem transparência para iOS) para:
  - Android: `android/app/src/main/res/mipmap-*/ic_launcher.png`
  - iOS: `ios/NaPontaDaLingua/Images.xcassets/AppIcon.appiconset/`

## 2. Android (Google Play Store)
- [ ] Configurar `applicationId` único em `android/app/build.gradle` (ex.: `com.npdl.gameparty`).
- [ ] Gerar keystore de upload (`keytool -genkeypair ...`) e configurar `signingConfigs.release` em `android/app/build.gradle` (sem commitar senhas).
- [ ] Gerar AAB de produção: `cd android && ./gradlew bundleRelease`.
- [ ] Testar APK/AAB em aparelho físico (modo avião/offline, rotação de turnos, som e vibração).
- [ ] Preencher ficha na Play Console: 100% offline, sem coleta de dados, sem anúncios, classificação livre.

## 3. iOS (Apple App Store)
- [ ] No macOS, instalar pods: `cd ios && pod install`.
- [ ] Definir `Bundle Identifier`, `Display Name` ("Na Ponta da Língua") e `Deployment Target` no Xcode.
- [ ] Adicionar `assets/sounds/*.wav` ao target **Copy Bundle Resources** no Xcode.
- [ ] Gerar Archive (`Product > Archive`) e enviar para TestFlight / App Store Connect.
- [ ] Preencher App Privacy: "Data Not Collected".

