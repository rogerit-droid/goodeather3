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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.DirectionsRun
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Masks
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.example.ui.components.AqiGaugeCard
import com.example.ui.components.GlassCard
import com.example.ui.components.aqiColorForValue
import com.example.ui.theme.AqiGood
import com.example.ui.theme.AqiHazardous
import com.example.ui.theme.AqiModerate
import com.example.ui.theme.AqiSensitive
import com.example.ui.theme.AqiUnhealthy
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.MintTeal
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.data.model.WeatherScene
import com.example.ui.viewmodel.WeatherLoadState
import com.example.ui.viewmodel.WeatherUiState

@Composable
fun AirQualityScreen(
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
            val aqi = data.airQuality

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
                                text = "Không khí · ${data.city.name}",
                                style = MaterialTheme.typography.headlineMedium,
                                color = SoftIceWhite
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = if (aqi != null) {
                                    "US AQI ${aqi.usAqi} · EU AQI ${aqi.europeanAqi} · ${aqi.categoryVi}"
                                } else {
                                    "Đang cập nhật dữ liệu không khí"
                                },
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
                        if (aqi != null) {
                            AqiGaugeCard(
                                airQuality = aqi,
                                showFullPollutants = true
                            )

                            val accent = aqiColorForValue(aqi.usAqi)
                            GlassCard(modifier = Modifier.fillMaxWidth()) {
                                Column(
                                    modifier = Modifier.padding(18.dp),
                                    verticalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Text(
                                        text = "Khuyến nghị sinh hoạt",
                                        style = MaterialTheme.typography.titleMedium,
                                        color = SoftIceWhite
                                    )

                                    AdviceRow(
                                        icon = Icons.Rounded.DirectionsRun,
                                        tint = MintTeal,
                                        title = "Vận động ngoài trời",
                                        desc = if (aqi.usAqi <= 100) {
                                            "Phù hợp chạy bộ, đạp xe và các hoạt động ngoài trời."
                                        } else {
                                            "Nên chuyển sang tập luyện trong nhà hoặc giảm cường độ."
                                        }
                                    )

                                    AdviceRow(
                                        icon = Icons.Rounded.Masks,
                                        tint = accent,
                                        title = "Bảo vệ hô hấp",
                                        desc = if (aqi.usAqi <= 100) {
                                            "Không bắt buộc đeo khẩu trang chống bụi mịn."
                                        } else {
                                            "Nên đeo khẩu trang lọc bụi mịn PM2.5 khi di chuyển ngoài đường."
                                        }
                                    )

                                    AdviceRow(
                                        icon = Icons.Rounded.Home,
                                        tint = SunGold,
                                        title = "Không gian trong nhà",
                                        desc = if (aqi.usAqi <= 100) {
                                            "Có thể mở cửa sổ thông gió tự nhiên đón khí trời."
                                        } else {
                                            "Hạn chế mở cửa giờ cao điểm và sử dụng lọc không khí nếu có."
                                        }
                                    )
                                }
                            }
                        }

                        // AQI Reference Legend
                        GlassCard(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                modifier = Modifier.padding(18.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = "Thang đo chuẩn US AQI",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = SoftIceWhite
                                )
                                AqiLegendRow("0 – 50", "Tốt", AqiGood)
                                AqiLegendRow("51 – 100", "Trung bình", AqiModerate)
                                AqiLegendRow("101 – 150", "Kém (nhạy cảm)", AqiSensitive)
                                AqiLegendRow("151 – 200", "Xấu", AqiUnhealthy)
                                AqiLegendRow("201+", "Rất xấu / Nguy hại", AqiHazardous)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun AdviceRow(
    icon: ImageVector,
    tint: Color,
    title: String,
    desc: String
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Box(
            modifier = Modifier
                .size(38.dp)
                .clip(CircleShape)
                .background(tint.copy(alpha = 0.16f)),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = title,
                tint = tint,
                modifier = Modifier.size(20.dp)
            )
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelLarge,
                color = SoftIceWhite
            )
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = desc,
                style = MaterialTheme.typography.bodyMedium,
                color = MutedSlateText
            )
        }
    }
}

@Composable
private fun AqiLegendRow(
    range: String,
    label: String,
    color: Color
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(12.dp)
                    .clip(CircleShape)
                    .background(color)
            )
            Text(
                text = label,
                style = MaterialTheme.typography.bodyMedium,
                color = SoftIceWhite
            )
        }
        Text(
            text = range,
            style = MaterialTheme.typography.labelMedium,
            color = MutedSlateText
        )
    }
}
