package com.example.data.model

import androidx.annotation.DrawableRes
import com.example.R
import com.squareup.moshi.Json
import com.squareup.moshi.JsonClass

@JsonClass(generateAdapter = true)
data class CityLocation(
    val id: String,
    val name: String,
    val region: String,
    val country: String,
    val latitude: Double,
    val longitude: Double,
    val isCurrentGps: Boolean = false
)

enum class WeatherScene(@DrawableRes val drawableRes: Int) {
    SUNNY(R.drawable.img_weather_sunny),
    CLOUDY(R.drawable.img_weather_cloudy),
    RAIN(R.drawable.img_weather_rain),
    NIGHT(R.drawable.img_weather_night)
}

enum class WeatherCondition(
    val labelVi: String,
    val shortAdviceVi: String,
    val scene: WeatherScene
) {
    SUNNY("Trời quang, nắng đẹp", "Nắng ráo lý tưởng cho hoạt động ngoài trời. Nhớ thoa kem chống nắng khi ra ngoài.", WeatherScene.SUNNY),
    PARTLY_CLOUDY("Ít mây, nắng nhẹ", "Thời tiết dễ chịu với nắng ấm xen mây nhẹ, thích hợp dạo phố hoặc di chuyển.", WeatherScene.SUNNY),
    CLOUDY("Nhiều mây", "Bầu trời dịu mát với tầng mây dày, không khí ôn hòa suốt cả ngày.", WeatherScene.CLOUDY),
    FOGGY("Sương mù nhẹ", "Tầm nhìn giảm nhẹ do sương mù, chú ý giữ khoảng cách an toàn khi lái xe.", WeatherScene.CLOUDY),
    DRIZZLE("Mưa phùn nhẹ", "Có mưa phùn lất phất và độ ẩm cao, nên mang theo áo khoác mỏng chống nước.", WeatherScene.RAIN),
    RAIN("Có mưa rào", "Mưa rào rải rác trong ngày, đừng quên chuẩn bị ô hoặc áo mưa trước khi ra khỏi nhà.", WeatherScene.RAIN),
    HEAVY_RAIN("Mưa vừa đến to", "Mưa lớn có thể gây ngập cục bộ và trơn trượt, hạn chế di chuyển đường dài.", WeatherScene.RAIN),
    THUNDERSTORM("Mưa dông", "Có dông sét và gió giật, ưu tiên ở nơi an toàn có mái che vững chắc.", WeatherScene.RAIN),
    NIGHT_CLEAR("Đêm quang mây", "Bầu trời đêm trong lành và mát mẻ, thích hợp nghỉ ngơi hoặc ngắm cảnh đêm.", WeatherScene.NIGHT),
    NIGHT_CLOUDY("Đêm nhiều mây", "Ban đêm nhiều mây, gió nhẹ và độ ẩm dễ chịu.", WeatherScene.NIGHT);

    companion object {
        fun fromWmoCode(code: Int, isDay: Boolean): WeatherCondition {
            if (!isDay && code in listOf(0, 1)) return NIGHT_CLEAR
            if (!isDay && code in listOf(2, 3)) return NIGHT_CLOUDY
            return when (code) {
                0 -> SUNNY
                1, 2 -> PARTLY_CLOUDY
                3 -> CLOUDY
                45, 48 -> FOGGY
                51, 53, 55, 56, 57 -> DRIZZLE
                61, 63, 80, 81 -> RAIN
                65, 66, 67, 82 -> HEAVY_RAIN
                95, 96, 99 -> THUNDERSTORM
                else -> if (isDay) PARTLY_CLOUDY else NIGHT_CLOUDY
            }
        }
    }
}

data class CurrentWeather(
    val temperatureC: Double,
    val feelsLikeC: Double,
    val humidityPercent: Int,
    val windSpeedKmh: Double,
    val windDirectionDeg: Int,
    val pressureHpa: Double,
    val cloudCoverPercent: Int,
    val precipitationMm: Double,
    val weatherCode: Int,
    val isDay: Boolean,
    val condition: WeatherCondition,
    val updatedTimeLabel: String
)

data class HourlyForecastItem(
    val isoTime: String,
    val hourLabel: String,
    val temperatureC: Double,
    val precipitationProbability: Int,
    val weatherCode: Int,
    val isDay: Boolean,
    val uvIndex: Double,
    val condition: WeatherCondition,
    val isNow: Boolean = false
)

data class DailyForecastItem(
    val isoDate: String,
    val dayLabel: String,
    val dateLabel: String,
    val minTempC: Double,
    val maxTempC: Double,
    val weatherCode: Int,
    val condition: WeatherCondition,
    val precipitationProbabilityMax: Int,
    val uvIndexMax: Double,
    val sunriseTime: String,
    val sunsetTime: String
)

data class AirQualityInfo(
    val usAqi: Int,
    val europeanAqi: Int,
    val pm25: Double,
    val pm10: Double,
    val no2: Double,
    val ozone: Double,
    val categoryVi: String,
    val adviceVi: String
)

data class WeatherDashboardData(
    val city: CityLocation,
    val current: CurrentWeather,
    val hourly: List<HourlyForecastItem>,
    val daily: List<DailyForecastItem>,
    val airQuality: AirQualityInfo?,
    val todayHighC: Double,
    val todayLowC: Double,
    val todayUvMax: Double,
    val sunriseLabel: String,
    val sunsetLabel: String,
    val sunProgressFraction: Float
)

data class CityWeatherSummary(
    val city: CityLocation,
    val temperatureC: Double,
    val highC: Double,
    val lowC: Double,
    val condition: WeatherCondition,
    val isDay: Boolean,
    val humidityPercent: Int
)

object VietnamPresetCities {
    val defaults: List<CityLocation> = listOf(
        CityLocation("vn_hanoi", "Hà Nội", "Đồng bằng sông Hồng", "Việt Nam", 21.0285, 105.8542),
        CityLocation("vn_hcm", "TP. Hồ Chí Minh", "Đông Nam Bộ", "Việt Nam", 10.7769, 106.7009),
        CityLocation("vn_danang", "Đà Nẵng", "Duyên hải Nam Trung Bộ", "Việt Nam", 16.0544, 108.2022),
        CityLocation("vn_dalat", "Đà Lạt", "Lâm Đồng", "Việt Nam", 11.9404, 108.4583),
        CityLocation("vn_phuquoc", "Phú Quốc", "Kiên Giang", "Việt Nam", 10.2899, 103.9840)
    )

    val allPopular: List<CityLocation> = defaults + listOf(
        CityLocation("vn_hue", "Huế", "Thừa Thiên Huế", "Việt Nam", 16.4637, 107.5909),
        CityLocation("vn_nhatrang", "Nha Trang", "Khánh Hòa", "Việt Nam", 12.2388, 109.1967),
        CityLocation("vn_cantho", "Cần Thơ", "Đồng bằng sông Cửu Long", "Việt Nam", 10.0452, 105.7469),
        CityLocation("vn_haiphong", "Hải Phòng", "Đồng bằng sông Hồng", "Việt Nam", 20.8449, 106.6881),
        CityLocation("vn_sapa", "Sa Pa", "Lào Cai", "Việt Nam", 22.3364, 103.8438)
    )
}

// --- Open-Meteo Moshi DTOs ---

@JsonClass(generateAdapter = true)
data class ForecastResponseDto(
    val current: CurrentDto,
    val hourly: HourlyDto,
    val daily: DailyDto
)

@JsonClass(generateAdapter = true)
data class CurrentDto(
    val time: String,
    @Json(name = "temperature_2m") val temperature2m: Double,
    @Json(name = "relative_humidity_2m") val relativeHumidity2m: Int,
    @Json(name = "apparent_temperature") val apparentTemperature: Double,
    @Json(name = "is_day") val isDay: Int,
    val precipitation: Double,
    @Json(name = "weather_code") val weatherCode: Int,
    @Json(name = "cloud_cover") val cloudCover: Int,
    @Json(name = "surface_pressure") val surfacePressure: Double,
    @Json(name = "wind_speed_10m") val windSpeed10m: Double,
    @Json(name = "wind_direction_10m") val windDirection10m: Int
)

@JsonClass(generateAdapter = true)
data class HourlyDto(
    val time: List<String>,
    @Json(name = "temperature_2m") val temperature2m: List<Double>,
    @Json(name = "precipitation_probability") val precipitationProbability: List<Int?>,
    @Json(name = "weather_code") val weatherCode: List<Int>,
    @Json(name = "is_day") val isDay: List<Int>,
    @Json(name = "uv_index") val uvIndex: List<Double?>
)

@JsonClass(generateAdapter = true)
data class DailyDto(
    val time: List<String>,
    @Json(name = "weather_code") val weatherCode: List<Int>,
    @Json(name = "temperature_2m_max") val temperature2mMax: List<Double>,
    @Json(name = "temperature_2m_min") val temperature2mMin: List<Double>,
    val sunrise: List<String>,
    val sunset: List<String>,
    @Json(name = "uv_index_max") val uvIndexMax: List<Double?>,
    @Json(name = "precipitation_probability_max") val precipitationProbabilityMax: List<Int?>
)

@JsonClass(generateAdapter = true)
data class AirQualityResponseDto(
    val current: AirQualityCurrentDto?
)

@JsonClass(generateAdapter = true)
data class AirQualityCurrentDto(
    @Json(name = "us_aqi") val usAqi: Int?,
    @Json(name = "european_aqi") val europeanAqi: Int?,
    val pm10: Double?,
    @Json(name = "pm2_5") val pm25: Double?,
    @Json(name = "nitrogen_dioxide") val nitrogenDioxide: Double?,
    val ozone: Double?
)

@JsonClass(generateAdapter = true)
data class GeocodingResponseDto(
    val results: List<GeocodingResultDto>?
)

@JsonClass(generateAdapter = true)
data class GeocodingResultDto(
    val id: Long,
    val name: String,
    val latitude: Double,
    val longitude: Double,
    val country: String? = null,
    val admin1: String? = null
)
