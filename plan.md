# NOT YOUR VIBE MUSIC — Android implementation plan

## Бүтээгдэхүүний зорилго ба хүрээ

NOT YOUR VIBE MUSIC нь утсанд хадгалсан аудио файлуудыг интернэтгүй үед сонсох Android хөгжмийн тоглуулагч байна. Spotify-оос санаа авсан сан, хайлт, дараалал, дуртай дуу болон playlist-ийн үндсэн урсгалыг санал болгоно. Лицензтэй streaming каталог, аккаунт, серверийн синк нь энэ эхний хувилбарын хүрээнд орохгүй; зөвхөн хэрэглэгчийн өөрийн/ашиглах эрхтэй локал файлыг нээнэ.

Хэрэглэгчийн баталсан гол боломжууд:
- Төхөөрөмжид хадгалсан аудио файлыг олж, дууны сан болгон харуулах.
- Spotify-оос санаа авсан цэвэрхэн хөгжмийн сангийн интерфэйс.
- Локал audio-г офлайнаар тоглуулах болон үндсэн удирдлагууд.
- Дуу хайх.
- Тоглуулах дарааллыг харах, дуу нэмэх.
- Дуртай дуу хадгалах.
- Playlist үүсгэж, түүнд дуу нэмэх.

## Хэрэгжүүлэлтийн арга

Expo Router / React Native / TypeScript starter-ийг хэвээр хадгална. `expo-media-library`-ээр Android-ийн аудио сангийн зөвшөөрөл авч файлуудыг уншина; `expo-document-picker`-ээр гар аргаар audio импортлох нөөц урсгалтай байна. `expo-audio`-г локал URI дээр тоглуулахад ашиглаж, shared player context-оор тоглуулах төлөв, одоогийн дуу, seek/skip/queue-г tab-уудын хооронд хадгална. Дуртай дуу, үүсгэсэн playlist, playlist-ийн ID-уудыг `AsyncStorage`-т хадгална; дууны сангийн metadata-г төхөөрөмжийн media library-гаас дахин уншина. Файл сонгоход Android-ийн системийн picker-д тулгуурлана.

Интерфэйсийг хөрөг байрлал, нэг гараар ашиглахад тохируулна. Доод tab-ууд: Нүүр, Хайлт, Миний сан. Нүүрэнд greeting/quick filters, локал цуглуулгын хэсэг болон import/permission empty state; Хайлтанд шууд шүүлт; Миний санд дуртай болон playlist-ууд байна. Sticky mini-player болон өргөтгөсөн Now Playing төлөв нь play/pause, өмнөх/дараагийн, progress/seek, favorite, queue-г санал болгоно. Ямар ч sample audio-г бодит хэрэглэгчийн дуу мэт үзүүлэхгүй.

Managed Mobile-ийн каноник Git remote-ийг Manus удирдлагад хэвээр үлдээнэ (native-build хязгаарлалт). Хэрэглэгчийн өгсөн хоосон public GitHub repository-д кодыг тусдаа remote болгон нийлүүлж, `origin`-ийн оронд тохируулахгүй.

## Дизайн

### Сонгосон чиглэл

**Night-drive editorial music player** — хар дэлгэц дээр том, сэтгэл хөдлөлтэй хөгжмийн artwork, цөөн тод үйлдэл бүхий mobile-first тоглуулагч. Баталсан Spotify reference-ийг навигаци ба тоглуулах урсгалын жишиг болгон ашиглах боловч өнгө, logo mark, typography, бичвэрийн ялгарал нь NOT YOUR VIBE-д өөрийн өнгө төрхтэй байна.

- **Гол зарчим:** дуу хамгийн түрүүнд; нэг гараар хүрэхэд эвтэй; офлайн эх сурвалжийг ил тод; төлөвүүдийг цэвэрхэн ялгах.
- **Өнгөний философи:** бараан графит суурь (`#0B0D0F`, surface `#15191B`) нь artwork-ийг тодруулна. Өөрийн signature өнгө болох acid-lime (`#C8F05A`) нь play/favorite/active state-д хэрэглэгдэнэ; гүн ягаан (`#7C6CFF`) нь нэмэлт accent болно. Spotify-ийн лого/яг брэнд өнгийг хуулбарлахгүй.
- **Layout paradigm:** дэлгэцийн нэг баганад урсах editorial sections; нийтлэг ширээний grid бус, өргөн hero/feature card ба хэвтээ мөрүүдийн хослол. Доод tab ба mini-player нь дэлгэцийн доод хэсэгт тогтвортой.
- **Signature elements:** acid-lime soundwave “V” mark; artwork дээрх зөөлөн өнгөний halo; үндсэн CTA-д pill-shaped lime surface.
- **Interaction:** tab/track сонголтууд хурдан; тоглуулах товч шууд мэдрэмжтэй; favorite болон queue өөрчлөлт локал хадгалагдана; permission татгалзсан бол тохиргоонд орох заавар ба Files picker сонголт үлдэнэ.
- **Animation:** богино 160–220ms opacity/scale transition; play/pause-д subtle spring; тасралтгүй декоратив хөдөлгөөн, battery drain үүсгэх эффект хийхгүй.
- **Typography:** native системийн санс-serif; толгой 26–30px bold, section 19–21px semibold, song title 14–16px semibold, metadata 12–13px саарал.
- **Brand essence:** офлайн хөгжмөө өөрийнхөөрөө сонсдог Android хэрэглэгчдэд зориулсан local-first player. Зан чанар: чөлөөтэй, цэгцтэй, шууд.
- **Brand voice:** товч, найрсаг, хэрэглэгчийн хэл дээрх бичвэр. Жишээ: “Өөрийн хөгжмөө нээ.” / “Офлайн байсан ч vibe тасрахгүй.”
- **Wordmark/logo:** бичвэрт найдахгүй, дөрвөн бөөрөнхий equalizer баганаас үүссэн динамик “V” хэлбэртэй цэвэр symbol; launcher дээр нэрийг Android өөрөө харуулна.
- **Signature brand color:** acid-lime `#C8F05A`.

## Гол бүтэц

- `app/(tabs)/_layout.tsx` — Нүүр / Хайлт / Миний сан tab навигаци.
- `app/(tabs)/index.tsx` — Нүүр дэлгэц, дууны хэсгүүд, empty/permission state.
- `app/(tabs)/search.tsx` — локал сангаар шүүх хайлт.
- `app/(tabs)/library.tsx` — дуртай, playlist, бүх дууны сан.
- `app/player.tsx` — бүтэн дэлгэцийн Now Playing ба queue.
- `components/music/` — track row, artwork fallback, mini-player, queue/playlist sheet.
- `lib/music/` — device media scan, import, playback provider, AsyncStorage repository/type.
- `assets/images/` — launcher, splash, Android adaptive болон monochrome mark.
- `app.config.ts` — аппын одоогийн Expo identity-г хадгалж, бренд asset reference/Android audio зөвшөөрөл тохируулах.

## Нэн чухал хязгаарлалт

Mobile preview-ийн web хувилбар нь Android media library-г уншиж чадахгүй. Native Android permission/scan/import үйлдлийг APK/Expo Go дээрх төхөөрөмжийн шалгалт шаардана. Өгөгдөл бүхэлдээ device-local; дуу файлыг өөр төхөөрөмжид синк хийхгүй. Интерфэйс ажиллахгүй үед library хоосон байгааг ойлгомжтой харуулна. Native APK/AAB-г хэрэглэгч Dashboard дээрээс үүсгэнэ.
