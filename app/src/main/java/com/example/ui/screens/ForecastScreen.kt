package com.example.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.example.ui.components.DailyForecastSection
import com.example.ui.components.GlassCard
import com.example.ui.components.HourlyForecastSection
import com.example.ui.components.SunCycleCard
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.data.model.WeatherScene
import com.example.ui.viewmodel.WeatherLoadState
import com.example.ui.viewmodel.WeatherUiState
import com.example.ui.viewmodel.formatTempLabel

@Composable
fun ForecastScreen(
    uiState: WeatherUiState,
    activeScene: WeatherScene,
    contentPadding: PaddingValues,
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
                CircularProgressIndicator(color = SkyAzure)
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
                Text(
                    text = loadState.message,
                    style = MaterialTheme.typography.bodyLarge,
                    color = MutedSlateText
                )
            }
        }

        is WeatherLoadState.Success -> {
            val data = loadState.data
            LazyColumn(
                modifier = modifier.fillMaxSize(),
                contentPadding = PaddingValues(bottom = contentPadding.calculateBottomPadding() + 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                item {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(172.dp)
                            .clip(RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp))
                    ) {
                        Image(
                            painter = painterResource(id = activeScene.drawableRes),
                            contentDescription = data.city.name,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color(0x990A1929), DeepNavy)
                                    )
                                )
                        )
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .statusBarsPadding()
                                .padding(horizontal = 20.dp, vertical = 16.dp),
                            verticalArrangement = Arrangement.Bottom
                        ) {
                            Text(
                                text = "Dự báo mở rộng · ${data.city.name}",
                                style = MaterialTheme.typography.headlineMedium,
                                color = SoftIceWhite
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Hiện tại ${formatTempLabel(data.current.temperatureC, uiState.useFahrenheit)} · ${data.current.condition.labelVi}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MutedSlateText
                            )
                        }
                    }
                }

                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 900.dp)
                            .padding(horizontal = 16.dp, vertical = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        DailyForecastSection(
                            daily = data.daily,
                            useFahrenheit = uiState.useFahrenheit,
                            expandable = true
                        )

                        HourlyForecastSection(
                            hourly = data.hourly,
                            useFahrenheit = uiState.useFahrenheit
                        )

                        SunCycleCard(
                            sunriseLabel = data.sunriseLabel,
                            sunsetLabel = data.sunsetLabel,
                            sunProgressFraction = data.sunProgressFraction,
                            isDay = data.current.isDay
                        )

                        GlassCard(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(16.dp),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = "Mẹo: Chạm vào từng ngày để xem bình minh, hoàng hôn và tia UV.",
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MutedSlateText
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
