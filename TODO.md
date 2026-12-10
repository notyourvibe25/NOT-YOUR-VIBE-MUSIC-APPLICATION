# Хүргэлтийн шалгах жагсаалт

## 1. Төхөөрөмжийн аудио сан ба импорт
- [x] **Локал аудиог олж сан руу нэмэх.** Android дээр аудио зөвшөөрөл хүснэ; зөвшөөрөл олговол төхөөрөмжийн аудио сангаас дууны URI, файл нэр болон үргэлжлэх хугацааг авна. Зөвшөөрөлгүй, сан хоосон эсвэл аудио санг уншихад алдаа гарсан үед ойлгомжтой төлөв харуулна. File picker-ээр сонгосон аудиог аппын баримтын хавтаст хадгалж, локал санд нэмнэ.

## 2. Хөгжмийн интерфэйс ба офлайн тоглуулагч
- [x] **NOT YOUR VIBE MUSIC Android интерфэйс.** Spotify-оос санаа авсан харанхуй загварт home/search/library навигац, track жагсаалт, artwork fallback, mini-player, Now Playing дэлгэцтэй.
- [x] **Офлайн локал тоглуулалт.** Утасны сан эсвэл хэрэглэгчийн импортолсон аудиог тоглуулж, play/pause, өмнөх/дараагийн дуу, progress/seek болон дарааллыг shared player-аар удирдана. Background/lock-screen playback тохируулсан.

## 3. Хайлт, дараалал, дуртай ба playlist
- [x] **Локал дуу хайх.** Хайлт нь дууны нэр, артист, цомгийн текстээр шүүнэ; илэрцгүй үед хоосон төлөв харуулна.
- [x] **Тоглуулах дараалал.** Track-ийг одоогийн дараалалд нэмэх, дарааллыг харах, track сонгох, дараагийн дуу тоглуулах боломжтой.
- [x] **Дуртай дуу.** Дууг дуртай болгох/болих, төлөвийг төхөөрөмжид хадгалах, Library хэсэгт харуулна.
- [x] **Playlist.** Playlist нэрээр үүсгэж, track нэмэх/хасах, төхөөрөмжид хадгалах, playlist-ээс тоглуулах боломжтой.

## 4. Брэнд ба хүргэлт
- [x] **Android launcher брэнд.** NOT YOUR VIBE MUSIC-ийн custom icon, adaptive foreground/background, monochrome icon болон splash asset-ийг тохируулсан.
- [x] **GitHub-д source хүргэх.** Manus-managed canonical `origin`-ийг хэвээр үлдээн, хэрэглэгчийн `notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION` repository-ийн `main` салбар руу код push хийх.


## 5. ဒေသစံတော်ချိန်အလိုက် local recommendations
- [x] **YOUR VIBE RIGHT NOW နှင့် local period များ။** ဖုန်း၏ local timezone/current time ကိုအသုံးပြု၍ Early Morning 05:00–08:59, Morning 09:00–11:59, Afternoon 12:00–16:59, Evening 17:00–19:59, Night 20:00–23:59 နှင့် Late Night 00:00–04:59 ကိုပြောင်းလဲပြသသည်။ လက်ရှိအချိန်၊ period၊ ပြင်ဆင်နိုင်ပြီး device-local သိမ်းဆည်းသော mood၊ playable local tracks၊ Play၊ Shuffle Play၊ Save as Playlist နှင့် Refresh Suggestions ကို Home တွင်ပြသည်။
- [x] **Local အကြံပြုချက်၊ fallback နှင့် playlist။** စက်တွင်ရှိသော playable tracks များကိုသာ rule-based ranking လုပ်ပြီး favorites၊ listening history၊ play count နှင့် user like/dislike feedback ကိုအသုံးပြုသည်။ Refresh မှာ မကြာသေးမီကပြထားသည့် track များကိုရှောင်ရန်ကြိုးစားပြီး library ဗလာ/သေးငယ်လျှင် ရှင်းလင်းသော fallback ကိုပြသည်။ Cloud AI/API မသုံးပါ။ ဖန်တီးထားသော playlist ကိုစက်တွင်သိမ်းပြီး Library ရှိ playlist editing/rename/delete အင်္ဂါရပ်များနှင့် အသုံးပြုနိုင်သည်။

## 6. Queue နှင့် listening history
- [x] **Editable, locally persisted queue။** Add to Queue၊ Play Next၊ remove၊ reorder နှင့် clear ကို player queue မှလုပ်နိုင်ပြီး queue, current index, shuffle နှင့် repeat state များကို စက်ပေါ်တွင်သိမ်းသည်။
- [x] **Listening history/play count။** Timestamped history နှင့် play count ကို သတ်မှတ်ထားသော playback threshold ရောက်မှတ်တမ်းတင်ပြီး၊ seek လုပ်ရုံဖြင့် play ကို မမှတ်တမ်းတင်ပါ။ External branch ၏ recent-ID history နှင့် recent-search history ကိုဆက်လက်ထိန်းသိမ်းသည်။

## 7. Feature branch စစ်ဆေးမှုနှင့် မပြီးသေးသောအတည်ပြုချက်များ
- [x] **အလိုအလျောက်စစ်ဆေးမှု။** `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint`, `pnpm test` (57 passed, 1 skipped), `npx expo install --check` နှင့် `npx expo-doctor@latest` (20/20) အောင်မြင်သည်။
- [x] **Android native project prebuild။** `pnpm exec expo prebuild --platform android --no-install` အောင်မြင်သည်။
- [ ] **Feature branch APK။** Release APK build၊ APK လက်မှတ်/တပ်ဆင်နိုင်မှုနှင့် APK ကိုဖုန်းတွင် install/run စမ်းသပ်ခြင်း မလုပ်ရသေးပါ။ README ထဲရှိ historical run #48373184839 သည် ဤ feature branch ၏ build မဟုတ်ပါ။
- [ ] **ကျန်ရှိသော Android/audio features။** Sleep timer/fade, local lyrics/LRC, အမှန်တကယ်အသံသက်ရောက်မှုရှိသော native equalizer, Android launcher AppWidget, embedded metadata/artwork/genre နှင့် artist/album/folder browsing ကို ဆက်လက်လုပ်ရန်လိုသည်။ Galaxy A07 Android 17/One UI 9 အပါအဝင် Android 8–17 စက်များပေါ် runtime compatibility၊ notification/background/audio-focus/headphone/Bluetooth နှင့် low-memory စမ်းသပ်မှု မပြီးသေးပါ။