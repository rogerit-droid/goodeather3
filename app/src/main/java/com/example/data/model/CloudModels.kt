package com.example.data.model

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp

enum class BackgroundThemeMode(val labelVi: String, val subtitleVi: String) {
    AUTO("Tự động theo thời tiết", "Thay đổi linh hoạt theo nắng, mây, mưa hoặc đêm"),
    SUNNY("Vịnh Hạ Long · Nắng mai", "Ánh bình minh vàng trên vịnh biển Việt Nam"),
    CLOUDY("Đà Lạt · Sương mù rừng thông", "Núi đồi cao nguyên bảng lảng sương sớm"),
    RAIN("Hội An · Phố cổ mưa chiều", "Ánh đèn lồng soi bóng mặt đường sau mưa"),
    NIGHT("Hồ sen · Đêm trăng thanh", "Trăng non và sao đêm yên bình trên đầm sen");

    fun toWeatherScene(weatherCondition: WeatherCondition): WeatherScene = when (this) {
        AUTO -> weatherCondition.scene
        SUNNY -> WeatherScene.SUNNY
        CLOUDY -> WeatherScene.CLOUDY
        RAIN -> WeatherScene.RAIN
        NIGHT -> WeatherScene.NIGHT
    }

    companion object {
        fun fromRaw(raw: String?): BackgroundThemeMode =
            entries.firstOrNull { it.name == raw } ?: AUTO
    }
}

enum class JournalMood(val labelVi: String, val emoji: String) {
    VUI_VE("Vui vẻ", "😊"),
    BINH_YEN("Bình yên", "🌿"),
    SUY_TU("Suy tư", "☕"),
    BIEU_CAM("Cảm xúc", "💛"),
    NANG_DONG("Năng động", "⚡");

    companion object {
        fun fromRaw(raw: String?): JournalMood =
            entries.firstOrNull { it.name == raw } ?: BINH_YEN
    }
}

enum class DonationStatus(val labelVi: String) {
    PENDING("Chờ xác nhận"),
    CONFIRMED("Đã cảm ơn");

    companion object {
        fun fromRaw(raw: String?): DonationStatus =
            entries.firstOrNull { it.name == raw } ?: PENDING
    }
}

@Keep
@IgnoreExtraProperties
data class UserProfile(
    @DocumentId val id: String = "",
    val userId: String = "",
    val displayName: String = "",
    val email: String = "",
    val preferredScene: String = BackgroundThemeMode.AUTO.name,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class JournalEntry(
    @DocumentId val id: String = "",
    val userId: String = "",
    val title: String = "",
    val content: String = "",
    val mood: String = JournalMood.BINH_YEN.name,
    val weatherSnapshot: String = "",
    val locationName: String = "",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class DonateConfig(
    @DocumentId val id: String = "",
    val bankName: String = "Vietcombank",
    val accountNumber: String = "",
    val accountHolder: String = "ROGERCHEN",
    val contactEmail: String = "tranthanh071990qt@gmail.com",
    val contactPhone: String = "",
    val donateMessage: String = "Cảm ơn bạn đã yêu thích GoodWeather VN! Mọi sự ủng hộ giúp tác giả RogerChen tiếp tục nâng cấp ứng dụng.",
    val qrImageUrl: String = "",
    val qrImageBase64: String = "",
    val updatedBy: String = "tranthanh071990qt@gmail.com",
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class DonationRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val userName: String = "",
    val amountVnd: Long = 50_000L,
    val message: String = "",
    val status: String = DonationStatus.PENDING.name,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

// --- Smart AI Book / Image Reader Models ---

enum class VoiceGender(val labelVi: String) {
    FEMALE("Giọng Nữ"),
    MALE("Giọng Nam")
}

enum class VietnameseRegion(val labelVi: String, val descriptionVi: String) {
    HANOI("Phổ thông Hà Nội", "Chuẩn âm Bắc, rõ chữ, nhịp điệu trang nhã"),
    SAIGON("Phổ thông Sài Gòn", "Ngọt ngào, truyền cảm, tự nhiên miền Nam")
}

enum class NarrationEmotion(
    val labelVi: String,
    val defaultRate: Float,
    val defaultPitch: Float
) {
    TRUYEN_CAM("Truyền cảm", 0.96f, 1.00f),
    VUI_TUOI("Vui tươi", 1.04f, 1.10f),
    TRAM_LANG("Trầm lắng", 0.86f, 0.90f),
    KICH_TINH("Kịch tính", 1.10f, 1.08f),
    NHAN_NHA("Nhấn nhá", 0.90f, 1.04f);

    companion object {
        fun fromRaw(raw: String?): NarrationEmotion =
            entries.firstOrNull { it.name == raw } ?: TRUYEN_CAM
    }
}

data class NarrationSegment(
    val text: String,
    val emotion: NarrationEmotion,
    val speechRate: Float,
    val pitch: Float,
    val pauseMs: Long
)

data class SmartBookAnalysis(
    val fileName: String,
    val detectedLanguage: String,
    val languageCode: String,
    val title: String,
    val summary: String,
    val cleanedFullText: String,
    val segments: List<NarrationSegment>
)
