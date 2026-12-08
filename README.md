# NOT YOUR VIBE MUSIC

**NOT YOUR VIBE MUSIC** нь Android утсанд зориулсан офлайн хөгжим тоглуулагч юм. Spotify-ийн харанхуй интерфэйсээс санаа авсан загвартай бөгөөд утсанд байгаа эсвэл хэрэглэгч өөрөө сонгосон аудио файлыг тоглуулна. Хөгжим татах, стрийминг үйлчилгээ энэ аппд байхгүй.

## Боломжууд

- Android төхөөрөмжийн аудио сангаас дуу хайж, локал сан үүсгэх
- Файл сонгогчоор аудио импортолж, аппын баримтын хавтаст хадгалах
- Нэг shared player-аар тоглуулах/түр зогсоох, өмнөх/дараагийн дуу, байрлал шилжүүлэх болон дарааллыг удирдах
- Дууг хайх, дуртайдаа хадгалах, playlist үүсгэх, дуу нэмэх/хасах
- Home, Search, Library, Now Playing, mini-player, lock-screen болон background playback
- NOT YOUR VIBE MUSIC launcher, adaptive icon, monochrome icon, splash дэлгэцийн брэнд

Дууны нэр, артистын эхний танилт файлын нэрээр хийгдэнэ. `Artist - Title.ext` хэлбэрийн нэрийг уншина. Favorites, playlist, импортын жагсаалтыг төхөөрөмж дээр AsyncStorage-д хадгална.

## Хөгжүүлэлт

```bash
pnpm install
pnpm check
pnpm lint
pnpm test
pnpm dev
```

`pnpm dev` нь API-г `3000`, Metro web preview-г `8081` портоор асаана. Android дээр ажиллуулахын тулд Expo runtime болон Android төхөөрөмж эсвэл emulator ашиглана. Бэлэн APK/AAB-г Manus төслийн Dashboard дахь Android native build урсгалаар үүсгэнэ. Энэ repository нь аппын эх код юм.

## Технологи

Expo SDK 58 · Expo Router · React Native · TypeScript · `expo-audio` · `expo-media-library` · `expo-document-picker` · AsyncStorage
