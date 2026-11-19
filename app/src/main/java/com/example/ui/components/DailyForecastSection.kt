package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.WaterDrop
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.DailyForecastItem
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.theme.WarmAmber
import com.example.ui.viewmodel.formatTempValue
import kotlin.math.roundToInt

@Composable
fun DailyForecastSection(
    daily: List<DailyForecastItem>,
    useFahrenheit: Boolean,
    expandable: Boolean = true,
    modifier: Modifier = Modifier
) {
    if (daily.isEmpty()) return

    val weekMin = daily.minOf { it.minTempC }
    val weekMax = daily.maxOf { it.maxTempC }
    val weekSpan = (weekMax - weekMin).coerceAtLeast(1.0)
    var expandedIsoDate by remember { mutableStateOf<String?>(null) }

    GlassCard(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.CalendarMonth,
                    contentDescription = null,
                    tint = SunGold,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = "Dự báo 7 ngày tới",
                    style = MaterialTheme.typography.titleMedium,
                    color = SoftIceWhite
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            daily.forEachIndexed { index, day ->
                val isExpanded = expandable && expandedIsoDate == day.isoDate
                val (icon, tint) = day.condition.toIconAndTint()

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .clickable(enabled = expandable) {
                            expandedIsoDate = if (isExpanded) null else day.isoDate
                        }
                        .padding(vertical = 10.dp, horizontal = 4.dp)
                        .testTag("daily_forecast_row_${day.isoDate}")
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.width(86.dp)) {
                            Text(
                                text = day.dayLabel,
                                style = MaterialTheme.typography.labelLarge,
                                color = SoftIceWhite,
                                fontWeight = if (index == 0) FontWeight.Bold else FontWeight.SemiBold
                            )
                            Text(
                                text = day.dateLabel,
                                style = MaterialTheme.typography.labelSmall,
                                color = MutedSlateText
                            )
                        }

                        Row(
                            modifier = Modifier.width(64.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = icon,
                                contentDescription = day.condition.labelVi,
                                tint = tint,
                                modifier = Modifier.size(22.dp)
                            )
                            if (day.precipitationProbabilityMax >= 10) {
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    text = "${day.precipitationProbabilityMax}%",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = SkyAzure
                                )
                            }
                        }

                        Text(
                            text = "${formatTempValue(day.minTempC, useFahrenheit)}°",
                            style = MaterialTheme.typography.labelLarge,
                            color = Color(0xFF93C5FD),
                            modifier = Modifier.width(34.dp)
                        )

                        // Proportional temperature range bar
                        val startFrac = ((day.minTempC - weekMin) / weekSpan).toFloat().coerceIn(0f, 0.85f)
                        val endFrac = ((day.maxTempC - weekMin) / weekSpan).toFloat().coerceIn(startFrac + 0.1f, 1f)

                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .height(6.dp)
                                .clip(RoundedCornerShape(50))
                                .background(Color(0x22FFFFFF))
                        ) {
                            Row(modifier = Modifier.fillMaxWidth()) {
                                if (startFrac > 0f) {
                                    Spacer(modifier = Modifier.weight(startFrac.coerceAtLeast(0.001f)))
                                }
                                Box(
                                    modifier = Modifier
                                        .weight((endFrac - startFrac).coerceAtLeast(0.08f))
                                        .height(6.dp)
                                        .clip(RoundedCornerShape(50))
                                        .background(
                                            Brush.horizontalGradient(
                                                listOf(SkyAzure, SunGold, WarmAmber)
                                            )
                                        )
                                )
                                val remain = (1f - endFrac).coerceAtLeast(0f)
                                if (remain > 0f) {
                                    Spacer(modifier = Modifier.weight(remain.coerceAtLeast(0.001f)))
                                }
                            }
                        }

                        Spacer(modifier = Modifier.width(10.dp))

                        Text(
                            text = "${formatTempValue(day.maxTempC, useFahrenheit)}°",
                            style = MaterialTheme.typography.labelLarge,
                            color = SoftIceWhite
                        )
                    }

                    AnimatedVisibility(visible = isExpanded) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 10.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0x1FFFFFFF))
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column {
                                Text(
                                    text = day.condition.labelVi,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = SoftIceWhite
                                )
                                Text(
                                    text = "Mưa ${day.precipitationProbabilityMax}% · UV ${day.uvIndexMax.roundToInt()}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = MutedSlateText
                                )
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text(
                                    text = "Bình minh ${day.sunriseTime}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color(0xFFFDE68A)
                                )
                                Text(
                                    text = "Hoàng hôn ${day.sunsetTime}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color(0xFFBAE6FD)
                                )
                            }
                        }
                    }
                }

                if (index < daily.lastIndex) {
                    HorizontalDivider(color = Color(0x16FFFFFF))
                }
            }
        }
    }
}
