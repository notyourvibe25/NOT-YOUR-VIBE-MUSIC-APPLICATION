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

Release APK ဖိုင်သည် `android/app/build/outputs/apk/release/app-release.apk` တွင် ထွက်လာမည်။ Android SDK platform နှင့် build tools များကိုလည်း တပ်ဆင်ထားရန် လိုအပ်သည်။ Linux ARM64 စက်တွင် Hermes compiler မရှိပါက `android/gradle.properties` ဖိုင်ထဲရှိ `hermesEnabled=true` ကို `false` သို့ ပြောင်းပြီး JSC engine ဖြင့် ပြန်တည်ဆောက်ပါ။

Development APK ထုတ်ရန် `./gradlew assembleDebug` ကို အသုံးပြုပါ။ Debug APK သည် Metro development server နှင့် ချိတ်ဆက်၍ app code ကို ဖတ်သောကြောင့် standalone install ဖိုင်မဟုတ်ပါ။

Galaxy A07 တွင် install လုပ်ရန် release APK ကို ဖုန်းထဲသို့ ကူးပြီး ဖွင့်ပါ။ Android က ခွင့်ပြုချက်တောင်းလျှင် APK ဖွင့်ရန် အသုံးပြုသည့် app ကို install ခွင့်ပြုပါ။
