package com.example.ui.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material.icons.rounded.CloudQueue
import androidx.compose.material.icons.rounded.Compress
import androidx.compose.material.icons.rounded.Opacity
import androidx.compose.material.icons.rounded.Umbrella
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import com.example.data.model.WeatherDashboardData
import com.example.ui.theme.MintTeal
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.viewmodel.windDirectionLabelVi
import kotlin.math.roundToInt

@Composable
fun WeatherMetricGrid(
    data: WeatherDashboardData,
    modifier: Modifier = Modifier
) {
    val current = data.current
    val uvLabel = when {
        data.todayUvMax < 3.0 -> "Thấp (${data.todayUvMax.roundToInt()})"
        data.todayUvMax < 6.0 -> "Trung bình (${data.todayUvMax.roundToInt()})"
        data.todayUvMax < 8.0 -> "Cao (${data.todayUvMax.roundToInt()})"
        data.todayUvMax < 11.0 -> "Rất cao (${data.todayUvMax.roundToInt()})"
        else -> "Cực độ (${data.todayUvMax.roundToInt()})"
    }

    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricTile(
                icon = Icons.Rounded.Opacity,
                iconTint = SkyAzure,
                label = "Độ ẩm",
                value = "${current.humidityPercent}%",
                subtitle = if (current.humidityPercent >= 80) "Không khí ẩm" else "Khá dễ chịu",
                modifier = Modifier.weight(1f)
            )
            MetricTile(
                icon = Icons.Rounded.Air,
                iconTint = MintTeal,
                label = "Tốc độ gió",
                value = "${current.windSpeedKmh.roundToInt()} km/h",
                subtitle = "Hướng ${windDirectionLabelVi(current.windDirectionDeg)}",
                modifier = Modifier.weight(1f)
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricTile(
                icon = Icons.Rounded.WbSunny,
                iconTint = SunGold,
                label = "Chỉ số UV tối đa",
                value = uvLabel,
                subtitle = if (data.todayUvMax >= 6.0) "Nên che chắn nắng" else "An toàn ngoài trời",
                modifier = Modifier.weight(1f)
            )
            MetricTile(
                icon = Icons.Rounded.Compress,
                iconTint = Color(0xFFC084FC),
                label = "Áp suất",
                value = "${current.pressureHpa.roundToInt()} hPa",
                subtitle = if (current.pressureHpa >= 1013) "Khí áp ổn định" else "Áp suất nhẹ",
                modifier = Modifier.weight(1f)
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricTile(
                icon = Icons.Rounded.CloudQueue,
                iconTint = Color(0xFFCBD5E1),
                label = "Mây che phủ",
                value = "${current.cloudCoverPercent}%",
                subtitle = if (current.cloudCoverPercent > 65) "Nhiều mây" else "Trời thoáng đãng",
                modifier = Modifier.weight(1f)
            )
            MetricTile(
                icon = Icons.Rounded.Umbrella,
                iconTint = Color(0xFF60A5FA),
                label = "Lượng mưa",
                value = String.format("%.1f mm", current.precipitationMm),
                subtitle = if (current.precipitationMm > 0.0) "Đang có mưa" else "Khô ráo hiện tại",
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun MetricTile(
    icon: ImageVector,
    iconTint: Color,
    label: String,
    value: String,
    subtitle: String,
    modifier: Modifier = Modifier
) {
    GlassCard(
        modifier = modifier,
        cornerRadius = 20.dp
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = iconTint,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelMedium,
                    color = MutedSlateText
                )
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.titleLarge,
                color = SoftIceWhite
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.labelSmall,
                color = MutedSlateText
            )
        }
    }
}
