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

## 7. Local offline-player အဆင့်မြှင့်မှု
- [x] **Local lyrics/LRC.** Now Playing မှ local `.lrc` သို့မဟုတ် plain-text ဖိုင်ကို system picker ဖြင့် import လုပ်ခြင်း၊ app ထဲတွင်သိမ်းခြင်း၊ LRC line time အလိုက် current line ပြခြင်းနှင့် sync offset ပြင်ခြင်း။ Filename sidecar အလိုအလျောက်ရှာခြင်းနှင့် embedded lyrics မပါဝင်သေးပါ။
- [x] **Track details နှင့် app-local metadata editor.** ရရှိနိုင်သော format, size, duration, provider path/folder ကိုသာပြသည်။ Title/Artist/Album/Album Artist/Genre/Track Number/Year overrides သည် app storage ထဲတွင်သာရှိပြီး မူရင်း audio tags မပြင်ပါ။ Bitrate/sample rate/channels/embedded artwork သည် API မှ မရနိုင်ပါ။
- [x] **Local playlist JSON backup/restore.** Android system folder/document picker ကိုသုံးသည်။ Audio file bytes မပါ၊ device URI/path များကို export မလုပ်၊ import size ကို preflight စစ်၊ malformed refs ကို လုံခြုံစွာစစ်ပြီး missing-track reference များကိုပြသည်။
- [x] **Smart Shuffle/Local Discover/Daily Mix.** Local saved period mood, play history, favorites, play counts နှင့် Like/Not For Me feedback ကိုအသုံးပြုသည်။ Discover သည် new/rare local tracks ကိုဦးစားပေးပြီး Daily Mix သည် familiar tracks/favorites ကို ပိုဦးစားပေးသည်။ Cloud AI/API မသုံးပါ။
- [x] **Track-list render batching.** Library တွင် တစ်ကြိမ်လျှင် 100 rows ကိုသာ mount လုပ်ပြီး Show more ဖြင့် batch တိုးနိုင်သည်။

## 8. စစ်ဆေးမှုနှင့် APK handoff
- [x] **လက်ရှိ automated checks.** `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm lint`, `pnpm test` (64 passed, 1 skipped), `npx expo install --check`, `npx expo-doctor@latest` (20/20) အောင်မြင်သည်။ Lint တွင် module-format runtime warning တစ်ခုသာရှိပြီး lint error မရှိပါ။
- [x] **Android prebuild.** `pnpm exec expo prebuild --platform android --no-install` အောင်မြင်သည်။ ဤသည် APK compilation မဟုတ်ပါ။
- [x] **Feature-branch standalone APK.** Source commit `ba049f1a269356fb641e0110b9e738bb1599c8a8` မှ GitHub Actions [run #48852019393](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48852019393) အောင်မြင်ပြီး [artifact ID 16560256600](https://github.com/notyourvibe25/NOT-YOUR-VIBE-MUSIC-APPLICATION/actions/runs/48852019393/artifacts/16560256600) ကို upload လုပ်ထားသည်။ `app-release.apk` သည် 56,100,264 bytes (53.5 MiB) ရှိပြီး JavaScript bundle ပါဝင်သည်။ APK manifest မှ package `com.notyourvibe.music` နှင့် label `NOT YOUR VIBE MUSIC` ကိုအတည်ပြုခဲ့သည်။ Android Build Tools 37 `apksigner` က v2 signature ကို verify လုပ်နိုင်ခဲ့ပြီး signer သည် debug certificate ဖြစ်သည်; production/Play Store key မဟုတ်ပါ။ APK SHA-256: `3a254503404fa6048fb871b970a5dbf6e0d67bca23a0d70b52dc5a44073cda8f`။
- [ ] **Physical-device install/runtime.** Galaxy A07 သို့မဟုတ် အခြား Android စက်တွင် install, playback, permission, notification/lock screen စမ်းသပ်ထားခြင်း မရှိပါ။ Startup crash root cause ကို logcat/device evidence မရှိဘဲ မသတ်မှတ်ပါ။

## 9. Native platform အလုပ်ကျန်
- [ ] **Sleep timer/fade, genuine EQ/effects, launcher AppWidget, crossfade/gapless နှင့် Android Auto.** လက်ရှိ Expo Audio/app architecture က လိုအပ်သည့် native service/session/effect APIs ကို မပေးပါ။ Fake controls မထည့်ထားပါ; native module/config plugin, release build နှင့် device verification လိုအပ်သည်။
- [ ] **Embedded metadata/artwork болон artist/album/folder/genre browser.** Current scanner/API нь эдгээр баганууд/татаж авах замыг expose хийхгүй; зөв мэдээлэлရуулах native metadata scanning болон browsing үргэлжлүүлэх шаардлагатай.
