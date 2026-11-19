package com.example.data.repository

import com.example.data.model.AirQualityInfo
import com.example.data.model.CityLocation
import com.example.data.model.CityWeatherSummary
import com.example.data.model.CurrentWeather
import com.example.data.model.DailyForecastItem
import com.example.data.model.ForecastResponseDto
import com.example.data.model.HourlyForecastItem
import com.example.data.model.WeatherCondition
import com.example.data.model.WeatherDashboardData
import com.example.data.remote.OpenMeteoAirQualityApi
import com.example.data.remote.OpenMeteoForecastApi
import com.example.data.remote.OpenMeteoGeocodingApi
import com.example.data.remote.OpenMeteoNetwork
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

class WeatherRepository(
    private val forecastApi: OpenMeteoForecastApi = OpenMeteoNetwork.forecastApi,
    private val airQualityApi: OpenMeteoAirQualityApi = OpenMeteoNetwork.airQualityApi,
    private val geocodingApi: OpenMeteoGeocodingApi = OpenMeteoNetwork.geocodingApi
) {

    suspend fun fetchDashboard(city: CityLocation): WeatherDashboardData = coroutineScope {
        val forecastDeferred = async {
            forecastApi.getForecast(
                latitude = city.latitude,
                longitude = city.longitude
            )
        }
        val aqiDeferred = async {
            runCatching {
                airQualityApi.getAirQuality(
                    latitude = city.latitude,
                    longitude = city.longitude
                )
            }.getOrNull()
        }

        val forecast = forecastDeferred.await()
        val aqiResponse = aqiDeferred.await()

        val currentDto = forecast.current
        val isDay = currentDto.isDay == 1
        val currentCondition = WeatherCondition.fromWmoCode(currentDto.weatherCode, isDay)

        val current = CurrentWeather(
            temperatureC = currentDto.temperature2m,
            feelsLikeC = currentDto.apparentTemperature,
            humidityPercent = currentDto.relativeHumidity2m,
            windSpeedKmh = currentDto.windSpeed10m,
            windDirectionDeg = currentDto.windDirection10m,
            pressureHpa = currentDto.surfacePressure,
            cloudCoverPercent = currentDto.cloudCover,
            precipitationMm = currentDto.precipitation,
            weatherCode = currentDto.weatherCode,
            isDay = isDay,
            condition = currentCondition,
            updatedTimeLabel = extractHourMinute(currentDto.time)
        )

        val hourlyItems = mapHourly(forecast, currentDto.time)
        val dailyItems = mapDaily(forecast)
        val today = dailyItems.firstOrNull()

        val sunriseRaw = forecast.daily.sunrise.firstOrNull().orEmpty()
        val sunsetRaw = forecast.daily.sunset.firstOrNull().orEmpty()
        val sunProgress = computeSunProgress(
            currentIso = currentDto.time,
            sunriseIso = sunriseRaw,
            sunsetIso = sunsetRaw
        )

        val airQuality = aqiResponse?.current?.let { aqi ->
            val usAqi = aqi.usAqi ?: 0
            val (category, advice) = interpretAqi(usAqi)
            AirQualityInfo(
                usAqi = usAqi,
                europeanAqi = aqi.europeanAqi ?: 0,
                pm25 = aqi.pm25 ?: 0.0,
                pm10 = aqi.pm10 ?: 0.0,
                no2 = aqi.nitrogenDioxide ?: 0.0,
                ozone = aqi.ozone ?: 0.0,
                categoryVi = category,
                adviceVi = advice
            )
        }

        WeatherDashboardData(
            city = city,
            current = current,
            hourly = hourlyItems,
            daily = dailyItems,
            airQuality = airQuality,
            todayHighC = today?.maxTempC ?: current.temperatureC,
            todayLowC = today?.minTempC ?: current.temperatureC,
            todayUvMax = today?.uvIndexMax ?: 0.0,
            sunriseLabel = extractHourMinute(sunriseRaw),
            sunsetLabel = extractHourMinute(sunsetRaw),
            sunProgressFraction = sunProgress
        )
    }

    suspend fun fetchCitySummaries(cities: List<CityLocation>): List<CityWeatherSummary> = coroutineScope {
        cities.map { city ->
            async {
                runCatching {
                    val forecast = forecastApi.getForecast(
                        latitude = city.latitude,
                        longitude = city.longitude,
                        forecastDays = 1
                    )
                    val isDay = forecast.current.isDay == 1
                    CityWeatherSummary(
                        city = city,
                        temperatureC = forecast.current.temperature2m,
                        highC = forecast.daily.temperature2mMax.firstOrNull()
                            ?: forecast.current.temperature2m,
                        lowC = forecast.daily.temperature2mMin.firstOrNull()
                            ?: forecast.current.temperature2m,
                        condition = WeatherCondition.fromWmoCode(
                            forecast.current.weatherCode,
                            isDay
                        ),
                        isDay = isDay,
                        humidityPercent = forecast.current.relativeHumidity2m
                    )
                }.getOrNull()
            }
        }.awaitAll().filterNotNull()
    }

    suspend fun searchCities(query: String): List<CityLocation> {
        val trimmed = query.trim()
        if (trimmed.length < 2) return emptyList()
        val response = geocodingApi.searchCities(query = trimmed)
        return response.results.orEmpty().map { item ->
            CityLocation(
                id = "geo_${item.id}",
                name = item.name,
                region = item.admin1 ?: "",
                country = item.country ?: "",
                latitude = item.latitude,
                longitude = item.longitude
            )
        }
    }

    private fun mapHourly(
        forecast: ForecastResponseDto,
        currentTimeIso: String
    ): List<HourlyForecastItem> {
        val times = forecast.hourly.time
        val temps = forecast.hourly.temperature2m
        val probs = forecast.hourly.precipitationProbability
        val codes = forecast.hourly.weatherCode
        val isDays = forecast.hourly.isDay
        val uvs = forecast.hourly.uvIndex

        val currentHourPrefix = currentTimeIso.take(13) // yyyy-MM-ddTHH
        val startIndex = times.indexOfFirst { it.startsWith(currentHourPrefix) }
            .takeIf { it >= 0 } ?: 0

        val endIndex = minOf(startIndex + 24, times.size)
        return (startIndex until endIndex).mapIndexed { offset, idx ->
            val timeStr = times[idx]
            val hourText = extractHourMinute(timeStr)
            val isDay = isDays.getOrNull(idx) == 1
            val code = codes.getOrNull(idx) ?: 0
            HourlyForecastItem(
                isoTime = timeStr,
                hourLabel = if (offset == 0) "Hiện tại" else hourText,
                temperatureC = temps.getOrNull(idx) ?: 0.0,
                precipitationProbability = probs.getOrNull(idx) ?: 0,
                weatherCode = code,
                isDay = isDay,
                uvIndex = uvs.getOrNull(idx) ?: 0.0,
                condition = WeatherCondition.fromWmoCode(code, isDay),
                isNow = offset == 0
            )
        }
    }

    private fun mapDaily(forecast: ForecastResponseDto): List<DailyForecastItem> {
        val dates = forecast.daily.time
        val codes = forecast.daily.weatherCode
        val maxTemps = forecast.daily.temperature2mMax
        val minTemps = forecast.daily.temperature2mMin
        val sunrises = forecast.daily.sunrise
        val sunsets = forecast.daily.sunset
        val uvMaxes = forecast.daily.uvIndexMax
        val rainProbs = forecast.daily.precipitationProbabilityMax

        val inputFmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        val dateFmt = SimpleDateFormat("dd/MM", Locale.US)

        return dates.indices.map { idx ->
            val isoDate = dates[idx]
            val parsedDate = runCatching { inputFmt.parse(isoDate) }.getOrNull()
            val dayLabel = when (idx) {
                0 -> "Hôm nay"
                1 -> "Ngày mai"
                else -> parsedDate?.let { vietnameseWeekday(it) } ?: isoDate
            }
            val dateLabel = parsedDate?.let { dateFmt.format(it) } ?: isoDate
            val code = codes.getOrNull(idx) ?: 0
            DailyForecastItem(
                isoDate = isoDate,
                dayLabel = dayLabel,
                dateLabel = dateLabel,
                minTempC = minTemps.getOrNull(idx) ?: 0.0,
                maxTempC = maxTemps.getOrNull(idx) ?: 0.0,
                weatherCode = code,
                condition = WeatherCondition.fromWmoCode(code, isDay = true),
                precipitationProbabilityMax = rainProbs.getOrNull(idx) ?: 0,
                uvIndexMax = uvMaxes.getOrNull(idx) ?: 0.0,
                sunriseTime = extractHourMinute(sunrises.getOrNull(idx).orEmpty()),
                sunsetTime = extractHourMinute(sunsets.getOrNull(idx).orEmpty())
            )
        }
    }

    private fun vietnameseWeekday(date: java.util.Date): String {
        val cal = Calendar.getInstance().apply { time = date }
        return when (cal.get(Calendar.DAY_OF_WEEK)) {
            Calendar.MONDAY -> "Thứ Hai"
            Calendar.TUESDAY -> "Thứ Ba"
            Calendar.WEDNESDAY -> "Thứ Tư"
            Calendar.THURSDAY -> "Thứ Năm"
            Calendar.FRIDAY -> "Thứ Sáu"
            Calendar.SATURDAY -> "Thứ Bảy"
            Calendar.SUNDAY -> "Chủ Nhật"
            else -> ""
        }
    }

    private fun extractHourMinute(iso: String): String {
        val tIndex = iso.indexOf('T')
        return if (tIndex >= 0 && iso.length >= tIndex + 6) {
            iso.substring(tIndex + 1, tIndex + 6)
        } else {
            "--:--"
        }
    }

    private fun computeSunProgress(
        currentIso: String,
        sunriseIso: String,
        sunsetIso: String
    ): Float {
        val currentMin = parseMinutesOfDay(currentIso) ?: return 0.5f
        val sunriseMin = parseMinutesOfDay(sunriseIso) ?: return 0.5f
        val sunsetMin = parseMinutesOfDay(sunsetIso) ?: return 0.5f
        if (sunsetMin <= sunriseMin) return 0.5f
        return ((currentMin - sunriseMin).toFloat() / (sunsetMin - sunriseMin).toFloat())
            .coerceIn(0f, 1f)
    }

    private fun parseMinutesOfDay(iso: String): Int? {
        val hhmm = extractHourMinute(iso)
        val parts = hhmm.split(":")
        if (parts.size != 2) return null
        val h = parts[0].toIntOrNull() ?: return null
        val m = parts[1].toIntOrNull() ?: return null
        return h * 60 + m
    }

    private fun interpretAqi(usAqi: Int): Pair<String, String> = when {
        usAqi <= 50 -> "Tốt" to "Không khí trong lành, rất phù hợp để chạy bộ, tập thể dục và hoạt động ngoài trời."
        usAqi <= 100 -> "Trung bình" to "Chất lượng không khí chấp nhận được. Nhóm nhạy cảm nên hạn chế vận động gắng sức kéo dài."
        usAqi <= 150 -> "Kém" to "Người mắc bệnh hô hấp, trẻ nhỏ và người cao tuổi nên giảm thời gian ở ngoài trời."
        usAqi <= 200 -> "Xấu" to "Mọi người nên đeo khẩu trang lọc bụi mịn PM2.5 và hạn chế hoạt động ngoài trời."
        usAqi <= 300 -> "Rất xấu" to "Cảnh báo sức khỏe: tránh ra ngoài nếu không cần thiết và đóng kín cửa sổ."
        else -> "Nguy hại" to "Mức ô nhiễm nghiêm trọng. Ở trong nhà và bật máy lọc không khí nếu có."
    }
}
