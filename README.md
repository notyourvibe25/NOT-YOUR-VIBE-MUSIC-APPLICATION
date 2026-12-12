# NOT YOUR VIBE MUSIC

**NOT YOUR VIBE MUSIC** သည် Android ဖုန်းထဲရှိ တေးသီချင်းများကို အင်တာနက်မလိုဘဲ ဖွင့်ပေးသော app ဖြစ်သည်။ အကောင့်ဝင်ရန်၊ backend သုံးရန်၊ subscription ပေးရန် မလိုပါ။ App သည် တေးဖိုင်များကို server သို့ မတင်ပါ။ Repository ထဲရှိ `server/` ဖိုင်များသည် မူလ project scaffold မှ ကျန်ခဲ့ပြီး ဤ music app က မသုံးပါ။

## လက်ရှိအသုံးပြုနိုင်သော အင်္ဂါရပ်များ

- Home, Search, Library, mini-player နှင့် Now Playing မျက်နှာပြင်များကို မှောင်သောအရောင်အသွင်အပြင်ဖြင့် ပြင်ဆင်ထားသည်။
- Android MediaStore မှ တေးဖိုင်များကို စာမျက်နှာလိုက် ဖတ်သည်။ တစ်ကြိမ်လျှင် ဖိုင် ၂၀၀ စီဖတ်ပြီး ၅၀၀ ပုဒ်တွင် မရပ်ပါ။ ထပ်နေသောဖိုင်များကို ဖယ်ရှားပြီး Library ကို ပြန်စစ်နိုင်သည်။
- Android system file picker မှ အသံဖိုင်ရွေးသွင်းနိုင်သည်။ ရွေးသွင်းထားသောဖိုင်ကို app ၏ သီးသန့်သိုလှောင်ရာသို့ ကူးထားသည်။
- ဖုန်းထဲရှိသီချင်းများကို ရှာနိုင်ပြီး ရှာဖွေမှုမှတ်တမ်းကို သိမ်းနိုင်သည်။ Favorites နှင့် playlist များကို ဖန်တီး၊ အမည်ပြောင်း၊ ဖျက်နိုင်သည်။ Playlist ထဲသို့ သီချင်းထည့်ခြင်းနှင့် ဖယ်ရှားခြင်းလည်း လုပ်နိုင်သည်။
- သီချင်းတစ်ပုဒ်ကို queue ထဲထည့်နိုင်သည်။ Shuffle နှင့် Repeat Off, All, One ကို အသုံးပြုနိုင်သည်။
- သီချင်းကို သတ်မှတ်ထားသောအချိန်ထိ အမှန်တကယ်ဖွင့်ပြီးမှ listening history နှင့် play count ကို မှတ်တမ်းတင်သည်။ Home တွင် မကြာသေးမီကဖွင့်ထားသောနှင့် အများဆုံးဖွင့်ထားသောသီချင်းများကို ပြသည်။
- Android package ID သည် `com.notyourvibe.music` ဖြစ်ပြီး ဖုန်း၏ app အမည်မှာ `NOT YOUR VIBE MUSIC` ဖြစ်သည်။
- Expo Audio ၏ နောက်ခံဖွင့်ခြင်းနှင့် lock-screen media session ဆိုင်ရာ ရွေးချယ်မှုများကို ဖွင့်ထားသည်။ Galaxy A07 ပေါ်တွင် စမ်းသပ်ထားခြင်းမရှိသေးပါ။

## Offline player အဆင့်မြှင့်မှုနှင့် metadata ကန့်သတ်ချက်များ

Expo Media Library scanner က URI, ဖိုင်အမည်၊ ကြာချိန်နှင့် ထည့်သွင်းသည့်ရက်စွဲကို ပေးသည်။ Android အတွက် ထပ်ထည့်ထားသော local native module က `MediaMetadataRetriever` ဖြင့် စက်ကဖတ်နိုင်သည့် embedded Title, Artist, Album, Album Artist, Genre, Track Number, Year နှင့် artwork ကို ရယူရန်ကြိုးစားသည်။ Format/device အားလုံးတွင် ရမည်ဟု အာမမခံပါ; မရသောတန်ဖိုးအတွက် filename သို့မဟုတ် unknown fallback ကိုသာ သုံးသည်။ Artwork ကို app cache ထဲတွင်သာ သိမ်းပြီး မူရင်း audio file ကို မပြင်၊ network သို့မပို့ပါ။ App-local metadata edit သည် embedded တန်ဖိုးထက် ဦးစားပေးပြီး app ထဲတွင်သာ သိမ်းသည်။

- Now Playing တွင် ကိုယ်တိုင်ရွေးသွင်းထားသော `.lrc` timed lyrics သို့မဟုတ် plain-text lyrics ကို offline ပြနိုင်သည်။ LRC timestamp နှင့် playback time အလိုက် လက်ရှိစာကြောင်းကို ရွေးပြီး sync offset ပြင်နိုင်သည်။ Embedded lyrics ဖတ်ခြင်းနှင့် filename အလိုက် `.lrc` ကို အလိုအလျောက် တွဲဖက်ခြင်း မပါဝင်သေးပါ။
- Library မှ playlist များကို Android system folder picker ဖြင့် `.json` အဖြစ် export လုပ်ပြီး system document picker ဖြင့် restore လုပ်နိုင်သည်။ Backup တွင် track reference/metadata သာပါဝင်ပြီး အသံဖိုင် bytes မပါ၊ cloud သို့ upload မလုပ်ပါ။ Restore သည် local ID/URI, filename, title/artist/album အလိုက် match လုပ်ကာ မတွေ့သော track reference များကို playlist ထဲတွင် သီးခြားပြသည်။
- Smart Shuffle, Local Discover နှင့် Daily Mix သည် လက်ရှိ local-time period အတွက် သိမ်းထားသော mood နှင့် favorites, history, play count, like/Not For Me feedback ကို အသုံးပြုသည်။ Discover သည် မကြာခဏမဖွင့်သည့် track များ၊ Daily Mix သည် familiar/favorite track များကို ပိုဦးစားပေးသည်။ Cloud AI မသုံးပါ။
- Track details တွင် ရရှိနိုင်သော format, file size, duration နှင့် provider က ဖော်ပြသည့် folder/path ကို ပြသည်။ Bitrate, sample rate, channels မရသေးပါ; Android tag reader ကို ထည့်ထားသော်လည်း physical device ပေါ်တွင် မစမ်းသပ်ရသေးပါ။
- Library ၏ Browse တွင် Artists, Albums, Folders, Genres, Recently played နှင့် Most played စာရင်းများကို ပြသည်။ Embedded value ရရှိလျှင် အသုံးပြုပြီး app-local edit ကို ဦးစားပေးသည်; မရှိသော metadata ကို မခန့်မှန်းပါ။ Android MediaStore content URI တွင် folder path မရလျှင် ထိုကန့်သတ်ချက်ကို ပြသည်။
- Android embedded metadata/artwork reader ကို APK build ထဲတွင် compile လုပ်ပြီးဖြစ်သည်။ Physical Android စက်ပေါ်တွင် စမ်းသပ်မှု မလုပ်ရသေးပါ။ iOS/Web native reader မပါဝင်ပါ။ Sleep timer/fade, playback session နှင့်ချိတ်သော native equalizer/effects, Android launcher AppWidget, true crossfade/gapless နှင့် Android Auto **မပါသေးပါ**။ မပြီးသေးသော native function အတွက် fake control မထည့်ထားပါ။

Background/lock-screen audio သည် Expo Audio configuration အပေါ် မူတည်သည်။ Galaxy A07 သို့မဟုတ် အခြား physical Android စက်ပေါ်တွင် notification, lock screen, phone-call audio focus, Bluetooth/wired controls, battery saver သို့မဟုတ် Android 8–17 compatibility ကို မစမ်းသပ်ရသေးပါ။ အရင်က ဖော်ပြခဲ့သော startup crash ၏ root cause ကို logcat/device မရှိသဖြင့် မသတ်မှတ်နိုင်ပါ။ အသံ format ပံ့ပိုးမှုသည် စက်နှင့် Expo Audio decoder ပေါ် မူတည်သည်။

## စစ်ဆေးခြင်းနှင့် Android APK တည်ဆောက်ခြင်း

Node.js, pnpm, JDK 21 နှင့် Android SDK တပ်ဆင်ထားသော ကွန်ပျူတာတွင် project ဖိုင်တွဲမှ အောက်ပါစစ်ဆေးမှုများကို လုပ်ဆောင်ပါ:

```bash
pnpm install --frozen-lockfile
pnpm check
pnpm lint
pnpm test
```

Expo source မှ Android native project ကို ဖန်တီးပြီး JavaScript bundle ပါဝင်သည့် standalone release APK ကို အောက်ပါ command များဖြင့် တည်ဆောက်နိုင်သည်:

```bash
pnpm exec expo prebuild --platform android
cd android
./gradlew assembleRelease
```

Release APK ဖိုင်သည် `android/app/build/outputs/apk/release/app-release.apk` တွင် ထွက်လာမည်။ Android SDK platform, build tools, NDK နှင့် JDK 21 လိုအပ်သည်။ GitHub Actions မှရသော APK သည် standalone ဖြစ်ပြီး JS bundle ကို အတွင်းတွင် ထည့်သွင်းထားသည်။ လက်ရှိ Gradle စီစဉ်မှုသည် release variant ကို debug keystore ဖြင့် လက်မှတ်ထိုးထားသောကြောင့် စမ်းသပ်သွင်းသုံးရန်သာ ဖြစ်သည်။ Play Store နှင့် production ဖြန့်ချိမှုအတွက် private release keystore မသတ်မှတ်ထားပါ။ Linux ARM64 တွင် Hermes compiler သည် x86-64 binary ဖြစ်သောကြောင့် x86-64 Linux ပတ်ဝန်းကျင်ကို သုံးပါ။ Hermes ကို ပိတ်ခြင်းသည် JSC fallback ကို သုံးနိုင်မည်ဟု အာမခံထားခြင်း မဟုတ်ပါ။

Development APK ထုတ်ရန် `./gradlew assembleDebug` ကို အသုံးပြုပါ။ Debug APK သည် Metro development server နှင့် ချိတ်ဆက်၍ app code ကို ဖတ်သောကြောင့် standalone install ဖိုင်မဟုတ်ပါ။

Galaxy A07 တွင် install လုပ်ရန် release APK ကို ဖုန်းထဲသို့ ကူးပြီး ဖွင့်ပါ။ Android က ခွင့်ပြုချက်တောင်းလျှင် APK ဖွင့်ရန် အသုံးပြုသည့် app ကို install ခွင့်ပြုပါ။

## Android compatibility နှင့် ခွင့်ပြုချက်များ

Android `minSdkVersion` သည် API 26 (Android 8.0)၊ `targetSdkVersion` သည် API 36၊ `compileSdkVersion` သည် API 37 ဖြစ်သည်။ Build အောင်မြင်ခြင်းသည် Android 8–17 စက်များပေါ်တွင် runtime စမ်းသပ်ပြီးကြောင်း မဆိုလိုပါ။ Android 13 နှင့်အထက်တွင် media နှင့် notification ခွင့်ပြုချက်များကို Android/Expo API များဖြင့် ကိုင်တွယ်ထားသည်။ Galaxy A07 အပါအဝင် Android 8–17 နှင့် Samsung/Xiaomi/OPPO စက်များတွင် playback၊ foreground service၊ lock screen နှင့် permission flow များကို မစမ်းသပ်ရသေးပါ။ ထုတ်လုပ်သူ၏ battery saver သည် နောက်ခံတေးဖွင့်မှုကို ရပ်တန့်စေနိုင်သည်။

## Native home-screen widget အခြေအနေ

ဤ version တွင် Android launcher ၏ Widgets menu မှ install လုပ်နိုင်သော native AppWidget **မပါဝင်သေးပါ**။ App အတွင်းရှိ mini-player သည် launcher widget မဟုတ်ပါ။ Native widget ကို တည်ဆောက်ပြီး အမှန်တကယ် playback session နှင့်ချိတ်ဆက် စမ်းသပ်ခြင်းမပြီးသေးပါ။

## စစ်ဆေးမှုရလဒ်

2026-12-10 ရက်တွင် GitHub Actions run [#48373184839](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48373184839) အောင်မြင်ခဲ့သည်။ `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint`, `pnpm test`, Expo prebuild, React Native autolinking metadata ဖန်တီးခြင်းနှင့် `assembleRelease` အဆင့်များပြီးဆုံးခဲ့သည်။ စမ်းသပ်မှု 28 ခုအောင်မြင်ပြီး 1 ခု skip ဖြစ်ခဲ့သည်။ APK အရွယ်အစား 55,981,216 bytes; package ID `com.notyourvibe.music`, app label `NOT YOUR VIBE MUSIC`, min SDK 26, target SDK 36 နှင့် compile SDK 37 ဖြစ်သည်။ APK signature စစ်ဆေးမှုအောင်မြင်ပြီး debug keystore သုံးထားသည်။ GitHub runner တွင် Android API 37 package ၏ directory name ကို Gradle မျှော်လင့်သည့်ပုံစံနှင့် ကိုက်ညီစေရန် symbolic link ဖန်တီးခဲ့သည်။

Startup crash ၏ အကြောင်းရင်းအတိအကျကို မသိရသေးပါ။ Runtime logcat နှင့် physical Android device ပေါ်တွင် ဖွင့်စမ်းသပ်ထားသော အထောက်အထားမရှိပါ။ Crash ပြေလည်သွားပြီဟု မဆိုနိုင်ပါ။ Android 8–17 နှင့် ထုတ်လုပ်သူအလိုက် battery, notification, background behavior များကိုလည်း မစစ်ဆေးရသေးပါ။

GitHub Actions ရှိ **Android release APK** workflow ကို `workflow_dispatch` ဖြင့် ကိုယ်တိုင်စတင်နိုင်သည်။ လက်ရှိ source အတွက် အောင်မြင်သော run [#49023891949](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/49023891949) ၏ artifact [ID 16638219166](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/49023891949/artifacts/16638219166) ကို `NOT-YOUR-VIBE-MUSIC-release-APK` အမည်ဖြင့် download လုပ်နိုင်သည်။ Artifact သက်တမ်းကုန်မည့်ရက်မှာ 2027-01-11 UTC ဖြစ်သည်။


## Feature branch — local-time recommendations, queue နှင့် offline upgrade (2026-12-12)

`feat/local-time-recommendations` သည် မူလ app, package ID `com.notyourvibe.music` နှင့် Burmese စာတမ်းများကို ထိန်းသိမ်းထားသည်။ Home ရှိ **YOUR VIBE RIGHT NOW** သည် device local time/period နှင့် user-selected local mood ကိုသုံးကာ စက်ပေါ်ရှိ playable tracks ကိုပဲ rule-based အကြံပြုသည်။ Favorites, listening history, play count နှင့် Like/Not For Me feedback ကို အသုံးပြုပြီး cloud AI/API မသုံးပါ။ Playlist, queue, repeat/shuffle၊ listening history/play count ကို local storage ထဲတွင် ထိန်းသိမ်းထားသည်။

Offline upgrade တွင် local lyrics import/display/sync offset, app-local metadata editor, ရရှိနိုင်သော track details, playlist JSON backup/restore, Smart Shuffle, local Discover/Daily Mix, Library browse နှင့် Android embedded metadata bridge source ကို ထည့်သွင်းထားသည်။ `tests/advanced-offline.test.ts` တွင် embedded metadata fallback နှင့် app-local override priority ကိုလည်း စစ်ထားသည်။

လက်ရှိ source commit သည် `44ce5721c3f43f5a47482e28c61d73fdfabf7c77` ဖြစ်သည်။ `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint` (lint error မရှိ), `pnpm test` (68 passed, 1 skipped), Expo install check, Expo Doctor (20/20), Android clean prebuild နှင့် autolinking စစ်ဆေးမှုများအောင်မြင်သည်။ Sandbox တွင် Android SDK မရှိသော်လည်း GitHub Actions run #49023891949 က Kotlin/Gradle compilation နှင့် standalone APK build ကိုအောင်မြင်စွာပြီးစီးခဲ့သည်။

Run #48852019393 မှရသော `app-release.apk` သည် 56,100,264 bytes (53.5 MiB) ရှိပြီး `assets/index.android.bundle` JavaScript bundle ပါဝင်သည်။ APK binary manifest မှ package ID `com.notyourvibe.music`, app label `NOT YOUR VIBE MUSIC`, min SDK 26, target SDK 36 ကိုစစ်ဆေးအတည်ပြုခဲ့သည်။ Android Build Tools 37 `apksigner` ဖြင့် signature စစ်ရာ v2 scheme အောင်မြင်ပြီး signer သည် debug certificate (`CN=Android Debug`, certificate SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`) ဖြစ်သည်; v1/v3/v4 scheme များကို အသုံးမပြုထားပါ။ APK SHA-256 သည် `3a254503404fa6048fb871b970a5dbf6e0d67bca23a0d70b52dc5a44073cda8f` ဖြစ်သည်။ ဤသည် standalone test APK ဖြစ်ပြီး Play Store/prod release key မဟုတ်ပါ။

ဤ branch သည် `main` မဟုတ်ပါ၊ မပေါင်းရသေးပါ။ APK ကို physical Android စက်ပေါ် install လုပ်စမ်းသပ်ခြင်း မရှိသေးပါ။ Galaxy A07 သို့မဟုတ် အခြားစက်ပေါ် runtime, background audio နှင့် startup crash root cause ကို logcat/device evidence မရှိဘဲ အတည်ပြုမထားပါ။

လက်ရှိ APK `app-release.apk` သည် 56,122,368 bytes (53.522 MiB) ရှိပြီး `assets/index.android.bundle` ပါဝင်သည်။ APK manifest မှ package ID `com.notyourvibe.music`, app label `NOT YOUR VIBE MUSIC`, min SDK 26, target SDK 36 နှင့် compile SDK 37 ကို စစ်ဆေးအတည်ပြုခဲ့သည်။ Android Build Tools 37 `apksigner` ဖြင့် signature စစ်ရာ v2 scheme အောင်မြင်ပြီး v1/v3/v4 scheme များမပါဝင်ပါ။ Signer သည် debug certificate (`CN=Android Debug`, SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`) ဖြစ်သည်။ APK SHA-256: `6be41b78b633ed280e2e4dfb4a21d5e0107d6f584161fd9bec239b58f3646f57`.
