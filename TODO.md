# ပေးပို့စစ်ဆေးစာရင်း

## 1. စက်တွင်းသီချင်းစာရင်းနှင့် ဖိုင်ထည့်သွင်းခြင်း
- [x] **ဒေသခံအသံဖိုင်များကို စာရင်းထဲထည့်ခြင်း။** Android တွင် audio permission တောင်းပြီး ခွင့်ပြုပါက စက်၏ audio library မှ URI၊ filename နှင့် ကြာချိန်ကို ရယူသည်။ Permission မရခြင်း၊ စာရင်းဗလာဖြစ်ခြင်း သို့မဟုတ် ဖတ်မရခြင်းကို ရှင်းလင်းစွာပြသည်။ File picker မှတစ်ဆင့် ရွေးထားသော audio ကို app ၏ local document folder ထဲသို့ ကူးပြီး library ထဲထည့်သည်။

## 2. Music UI နှင့် offline player
- [x] **NOT YOUR VIBE MUSIC Android UI.** Spotify မှ လှုံ့ဆော်ထားသော dark style၊ Home/Search/Library navigation၊ track list၊ artwork fallback၊ mini-player နှင့် Now Playing screen ပါဝင်သည်။
- [x] **စက်တွင်း offline playback.** ဖုန်းထဲရှိသီချင်း သို့မဟုတ် အသုံးပြုသူထည့်သွင်းထားသော audio ကို play/pause, previous/next, progress/seek နှင့် queue ဖြင့်ထိန်းချုပ်သည်။ Background/lock-screen playback configuration ပါဝင်သည်။

## 3. ရှာဖွေခြင်း၊ queue၊ favorites နှင့် playlist
- [x] **ဒေသခံသီချင်းရှာဖွေခြင်း။** Title, artist, album စာသားအလိုက် စစ်ထုတ်ပြီး ရလဒ်မရှိပါက empty state ပြသည်။
- [x] **Playback queue.** လက်ရှိ queue ထဲထည့်ခြင်း၊ ကြည့်ခြင်း၊ track ရွေးခြင်းနှင့် နောက်သီချင်းဖွင့်ခြင်း ပြုလုပ်နိုင်သည်။
- [x] **Favorites.** Favorite ထည့်/ဖြုတ်ပြီး အခြေအနေကိုစက်တွင်သိမ်းကာ Library တွင်ပြသည်။
- [x] **Playlists.** အမည်ပေးဖန်တီးခြင်း၊ track ထည့်/ဖြုတ်ခြင်း၊ စက်တွင်သိမ်းခြင်းနှင့် playlist မှဖွင့်ခြင်း ပြုလုပ်နိုင်သည်။

## 4. အမှတ်တံဆိပ်နှင့် source ပေးပို့ခြင်း
- [x] **Android launcher branding.** NOT YOUR VIBE MUSIC အတွက် custom icon, adaptive foreground/background, monochrome icon နှင့် splash asset များသတ်မှတ်ထားသည်။
- [x] **GitHub source.** Manus-managed canonical origin ကိုမပြောင်းဘဲ အသုံးပြုသူပေးထားသော `notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION` repository ၏ main branch သို့ ယခင်က source push လုပ်ခဲ့သည်။ ယခုအလုပ်ကို သီးခြား feature branch တွင်ဆက်လုပ်နေသည်။

## 5. စက်၏ဒေသစံတော်ချိန်အလိုက် အကြံပြုချက်များ
- [x] **YOUR VIBE RIGHT NOW နှင့် local time period.** ဖုန်း၏ local timezone/time ကိုသုံး၍ Early Morning 05:00–08:59, Morning 09:00–11:59, Afternoon 12:00–16:59, Evening 17:00–19:59, Night 20:00–23:59 နှင့် Late Night 00:00–04:59 ကိုပြောင်းလဲဖော်ပြသည်။ Current time, period, ပြင်ဆင်၍စက်တွင်သာသိမ်းထားသော mood, playable local tracks, Play, Shuffle Play, Save as Playlist နှင့် Refresh Suggestions ပါဝင်သည်။
- [x] **Local recommendation, fallback နှင့် playlist.** စက်တွင်ဖွင့်နိုင်သော tracks များကိုသာ rule-based ranking လုပ်ကာ favorites, listening history, play count နှင့် user like/dislike feedback ကိုအသုံးပြုသည်။ Refresh သည် မကြာသေးမီကပြထားသော tracks များကို ပြန်ရွေးမိခြင်းလျှော့ရန် ကြိုးစားသည်; စာကြည့်တိုက်ဗလာ/သေးငယ်ပါက ရှင်းလင်းသော fallback ပြသည်။ Cloud AI/API မသုံးပါ။ Playlist ကိုစက်တွင်သိမ်းပြီး Library မှ edit/rename/delete လုပ်နိုင်သည်။

## 6. Queue နှင့် listening history
- [x] **ပြင်ဆင်နိုင်ပြီး စက်တွင်သိမ်းသည့် queue.** Add to Queue, Play Next, remove, reorder နှင့် clear လုပ်နိုင်သည်။ Queue, current index, shuffle နှင့် repeat state ကိုစက်တွင်သိမ်းသည်။
- [x] **Listening history/play count.** Playback threshold ပြည့်မှ timestamped history နှင့် play count ကိုမှတ်တမ်းတင်သည်; seek လုပ်ရုံဖြင့် play ဟုမမှတ်ပါ။ Branch မှရရှိထားသော recent-ID နှင့် recent-search history များကို ဆက်လက်ထိန်းသိမ်းသည်။

## 7. Offline player အဆင့်မြှင့်မှု
- [x] **Local lyrics/LRC.** Now Playing မှ `.lrc` သို့မဟုတ် plain-text lyrics ကို system picker ဖြင့် import လုပ်ကာ app ထဲတွင်သိမ်းပြီး LRC timing အလိုက် လက်ရှိစာကြောင်းနှင့် sync offset ကိုပြသည်။ Filename အလိုက် sidecar အလိုအလျောက်ရှာခြင်းနှင့် embedded lyrics ဖတ်ခြင်း မပါသေးပါ။
- [x] **Track details နှင့် app-local metadata editor.** ရရှိနိုင်သော format, size, duration နှင့် provider ဖော်ပြသော path/folder ကိုပြသည်။ Android local native module သည် စက်ကဖတ်နိုင်သော embedded tags/artwork ကိုထုတ်ယူရန်ကြိုးစားပြီး cover ကို app cache ထဲတွင်သိမ်းသည်။ App-local override သည် embedded metadata ထက်ဦးစားပေးသည်။ Bitrate/sample rate/channels မရသေးပါ; native build/device စမ်းသပ်မှုလိုအပ်သည်။
- [x] **Local playlist JSON backup/restore.** Android system folder/document picker ကိုအသုံးပြုသည်။ Audio bytes သို့မဟုတ် device URI/path များကို backup ထဲမထည့်ပါ။ Import size ကိုကြိုတင်စစ်၊ malformed reference များကိုစစ်ဆေးပြီး မတွေ့သော tracks များကိုပြသည်။
- [x] **Smart Shuffle/Local Discover/Daily Mix.** Local mood, play history, favorites, play counts နှင့် Like/Not For Me feedback ကိုအသုံးပြုသည်။ Discover သည် မကြာခဏမဖွင့်ထားသော local tracks ကို၊ Daily Mix သည် familiar/favorite tracks ကို ပိုဦးစားပေးသည်။ Cloud AI/API မသုံးပါ။
- [x] **Track list အပိုင်းလိုက်ဖော်ပြခြင်း။** Library တွင် တစ်ကြိမ်လျှင် 100 rows ပြပြီး Show more ဖြင့်နောက်ထပ်ထည့်နိုင်သည်။
- [x] **Local Library browse.** Artists, Albums, Folders, Genres, Recently played နှင့် Most played ကိုကြည့်နိုင်သည်။ ရရှိသော embedded metadata နှင့် app-local edits ကိုသုံးပြီး မသိသော artist/album/genre ကိုမခန့်မှန်းပါ။ Android MediaStore URI က folder path မပေးလျှင် unavailable ဟုဖော်ပြသည်။

## 8. စစ်ဆေးမှုနှင့် APK ပေးပို့ခြင်း
- [x] **လက်ရှိ source ၏ automated checks.** `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint`, `pnpm test` (68 passed, 1 skipped), `npx expo install --check`, `npx expo-doctor@latest` (20/20) အောင်မြင်သည်။ Lint error မရှိပါ; module-format နှင့် pnpm configuration warning များသာ ထွက်ခဲ့သည်။
- [x] **Android prebuild/autolinking.** `pnpm exec expo prebuild --platform android --no-install --clean` အောင်မြင်သည်။ Expo autolinking resolver က `local-audio-metadata` ကိုတွေ့သည်။ ဤရလဒ်သည် Kotlin/Gradle native compilation သို့မဟုတ် APK build လုပ်ပြီးပြီဟု မဆိုလိုပါ။
- [x] **ယခင်ကအတည်ပြုထားသော feature-branch APK.** GitHub Actions [run #48852019393](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48852019393), source commit `ba049f1a269356fb641e0110b9e738bb1599c8a8`, artifact [ID 16560256600](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48852019393/artifacts/16560256600). APK 56,100,264 bytes (53.5 MiB), JavaScript bundle ပါဝင်သည်; package `com.notyourvibe.music`, label `NOT YOUR VIBE MUSIC`. Android Build Tools 37 apksigner က v2 signature ကိုစစ်အောင်မြင်ခဲ့သည်; debug certificate ဖြစ်ပြီး Play Store/production signing key မဟုတ်ပါ။ SHA-256: `3a254503404fa6048fb871b970a5dbf6e0d67bca23a0d70b52dc5a44073cda8f`. **ဤ APK တွင် ယခု Library browse နှင့် embedded metadata ပြောင်းလဲမှုများ မပါဝင်ပါ။**
- [x] **လက်ရှိ source အတွက် standalone APK.** GitHub Actions [run #49023891949](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/49023891949), source commit `44ce5721c3f43f5a47482e28c61d73fdfabf7c77`, artifact [ID 16638219166](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/49023891949/artifacts/16638219166). APK 56,122,368 bytes (53.522 MiB), `assets/index.android.bundle` ပါဝင်သည်။ Package `com.notyourvibe.music`, label `NOT YOUR VIBE MUSIC`, min/target/compile SDK 26/36/37. Android Build Tools 37 `apksigner` တွင် v2 signature အောင်မြင်ပြီး debug certificate ကို အသုံးပြုထားသည်။ SHA-256: `6be41b78b633ed280e2e4dfb4a21d5e0107d6f584161fd9bec239b58f3646f57`။ **Physical Android device ပေါ် install/runtime မစမ်းသပ်ရသေးပါ။**
- [ ] **Physical Android device install/runtime.** Galaxy A07 သို့မဟုတ် အခြား Android စက်တွင် install, playback, permission, notification/lock-screen စမ်းသပ်ခြင်း မလုပ်ရသေးပါ။ Startup crash အကြောင်းရင်းကို logcat/device evidence မရှိဘဲ မသတ်မှတ်ပါ။

## 9. မပြီးသေးသော Native feature များ
- [ ] **Sleep timer/fade, genuine EQ/effects, launcher AppWidget, crossfade/gapless နှင့် Android Auto.** အမှန်တကယ် playback service/session နှင့်ချိတ်ဆက်ထားသော native implementation နှင့် စက်ပေါ်စမ်းသပ်မှု လိုအပ်သည်။ Fake control မထည့်ပါ။
- [x] **Android embedded metadata/artwork source.** Local Expo native module သည် MediaMetadataRetriever ဖြင့် local content/file URI မှ ဖတ်နိုင်သော tags/artwork ကိုယူပြီး app cache ထဲသိမ်းသည်။ Audio file ကိုမပြင်၊ network သို့မပို့ပါ။ GitHub Actions run #49023891949 တွင် Android APK compile အောင်မြင်သည်။ Physical device စမ်းသပ်မှုလိုအပ်သေးသည်; iOS/Web native extraction မပါ။
