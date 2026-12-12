# NOT YOUR VIBE MUSIC — ထုတ်ကုန်လိုအပ်ချက်များ

## ထုတ်ကုန်နှင့် ဒေတာကန့်သတ်ချက်များ

- လက်ရှိ Android app အမည် `NOT YOUR VIBE MUSIC` နှင့် package ID `com.notyourvibe.music` ကို ထိန်းသိမ်းပါ။
- App ၏ အသုံးပြုသူမြင်ရသော UI ကို English ဖြင့်ထားပြီး project documentation ကို Burmese ဖြင့်ရေးပါ။
- Music discovery, playback, history, favorites, playlists, lyrics, metadata overrides နှင့် recommendations အားလုံးသည် စက်တွင်သာ၊ offline အနေဖြင့် အလုပ်လုပ်ရမည်။
- Account, subscription, မဖြစ်မနေလိုအပ်သော network access, cloud music, backend-dependent playback, paid API သို့မဟုတ် AI API မထည့်ပါနှင့်။ အသုံးပြုသူ၏ audio file များကို ဘယ်နေရာသို့မျှ upload မလုပ်ပါနှင့်။
- Track, embedded metadata, artwork, path သို့မဟုတ် audio capability များကို မခန့်မှန်းပါနှင့်။ App-local display override နှင့် ဖိုင်ထဲရှိ embedded tags တို့ကို သီးခြားရှင်းပြပါ။
- ရှိပြီးသား app အပြုအမူကို ထိန်းသိမ်းပြီး `feat/local-time-recommendations` branch တွင် ဆက်လုပ်ပါ။ အသုံးပြုသူက သီးခြားခွင့်ပြုချက်မပေးမီ `main` သို့ merge မလုပ်ပါနှင့်။ Force-push မလုပ်ပါနှင့်။

## လက်ရှိ local library အပြုအမူ

- Local library နှင့် listening history မှ Songs, Favorites, Playlists, Recently Played နှင့် Most Played ကိုဖွင့်ကြည့်နိုင်သည်။
- Android scan/import သည် စက်၏ retriever က ပံ့ပိုးသောဖိုင်များမှ embedded title, artist, album, album artist, genre, track number, year နှင့် cover art ကို local native module ဖြင့်ဖတ်ရန် ကြိုးစားသည်။ Tag မရခြင်း သို့မဟုတ် format မပံ့ပိုးခြင်းတွင် filename သို့မဟုတ် unknown fallback ကိုသာပြသည်။ Metadata မတီထွင်ပါနှင့်။ iOS/Web သို့မဟုတ် native module မရနိုင်သည့်အခြေအနေတွင် extraction ကို unavailable ဟုပြပါ။
- App-local correction သည် embedded file tag ထက် ဦးစားပေးပြီး မူရင်း music file ကိုမပြင်ပါ။ ရရှိသော artwork ကို app-private local storage ထဲတွင်သာ cache လုပ်ပါ။
- Artist, Album, Genre နှင့် Folder browse တွင် ရရှိသော embedded value ကိုအသုံးပြုပြီး၊ ထို့နောက် app-local correction ကိုအသုံးပြုပါ။ Unknown artist/album နှင့် မသတ်မှတ်ထားသော genre ကို ရှင်းလင်းစွာပြပြီး ပျောက်နေသော tag ကို မခန့်မှန်းပါနှင့်။
- Folder browse ကို local URI က filesystem path အမှန်ကိုဖော်ပြမှသာ ရနိုင်သည်။ Android MediaStore content URI များတွင် folder path မရနိုင်ပါက ထိုကန့်သတ်ချက်ကိုပြပါ။
- Playlist JSON backup တွင် track reference နှင့် display metadata သာပါဝင်ရမည်။ Audio bytes သို့မဟုတ် device path များမပါရပါ။ Restore လုပ်ပြီး local track မတွေ့ပါက missing track အဖြစ်ဖော်ပြပါ။
- Local lyrics ကို LRC/plain text အဖြစ် import လုပ်ပြီး playback နှင့် sync ပြုလုပ်နိုင်သည်။ Embedded lyrics နှင့် filename အလိုက် sidecar ကို အလိုအလျောက်တွဲခြင်း မရသေးပါ။

## လက်ကျန် native feature အလုပ်များ

- Android embedded metadata module ပါဝင်သော APK ကို GitHub Actions run #49023891949 တွင် compile လုပ်ပြီးဖြစ်သည်။ Physical device ပေါ်တွင်စမ်းသပ်ရန် ကျန်သည်။ File format/provider အားလုံးတွင် ပံ့ပိုးမှုတူညီမည်မဟုတ်ပါ။ Bitrate, sample rate, channel information, embedded lyrics နှင့် iOS/Web metadata extraction တို့ မပံ့ပိုးသေးပါ။
- Android background/lifecycle အခြေအနေများတွင် အလုပ်လုပ်သော sleep timer နှင့် optional fade.
- Playback audio session နှင့်ချိတ်ထားသော device-supported native equalizer နှင့် effects.
- အမှန်တကယ် playback controls/session နှင့်ချိတ်ထားသော native Android launcher AppWidget.
- Queue behavior ကိုမှန်ကန်စွာထိန်းသည့် true crossfade/gapless transition.
- Android Auto media browser/session integration.
- Background notification, lock screen, audio focus နှင့် device lifecycle behavior များကို physical device ပေါ်တွင်စမ်းသပ်ရန် လိုအပ်သည်။ Device/logcat evidence မရှိဘဲ startup crash ဖြေရှင်းပြီးပြီဟု မဆိုပါနှင့်။

မပြီးသေးသော capability များအတွက် control မပြပါနှင့်။ App လုပ်ဆောင်ပုံကို စမ်းသပ်ထားသည့်ရလဒ်နှင့် build စမ်းသပ်မှုရလဒ်ကို သီးခြားမှတ်တမ်းတင်ပါ။ APK build အောင်မြင်ခြင်းသည် device တွင် install လုပ်၍ runtime စမ်းသပ်ပြီးကြောင်း မဆိုလိုပါ။
