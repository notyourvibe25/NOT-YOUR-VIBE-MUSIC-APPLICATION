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

Sleep timer၊ lyrics နှင့် `.lrc` ဖိုင်များ၊ အသံအရည်အသွေးညှိစနစ်နှင့် artist/album/folder အလိုက် သီးခြားကြည့်ရှုခြင်းတို့ မပါဝင်သေးပါ။ Notification၊ lock screen၊ ဖုန်းခေါ်ဆိုမှုကြောင့် အသံရပ်နားခြင်းနှင့် Bluetooth/ကြိုးတပ်နားကြပ်တို့ကို Galaxy A07 ပေါ်တွင် မစမ်းသပ်ရသေးပါ။ ဖွင့်နိုင်သော အသံဖိုင်အမျိုးအစားများသည် Android စက်၏ အသံဖိုင်ဖတ်စနစ်နှင့် Expo Audio က ပံ့ပိုးသည့်အမျိုးအစားများပေါ် မူတည်သည်။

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

2026-12-10-нд GitHub Actions run [#48373184839](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48373184839) амжилттай дууссан။ `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint`, `pnpm test`, Expo prebuild, React Native autolinking metadata үүсгэх болон `assembleRelease` алхмууд бүгд амжилттай. Нийт 28 тест тэнцэж, 1 тест алгасагдсан. APK-ийн хэмжээ 55,981,216 byte; package ID `com.notyourvibe.music`, app label `NOT YOUR VIBE MUSIC`, min SDK 26, target SDK 36, compile SDK 37 байна. APK signature шалгалт тэнцсэн бөгөөд ашигласан гэрчилгээ нь debug keystore-ийнх. GitHub runner дээр API 37 багцыг `android-37.0` нэрээр суулгаж, Gradle-ийн хүлээдэг `android-37` замтай холбох symbolic link үүсгэсэн.

Startup crash-ийн бодит root cause оношлогдоогүй. Runtime logcat болон бодит Android төхөөрөмж дээр нээж туршсан үр дүн байхгүй. Startup crash засагдсан гэж үзэх боломжгүй. Android 8–17 болон үйлдвэрлэгч тус бүрийн battery, notification, background behavior баталгаажаагүй.

GitHub Actions дахь **Android release APK** workflow-ийг гараар ажиллуулах эсвэл `main` салбар дахь build-тэй холбоотой өөрчлөлтийн дараа ажиллуулна. Амжилттай run-ийн Artifacts хэсгээс `NOT-YOUR-VIBE-MUSIC-release-APK` нэртэй файлыг татаж болно. Хамгийн сүүлд шалгасан artifact [#48373184839](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48373184839)-д байна.


## Feature branch — ဒေသစံတော်ချိန်အကြံပြုချက်နှင့် queue update (2026-12-11)

`feat/local-time-recommendations` branch သည် GitHub `main` ၏ မူလလုပ်ဆောင်ချက်များနှင့် Burmese စာတမ်းများကို ထိန်းသိမ်းပြီး အောက်ပါအင်္ဂါရပ်များကို ထည့်သွင်းထားသည်။ ဤ branch သည် `main` မဟုတ်ပါ။

- Home ရှိ **YOUR VIBE RIGHT NOW** သည် ဖုန်း၏ local timezone အချိန်ကို ပြပြီး Early Morning (05:00–08:59), Morning (09:00–11:59), Afternoon (12:00–16:59), Evening (17:00–19:59), Night (20:00–23:59) နှင့် Late Night (00:00–04:59) အလိုက် အကြံပြုသည်။ Mood ကို ကာလတစ်ခုချင်းစီအလိုက် ပြင်ဆင်ပြီး စက်ပေါ်တွင် သိမ်းနိုင်သည်။
- အကြံပြုချက်များသည် စက်တွင် အမှန်တကယ်ရှိသော playable သီချင်းများကိုသာ သုံးပြီး favorite, listening history, play count နှင့် like/dislike feedback ကို အခြေခံသည့် local rule-based ranking ဖြစ်သည်။ Refresh သည် မကြာသေးမီကပြသထားသောသီချင်းများကို ရှောင်ရန် ကြိုးစားသည်။ စာကြည့်တိုက်ဗလာ သို့မဟုတ် သေးငယ်လျှင် fallback စာသားပြသည်။ Cloud AI/API မသုံးပါ။
- အကြံပြုချက်များကို Playlist အဖြစ်သိမ်းနိုင်ပြီး Library မှ သီချင်းများထပ်ထည့်/ဖယ်ရှားခြင်း၊ အမည်ပြောင်းခြင်း၊ ဖျက်ခြင်းနှင့် ဖွင့်ခြင်းတို့ လုပ်နိုင်သည်။ Track menu တွင် Play Next ပါဝင်သည်။
- Queue ကို စက်ပေါ်တွင် သိမ်းထားပြီး track ထည့်ခြင်း၊ နောက်တစ်ပုဒ်အဖြစ်ထားခြင်း၊ ဖယ်ရှားခြင်း၊ အစီအစဉ်ပြောင်းခြင်းနှင့် ရှင်းခြင်းတို့ လုပ်နိုင်သည်။ Timestamp ပါ listening history သည် စတင်ဖွင့်ရုံ သို့မဟုတ် seek လုပ်ရုံကြောင့် မမှတ်တမ်းတင်ဘဲ သတ်မှတ်ထားသော အမှန်တကယ် playback အချိန်ပြည့်မှတ်တမ်းတင်သည်။

ဤ feature branch အတွက် `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint`, `pnpm test` (57 passed, 1 skipped), `npx expo install --check` (dependencies up to date), `npx expo-doctor@latest` (20/20 checks passed) နှင့် `pnpm exec expo prebuild --platform android --no-install` အောင်မြင်ခဲ့သည်။ Expo SDK 58 နှင့် ကိုက်ညီစေရန် package versions၊ lockfile နှင့် config plugins များကို SDK အကြံပြုချက်အတိုင်း ပြင်ဆင်ထားသည်။

APK-ийг ဤ feature branch မှ build လုပ်ခြင်း၊ signature နှင့် installability အတည်ပြုခြင်း မလုပ်ရသေးပါ။ အထက်တွင်ဖော်ပြထားသော historical run [#48373184839](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48373184839) သည် ဤ branch မတိုင်မီရှိ GitHub `main` code ၏ build ဖြစ်ပြီး ဤ branch အတွက် APK မဟုတ်ပါ။ Galaxy A07 သို့မဟုတ် အခြား Android စက်ပေါ်တွင် စမ်းသပ်ထားခြင်းမရှိပါ။
