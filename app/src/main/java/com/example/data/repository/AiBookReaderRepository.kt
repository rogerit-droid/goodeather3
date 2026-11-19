package com.example.data.repository

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.pdf.PdfRenderer
import android.net.Uri
import android.provider.OpenableColumns
import android.util.Log
import com.example.data.model.NarrationEmotion
import com.example.data.model.NarrationSegment
import com.example.data.model.SmartBookAnalysis
import com.example.data.model.VietnameseRegion
import com.example.data.model.VoiceGender
import com.google.firebase.Firebase
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Schema
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import org.json.JSONObject

private const val AI_READER_TAG = "AiBookReader"

data class LoadedDocumentSource(
    val fileName: String,
    val isPdf: Boolean,
    val pageCount: Int,
    val currentPage: Int,
    val previewBitmap: Bitmap
)

class AiBookReaderRepository {

    private val bookSchema = Schema.obj(
        properties = mapOf(
            "detectedLanguage" to Schema.string(description = "Human-readable language name e.g. Tiếng Việt, English, 日本語"),
            "languageCode" to Schema.string(description = "BCP-47 language tag e.g. vi-VN, en-US, ja-JP, zh-CN, fr-FR, ko-KR"),
            "title" to Schema.string(description = "Short descriptive title of the document page or image"),
            "summary" to Schema.string(description = "Concise 1-2 sentence summary in Vietnamese"),
            "cleanedFullText" to Schema.string(description = "Complete accurately extracted and spell-checked text"),
            "segments" to Schema.array(
                items = Schema.obj(
                    properties = mapOf(
                        "text" to Schema.string(description = "Natural sentence or paragraph ready for expressive speech reading without typos or broken line wraps"),
                        "emotion" to Schema.enumeration(
                            values = listOf("TRUYEN_CAM", "VUI_TUOI", "TRAM_LANG", "KICH_TINH", "NHAN_NHA"),
                            description = "Emotional tone matching the narrative context"
                        ),
                        "speechRate" to Schema.double(description = "Recommended TTS speech rate multiplier between 0.80 and 1.18"),
                        "pitch" to Schema.double(description = "Recommended TTS pitch multiplier between 0.85 and 1.18"),
                        "pauseMs" to Schema.integer(description = "Pause duration in milliseconds after this segment between 180 and 700")
                    )
                ),
                description = "Ordered expressive narration segments"
            )
        )
    )

    private val generativeModel by lazy {
        Firebase.ai.generativeModel(
            modelName = "gemini-3.8-flash",
            generationConfig = generationConfig {
                responseMimeType = "application/json"
                responseSchema = bookSchema
                temperature = 0.25f
            }
        )
    }

    suspend fun loadDocumentPage(
        context: Context,
        uri: Uri,
        requestedPage: Int = 0
    ): Result<LoadedDocumentSource> = withContext(Dispatchers.IO) {
        try {
            val fileName = resolveFileName(context, uri)
            val mime = context.contentResolver.getType(uri)?.lowercase().orEmpty()
            val isPdf = mime.contains("pdf") || fileName.lowercase().endsWith(".pdf")

            if (isPdf) {
                val pfd = context.contentResolver.openFileDescriptor(uri, "r")
                    ?: error("Không thể mở tệp PDF này.")
                pfd.use { descriptor ->
                    PdfRenderer(descriptor).use { renderer ->
                        val count = renderer.pageCount.coerceAtLeast(1)
                        val safePage = requestedPage.coerceIn(0, count - 1)
                        renderer.openPage(safePage).use { page ->
                            val targetWidth = 1400
                            val ratio = targetWidth.toFloat() / page.width.coerceAtLeast(1)
                            val targetHeight = (page.height * ratio).toInt().coerceIn(400, 2200)
                            val bitmap = Bitmap.createBitmap(
                                targetWidth,
                                targetHeight,
                                Bitmap.Config.ARGB_8888
                            )
                            val canvas = Canvas(bitmap)
                            canvas.drawColor(Color.WHITE)
                            page.render(bitmap, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY)

                            Result.success(
                                LoadedDocumentSource(
                                    fileName = fileName,
                                    isPdf = true,
                                    pageCount = count,
                                    currentPage = safePage,
                                    previewBitmap = bitmap
                                )
                            )
                        }
                    }
                }
            } else {
                val rawStream = context.contentResolver.openInputStream(uri)
                    ?: error("Không thể đọc tệp ảnh này.")
                val decoded = rawStream.use { BitmapFactory.decodeStream(it) }
                    ?: error("Định dạng ảnh không hợp lệ (hỗ trợ PNG, JPG, WEBP).")
                val maxSide = 1600
                val scale = minOf(1f, maxSide.toFloat() / maxOf(decoded.width, decoded.height))
                val scaled = if (scale < 1f) {
                    Bitmap.createScaledBitmap(
                        decoded,
                        (decoded.width * scale).toInt().coerceAtLeast(1),
                        (decoded.height * scale).toInt().coerceAtLeast(1),
                        true
                    )
                } else {
                    decoded
                }
                Result.success(
                    LoadedDocumentSource(
                        fileName = fileName,
                        isPdf = false,
                        pageCount = 1,
                        currentPage = 0,
                        previewBitmap = scaled
                    )
                )
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e(AI_READER_TAG, "Failed to load document page", e)
            Result.failure(e)
        }
    }

    suspend fun analyzeAndPrepareNarration(
        fileName: String,
        bitmap: Bitmap,
        voiceGender: VoiceGender,
        region: VietnameseRegion
    ): Result<SmartBookAnalysis> {
        return try {
            val regionInstruction = when (region) {
                VietnameseRegion.HANOI -> "giọng đọc phổ thông chuẩn Hà Nội (ngữ điệu trang nhã, rành mạch, phát âm chuẩn thanh điệu và phụ âm đầu)"
                VietnameseRegion.SAIGON -> "giọng đọc phổ thông chuẩn Sài Gòn (ngữ điệu ấm áp, truyền cảm, tự nhiên miền Nam)"
            }
            val genderInstruction = if (voiceGender == VoiceGender.FEMALE) "giọng nữ" else "giọng nam"

            val prompt = """
                Bạn là AI đọc sách và nhận diện tài liệu đa ngôn ngữ chuyên nghiệp.
                Hãy đọc toàn bộ nội dung chữ, tiêu đề, số liệu hoặc cảnh vật có chữ hiển thị trên trang tài liệu / hình ảnh này.
                Yêu cầu bắt buộc:
                1. Nhận diện chính xác ngôn ngữ gốc (tiếng Việt, tiếng Anh, Nhật, Hàn, Trung, Pháp hoặc hỗn hợp đa ngôn ngữ).
                2. Khôi phục đầy đủ văn bản, sửa triệt để lỗi ngắt dòng, lỗi OCR hoặc chính tả để đọc trôi chảy 100% không sai chính tả; chuẩn hóa từ viết tắt hoặc ký hiệu khó đọc thành cách đọc tự nhiên phù hợp cho $genderInstruction với $regionInstruction.
                3. Chia văn bản thành các đoạn (segments) hợp lý theo mạch câu/tình huống. Mỗi đoạn gán đúng cảm xúc:
                   - TRUYEN_CAM (lời dẫn truyện, mô tả nhẹ nhàng)
                   - VUI_TUOI (nội dung lạc quan, phấn khởi)
                   - TRAM_LANG (suy tư, xúc động, triết lý)
                   - KICH_TINH (cao trào, cảnh báo, hành động)
                   - NHAN_NHA (định nghĩa quan trọng, lời thoại nhấn mạnh)
                4. Gợi ý speechRate (0.85..1.15) và pitch (0.88..1.15) phù hợp tình huống từng đoạn.
                5. Trả lời đúng JSON schema được cấu hình, summary luôn viết bằng tiếng Việt súc tích.
            """.trimIndent()

            val response = withTimeout(60_000L) {
                generativeModel.generateContent(
                    content {
                        image(bitmap)
                        text(prompt)
                    }
                )
            }

            val jsonText = response.text ?: error("AI không trả về dữ liệu văn bản.")
            val json = JSONObject(jsonText)
            val segmentsJson = json.optJSONArray("segments")
            val segments = buildList {
                if (segmentsJson != null) {
                    for (i in 0 until segmentsJson.length()) {
                        val obj = segmentsJson.optJSONObject(i) ?: continue
                        val text = obj.optString("text").trim()
                        if (text.isNotEmpty()) {
                            val emotion = NarrationEmotion.fromRaw(obj.optString("emotion"))
                            val rate = obj.optDouble("speechRate", emotion.defaultRate.toDouble())
                                .toFloat().coerceIn(0.75f, 1.30f)
                            val pitch = obj.optDouble("pitch", emotion.defaultPitch.toDouble())
                                .toFloat().coerceIn(0.75f, 1.30f)
                            val pause = obj.optLong("pauseMs", 280L).coerceIn(150L, 900L)
                            add(
                                NarrationSegment(
                                    text = text,
                                    emotion = emotion,
                                    speechRate = rate,
                                    pitch = pitch,
                                    pauseMs = pause
                                )
                            )
                        }
                    }
                }
            }

            val cleanedFullText = json.optString("cleanedFullText").trim()
            val finalSegments = if (segments.isNotEmpty()) {
                segments
            } else if (cleanedFullText.isNotEmpty()) {
                listOf(
                    NarrationSegment(
                        text = cleanedFullText,
                        emotion = NarrationEmotion.TRUYEN_CAM,
                        speechRate = 0.96f,
                        pitch = 1.0f,
                        pauseMs = 260L
                    )
                )
            } else {
                error("Không tìm thấy văn bản rõ ràng trên tệp đã chọn.")
            }

            Result.success(
                SmartBookAnalysis(
                    fileName = fileName,
                    detectedLanguage = json.optString("detectedLanguage", "Tiếng Việt"),
                    languageCode = json.optString("languageCode", "vi-VN"),
                    title = json.optString("title", fileName),
                    summary = json.optString("summary", ""),
                    cleanedFullText = cleanedFullText.ifBlank {
                        finalSegments.joinToString("\n\n") { it.text }
                    },
                    segments = finalSegments
                )
            )
        } catch (e: TimeoutCancellationException) {
            Log.e(AI_READER_TAG, "Gemini AI book analysis timed out", e)
            Result.failure(Exception("Quá thời gian xử lý AI (60 giây). Vui lòng thử lại với trang rõ nét hơn."))
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e(AI_READER_TAG, "Gemini AI book analysis failed", e)
            Result.failure(e)
        }
    }

    private fun resolveFileName(context: Context, uri: Uri): String {
        context.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
            val nameIdx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
            if (nameIdx >= 0 && cursor.moveToFirst()) {
                return cursor.getString(nameIdx) ?: "tai_lieu"
            }
        }
        return uri.lastPathSegment ?: "tai_lieu"
    }
}
