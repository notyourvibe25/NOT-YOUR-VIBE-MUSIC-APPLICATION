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

## Metadata နှင့် မပါဝင်သေးသော လုပ်ဆောင်ချက်များ

လက်ရှိအသုံးပြုသော Expo Media Library API က အသံဖိုင်၏ URI၊ ဖိုင်အမည်၊ ကြာချိန်နှင့် ထည့်သွင်းခဲ့သည့်ရက်စွဲကို ဖတ်ပေးသည်။ Embedded artist, album, track number, genre နှင့် album artwork tag များကို မဖတ်ပါ။ ဖိုင်အမည်က `Artist - Title.ext` ပုံစံဖြစ်လျှင် artist နှင့် title ကို ခန့်မှန်းထုတ်ယူသည်။ Album အချက်အလက်မရသည့်သီချင်းများကို `Unknown album` ဟုပြသည်။ အဖုံးပုံမရှိသည့်အခါ app ထဲရှိ fallback ပုံကို အသုံးပြုသည်။

Sleep timer၊ lyrics နှင့် `.lrc` ဖိုင်များ၊ အသံအရည်အသွေးညှိစနစ်၊ artist/album/folder အလိုက် သီးခြားကြည့်ရှုခြင်း၊ queue ထဲမှသီချင်းဖယ်ရှားခြင်း၊ အစီအစဉ်ပြောင်းခြင်းနှင့် queue ရှင်းခြင်းတို့ မပါဝင်သေးပါ။ Notification၊ lock screen၊ ဖုန်းခေါ်ဆိုမှုကြောင့် အသံရပ်နားခြင်းနှင့် Bluetooth/ကြိုးတပ်နားကြပ်တို့ကို Galaxy A07 ပေါ်တွင် မစမ်းသပ်ရသေးပါ။ ဖွင့်နိုင်သော အသံဖိုင်အမျိုးအစားများသည် Android စက်၏ အသံဖိုင်ဖတ်စနစ်နှင့် Expo Audio က ပံ့ပိုးသည့်အမျိုးအစားများပေါ် မူတည်သည်။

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

Release APK ဖိုင်သည် `android/app/build/outputs/apk/release/app-release.apk` တွင် ထွက်လာမည်။ Android SDK platform, build tools, NDK болон JDK 21 хэрэгтэй. Linux ARM64 дээр project-ийн Hermes compiler нь x86-64 binary тул x86-64 Linux орчин ашиглана; Hermes-ийг унтраах нь баталгаатай JSC fallback биш.

Development APK ထုတ်ရန် `./gradlew assembleDebug` ကို အသုံးပြုပါ။ Debug APK သည် Metro development server နှင့် ချိတ်ဆက်၍ app code ကို ဖတ်သောကြောင့် standalone install ဖိုင်မဟုတ်ပါ။

Galaxy A07 တွင် install လုပ်ရန် release APK ကို ဖုန်းထဲသို့ ကူးပြီး ဖွင့်ပါ။ Android က ခွင့်ပြုချက်တောင်းလျှင် APK ဖွင့်ရန် အသုံးပြုသည့် app ကို install ခွင့်ပြုပါ။

## Android compatibility နှင့် ခွင့်ပြုချက်များ

Android `minSdkVersion` ကို API 26 (Android 8.0) သတ်မှတ်ထားသည်။ Android 8.0 အောက်တွင် install မလုပ်နိုင်ပါ။ Expo SDK 58 က ထုတ်ပေးသော `targetSdkVersion` ကို အသုံးပြုသည်။ Android 13+ တွင် `READ_MEDIA_AUDIO` နှင့် notification permission များကို Android/Expo API ဖြင့် ကိုင်တွယ်သည်။ Android 14+ foreground-service စည်းမျဉ်းများကို Expo Audio native plugin က သတ်မှတ်ပေးသော်လည်း device ပေါ်တွင် background playback/lock-screen ကို မစမ်းသပ်ရသေးပါ။ API 37 (Android 17) နှင့် စက်ပစ္စည်းများကိုလည်း မစမ်းသပ်ထားပါ။ Samsung, Xiaomi, OPPO နှင့် အခြားထုတ်လုပ်သူများ၏ battery saver က background playback ကို ရပ်တန့်နိုင်ပြီး Settings ထဲတွင် battery optimization ကို ချိန်ညှိရနိုင်သည်။ Core playback သည် brand-specific API မသုံးပါ။

## Native home-screen widget အခြေအနေ

ဤ version တွင် Android launcher ၏ Widgets menu မှ install လုပ်နိုင်သော native AppWidget **မပါဝင်သေးပါ**။ App အတွင်းရှိ mini-player သည် launcher widget မဟုတ်ပါ။ Native widget ကို တည်ဆောက်ပြီး အမှန်တကယ် playback session နှင့်ချိတ်ဆက် စမ်းသပ်ခြင်းမပြီးသေးပါ။

## စစ်ဆေးမှုရလဒ်

2026-12-09-д `pnpm check`, `pnpm lint`, `pnpm test` болон `expo prebuild --platform android --no-install` амжилттай байсан; 28 unit test passed, 1 skipped. Android SDK/NDK болон JDK 21 суулгасны дараа `assembleRelease` JS bundle/native compilation хүртэл хүрсэн боловч ARM64 sandbox дээрх x86-64 Hermes/NDK emulation удааширч APK хүртэл дуусаагүй. Autolinking JSON үүсгэх алхмыг GitHub Actions workflow-д нэмсэн. Workflow хараахан ажиллуулаагүй; APK үүсээгүй. APK runtime, startup crash log/root-cause analysis, Android 8–17 болон OEM device tests хийгдээгүй тул startup crash засагдсан гэж дүгнээгүй.


GitHub Actions дахь **Android release APK** workflow-ийг гараар ажиллуулах эсвэл `main` дахь build-related өөрчлөлтийн дараа ажиллуулна. Амжилттай дуусвал Actions run-ийн Artifacts хэсгээс `NOT-YOUR-VIBE-MUSIC-release-APK` татаж болно. Workflow нь type check, lint, unit tests, Expo prebuild болон standalone release APK build хийнэ.
