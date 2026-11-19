package com.example.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.example.data.model.CityLocation
import com.example.ui.components.AqiGaugeCard
import com.example.ui.components.DailyForecastSection
import com.example.ui.components.GlassCard
import com.example.ui.components.HourlyForecastSection
import com.example.ui.components.SunCycleCard
import com.example.ui.components.WeatherArtHeroCard
import com.example.ui.components.WeatherMetricGrid
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.viewmodel.WeatherLoadState
import com.example.ui.viewmodel.WeatherUiState

@Composable
fun TodayScreen(
    uiState: WeatherUiState,
    preferredSceneMode: com.example.data.model.BackgroundThemeMode,
    contentPadding: PaddingValues,
    onSelectCity: (CityLocation) -> Unit,
    onOpenCitySearch: () -> Unit,
    onUseGps: () -> Unit,
    onRefresh: () -> Unit,
    onToggleUnit: () -> Unit,
    onToggleSaveCity: (CityLocation) -> Unit,
    onOpenAirQuality: () -> Unit,
    onOpenForecast: () -> Unit,
    modifier: Modifier = Modifier
) {
    when (val loadState = uiState.weatherState) {
        WeatherLoadState.Loading -> {
            Box(
                modifier = modifier
                    .fillMaxSize()
                    .padding(contentPadding),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    CircularProgressIndicator(color = SkyAzure)
                    Spacer(modifier = Modifier.height(14.dp))
                    Text(
                        text = "Đang tải dữ liệu thời tiết thực tế…",
                        style = MaterialTheme.typography.bodyLarge,
                        color = MutedSlateText
                    )
                }
            }
        }

        is WeatherLoadState.Error -> {
            Box(
                modifier = modifier
                    .fillMaxSize()
                    .padding(contentPadding)
                    .padding(24.dp),
                contentAlignment = Alignment.Center
            ) {
                GlassCard {
                    Column(
                        modifier = Modifier.padding(24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = "Chưa thể kết nối dữ liệu thời tiết",
                            style = MaterialTheme.typography.titleLarge,
                            color = SoftIceWhite,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = loadState.message,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MutedSlateText,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Button(
                            onClick = onRefresh,
                            modifier = Modifier.testTag("retry_weather_button")
                        ) {
                            Text("Thử lại")
                        }
                    }
                }
            }
        }

        is WeatherLoadState.Success -> {
            val data = loadState.data
            val isSaved = uiState.savedCities.any { it.id == data.city.id }
            val activeScene = preferredSceneMode.toWeatherScene(data.current.condition)

            BoxWithConstraints(modifier = modifier.fillMaxSize()) {
                val isWide = maxWidth >= 700.dp

                LazyColumn(
                    modifier = Modifier.fillMaxSize(),
                    contentPadding = PaddingValues(bottom = contentPadding.calculateBottomPadding() + 24.dp)
                ) {
                    item {
                        WeatherArtHeroCard(
                            data = data,
                            activeScene = activeScene,
                            savedCities = uiState.savedCities,
                            useFahrenheit = uiState.useFahrenheit,
                            isSaved = isSaved,
                            isRefreshing = uiState.isRefreshing,
                            isLocating = uiState.isLocating,
                            onSelectCity = onSelectCity,
                            onOpenCitySearch = onOpenCitySearch,
                            onUseGps = onUseGps,
                            onRefresh = onRefresh,
                            onToggleUnit = onToggleUnit,
                            onToggleSaveCity = { onToggleSaveCity(data.city) }
                        )
                    }

                    if (!uiState.locationMessage.isNullOrBlank()) {
                        item {
                            GlassCard(
                                modifier = Modifier
                                    .padding(horizontal = 16.dp, vertical = 8.dp)
                                    .fillMaxWidth()
                            ) {
                                Text(
                                    text = uiState.locationMessage,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = SoftIceWhite,
                                    modifier = Modifier.padding(14.dp)
                                )
                            }
                        }
                    }

                    item {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .widthIn(max = 960.dp),
                                verticalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                HourlyForecastSection(
                                    hourly = data.hourly,
                                    useFahrenheit = uiState.useFahrenheit
                                )

                                if (isWide) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                                    ) {
                                        Column(
                                            modifier = Modifier.weight(1f),
                                            verticalArrangement = Arrangement.spacedBy(10.dp)
                                        ) {
                                            DailyForecastSection(
                                                daily = data.daily,
                                                useFahrenheit = uiState.useFahrenheit
                                            )
                                            GlassCard(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .clickable(onClick = onOpenForecast)
                                                    .testTag("today_open_forecast_button")
                                            ) {
                                                Text(
                                                    text = "Xem chi tiết dự báo 7 ngày & bình minh →",
                                                    style = MaterialTheme.typography.labelLarge,
                                                    color = SkyAzure,
                                                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp)
                                                )
                                            }
                                        }
                                        Column(
                                            modifier = Modifier.weight(1f),
                                            verticalArrangement = Arrangement.spacedBy(14.dp)
                                        ) {
                                            WeatherMetricGrid(data = data)
                                            SunCycleCard(
                                                sunriseLabel = data.sunriseLabel,
                                                sunsetLabel = data.sunsetLabel,
                                                sunProgressFraction = data.sunProgressFraction,
                                                isDay = data.current.isDay
                                            )
                                            data.airQuality?.let { aqi ->
                                                Box(
                                                    modifier = Modifier
                                                        .fillMaxWidth()
                                                        .clickable(onClick = onOpenAirQuality)
                                                        .testTag("today_aqi_card")
                                                ) {
                                                    AqiGaugeCard(
                                                        airQuality = aqi,
                                                        showFullPollutants = false
                                                    )
                                                }
                                            }
                                        }
                                    }
                                } else {
                                    WeatherMetricGrid(data = data)
                                    SunCycleCard(
                                        sunriseLabel = data.sunriseLabel,
                                        sunsetLabel = data.sunsetLabel,
                                        sunProgressFraction = data.sunProgressFraction,
                                        isDay = data.current.isDay
                                    )
                                    data.airQuality?.let { aqi ->
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clickable(onClick = onOpenAirQuality)
                                                .testTag("today_aqi_card")
                                        ) {
                                            AqiGaugeCard(
                                                airQuality = aqi,
                                                showFullPollutants = false
                                            )
                                        }
                                    }
                                    DailyForecastSection(
                                        daily = data.daily,
                                        useFahrenheit = uiState.useFahrenheit
                                    )
                                    GlassCard(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable(onClick = onOpenForecast)
                                            .testTag("today_open_forecast_button")
                                    ) {
                                        Text(
                                            text = "Xem chi tiết dự báo 7 ngày & bình minh →",
                                            style = MaterialTheme.typography.labelLarge,
                                            color = SkyAzure,
                                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
