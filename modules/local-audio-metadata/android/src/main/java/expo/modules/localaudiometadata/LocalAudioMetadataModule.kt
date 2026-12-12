package expo.modules.localaudiometadata

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.security.MessageDigest

class LocalAudioMetadataModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("LocalAudioMetadata")

    AsyncFunction("readMetadata") Coroutine { uriString: String ->
      val uri = Uri.parse(uriString)
      val retriever = MediaMetadataRetriever()
      try {
        when (uri.scheme) {
          "content" -> retriever.setDataSource(context, uri)
          "file" -> retriever.setDataSource(uri.path ?: return@Coroutine null)
          else -> return@Coroutine null
        }

        fun read(key: Int): String? = retriever.extractMetadata(key)
          ?.trim()
          ?.takeIf { it.isNotEmpty() && it != "0" }

        val values = mutableMapOf<String, Any>()
        read(MediaMetadataRetriever.METADATA_KEY_TITLE)?.let { values["title"] = it }
        read(MediaMetadataRetriever.METADATA_KEY_ARTIST)?.let { values["artist"] = it }
        read(MediaMetadataRetriever.METADATA_KEY_ALBUM)?.let { values["album"] = it }
        read(MediaMetadataRetriever.METADATA_KEY_ALBUMARTIST)?.let { values["albumArtist"] = it }
        read(MediaMetadataRetriever.METADATA_KEY_GENRE)?.let { values["genre"] = it }
        read(MediaMetadataRetriever.METADATA_KEY_YEAR)?.toIntOrNull()?.takeIf { it > 0 }?.let {
          values["year"] = it
        }
        read(MediaMetadataRetriever.METADATA_KEY_CD_TRACK_NUMBER)
          ?.substringBefore('/')
          ?.toIntOrNull()
          ?.takeIf { it > 0 }
          ?.let { values["trackNumber"] = it }

        retriever.embeddedPicture?.let { picture ->
          cacheArtwork(uriString, picture)?.let { values["artworkUri"] = it }
        }
        values
      } finally {
        retriever.release()
      }
    }
  }

  private fun cacheArtwork(uri: String, bytes: ByteArray): String? {
    // Avoid retaining an unexpectedly large embedded image in the app cache.
    if (bytes.isEmpty() || bytes.size > MAX_ARTWORK_BYTES) return null
    return try {
      val directory = File(context.cacheDir, "embedded-artwork")
      if (!directory.exists() && !directory.mkdirs()) return null
      val digest = MessageDigest.getInstance("SHA-256")
        .digest(uri.toByteArray(Charsets.UTF_8))
        .take(16)
        .joinToString("") { byte -> "%02x".format(byte) }
      val destination = File(directory, "$digest.bin")
      val temporary = File(directory, "$digest.tmp")
      temporary.writeBytes(bytes)
      if (destination.exists() && !destination.delete()) {
        temporary.delete()
        return null
      }
      if (!temporary.renameTo(destination)) {
        temporary.delete()
        return null
      }
      Uri.fromFile(destination).toString()
    } catch (_: Exception) {
      null
    }
  }

  private companion object {
    const val MAX_ARTWORK_BYTES = 8 * 1024 * 1024
  }
}
