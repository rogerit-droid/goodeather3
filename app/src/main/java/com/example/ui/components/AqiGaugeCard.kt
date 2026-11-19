package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Air
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.AirQualityInfo
import com.example.ui.theme.AqiGood
import com.example.ui.theme.AqiHazardous
import com.example.ui.theme.AqiModerate
import com.example.ui.theme.AqiSensitive
import com.example.ui.theme.AqiUnhealthy
import com.example.ui.theme.AqiVeryUnhealthy
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SoftIceWhite
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun AqiGaugeCard(
    airQuality: AirQualityInfo,
    showFullPollutants: Boolean,
    modifier: Modifier = Modifier
) {
    val accent = aqiColorForValue(airQuality.usAqi)

    GlassCard(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(20.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Air,
                    contentDescription = null,
                    tint = accent,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    text = "Chất lượng không khí (US AQI)",
                    style = MaterialTheme.typography.titleMedium,
                    color = SoftIceWhite
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(18.dp)
            ) {
                // Radial AQI Gauge
                Box(
                    modifier = Modifier.size(132.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Canvas(modifier = Modifier.matchParentSize()) {
                        val strokeW = 12.dp.toPx()
                        val inset = strokeW / 2f + 4.dp.toPx()
                        val arcSize = Size(size.width - inset * 2f, size.height - inset * 2f)
                        val topLeft = Offset(inset, inset)

                        drawArc(
                            color = Color(0x26FFFFFF),
                            startAngle = 150f,
                            sweepAngle = 240f,
                            useCenter = false,
                            topLeft = topLeft,
                            size = arcSize,
                            style = Stroke(width = strokeW, cap = StrokeCap.Round)
                        )

                        val fraction = (airQuality.usAqi.toFloat() / 300f).coerceIn(0.03f, 1f)
                        val sweep = 240f * fraction

                        drawArc(
                            brush = Brush.sweepGradient(
                                colors = listOf(
                                    AqiGood,
                                    AqiModerate,
                                    AqiSensitive,
                                    AqiUnhealthy,
                                    AqiVeryUnhealthy,
                                    AqiHazardous
                                )
                            ),
                            startAngle = 150f,
                            sweepAngle = sweep,
                            useCenter = false,
                            topLeft = topLeft,
                            size = arcSize,
                            style = Stroke(width = strokeW, cap = StrokeCap.Round)
                        )

                        val endAngleDeg = 150.0 + sweep.toDouble()
                        val rad = endAngleDeg * PI / 180.0
                        val r = arcSize.width / 2f
                        val cx = size.width / 2f + (r * cos(rad)).toFloat()
                        val cy = size.height / 2f + (r * sin(rad)).toFloat()

                        drawCircle(
                            color = SoftIceWhite,
                            radius = 6.dp.toPx(),
                            center = Offset(cx, cy)
                        )
                    }

                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "${airQuality.usAqi}",
                            style = MaterialTheme.typography.headlineMedium,
                            color = SoftIceWhite,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = airQuality.categoryVi,
                            style = MaterialTheme.typography.labelMedium,
                            color = accent,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Đánh giá: ${airQuality.categoryVi}",
                        style = MaterialTheme.typography.titleMedium,
                        color = accent
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = airQuality.adviceVi,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MutedSlateText
                    )
                }
            }

            if (showFullPollutants) {
                Spacer(modifier = Modifier.height(18.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    PollutantChip(
                        label = "PM2.5",
                        value = String.format("%.1f µg/m³", airQuality.pm25),
                        modifier = Modifier.weight(1f)
                    )
                    PollutantChip(
                        label = "PM10",
                        value = String.format("%.1f µg/m³", airQuality.pm10),
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(modifier = Modifier.height(10.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    PollutantChip(
                        label = "O₃ (Ozone)",
                        value = String.format("%.1f µg/m³", airQuality.ozone),
                        modifier = Modifier.weight(1f)
                    )
                    PollutantChip(
                        label = "NO₂",
                        value = String.format("%.1f µg/m³", airQuality.no2),
                        modifier = Modifier.weight(1f)
                    )
                }
            }
        }
    }
}

@Composable
private fun PollutantChip(
    label: String,
    value: String,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(16.dp))
            .background(Color(0x1FFFFFFF))
            .padding(horizontal = 14.dp, vertical = 12.dp)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MutedSlateText
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = value,
            style = MaterialTheme.typography.titleMedium,
            color = SoftIceWhite
        )
    }
}
