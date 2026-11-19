package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.WaterDrop
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.HourlyForecastItem
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SubtleSlateText
import com.example.ui.theme.SunGold
import com.example.ui.viewmodel.formatTempLabel
import com.example.ui.viewmodel.formatTempValue

@Composable
fun HourlyForecastSection(
    hourly: List<HourlyForecastItem>,
    useFahrenheit: Boolean,
    modifier: Modifier = Modifier
) {
    if (hourly.isEmpty()) return

    val chartItems = hourly.take(10)

    GlassCard(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.Schedule,
                    contentDescription = null,
                    tint = SkyAzure,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = "Diễn biến theo giờ",
                    style = MaterialTheme.typography.titleMedium,
                    color = SoftIceWhite
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Smooth temperature spline chart
            HourlySplineCanvas(
                items = chartItems,
                useFahrenheit = useFahrenheit,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(110.dp)
            )

            Spacer(modifier = Modifier.height(12.dp))

            // Horizontal scrollable hourly cards
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                hourly.forEach { item ->
                    val (icon, tint) = item.condition.toIconAndTint()
                    val containerBg = if (item.isNow) {
                        SkyAzure.copy(alpha = 0.24f)
                    } else {
                        Color(0x26FFFFFF)
                    }
                    Column(
                        modifier = Modifier
                            .width(74.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(containerBg)
                            .padding(vertical = 12.dp, horizontal = 8.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = item.hourLabel,
                            style = MaterialTheme.typography.labelMedium,
                            color = if (item.isNow) SkyAzure else MutedSlateText,
                            fontWeight = if (item.isNow) FontWeight.Bold else FontWeight.Medium
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Icon(
                            imageVector = icon,
                            contentDescription = item.condition.labelVi,
                            tint = tint,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        if (item.precipitationProbability > 0) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Rounded.WaterDrop,
                                    contentDescription = "Khả năng mưa",
                                    tint = SkyAzure,
                                    modifier = Modifier.size(11.dp)
                                )
                                Spacer(modifier = Modifier.width(2.dp))
                                Text(
                                    text = "${item.precipitationProbability}%",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = SkyAzure
                                )
                            }
                        } else {
                            Text(
                                text = "0%",
                                style = MaterialTheme.typography.labelSmall,
                                color = SubtleSlateText
                            )
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = formatTempLabel(item.temperatureC, useFahrenheit),
                            style = MaterialTheme.typography.titleMedium,
                            color = SoftIceWhite
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun HourlySplineCanvas(
    items: List<HourlyForecastItem>,
    useFahrenheit: Boolean,
    modifier: Modifier = Modifier
) {
    if (items.size < 2) return
    val temps = items.map { formatTempValue(it.temperatureC, useFahrenheit).toFloat() }
    val minTemp = (temps.minOrNull() ?: 0f) - 1.5f
    val maxTemp = (temps.maxOrNull() ?: 1f) + 1.5f
    val tempSpan = (maxTemp - minTemp).coerceAtLeast(1f)

    Column(modifier = modifier) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
        ) {
            Canvas(modifier = Modifier.matchParentSize()) {
                val horizontalPadding = 16.dp.toPx()
                val verticalTop = 14.dp.toPx()
                val verticalBottom = 14.dp.toPx()
                val usableWidth = (size.width - horizontalPadding * 2).coerceAtLeast(1f)
                val usableHeight = (size.height - verticalTop - verticalBottom).coerceAtLeast(1f)

                val points = temps.mapIndexed { index, temp ->
                    val x = horizontalPadding + (index.toFloat() / (temps.size - 1)) * usableWidth
                    val norm = (temp - minTemp) / tempSpan
                    val y = verticalTop + (1f - norm) * usableHeight
                    Offset(x, y)
                }

                val linePath = Path().apply {
                    moveTo(points.first().x, points.first().y)
                    for (i in 0 until points.size - 1) {
                        val p0 = points[i]
                        val p1 = points[i + 1]
                        val midX = (p0.x + p1.x) / 2f
                        cubicTo(midX, p0.y, midX, p1.y, p1.x, p1.y)
                    }
                }

                val fillPath = Path().apply {
                    addPath(linePath)
                    lineTo(points.last().x, size.height)
                    lineTo(points.first().x, size.height)
                    close()
                }

                drawPath(
                    path = fillPath,
                    brush = Brush.verticalGradient(
                        colors = listOf(
                            SkyAzure.copy(alpha = 0.32f),
                            SkyAzure.copy(alpha = 0.02f)
                        )
                    )
                )

                drawPath(
                    path = linePath,
                    brush = Brush.horizontalGradient(
                        colors = listOf(SkyAzure, SunGold, SkyAzure)
                    ),
                    style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round)
                )

                points.forEachIndexed { idx, pt ->
                    drawCircle(
                        color = if (idx == 0) SunGold else SkyAzure,
                        radius = if (idx == 0) 5.dp.toPx() else 3.5.dp.toPx(),
                        center = pt
                    )
                    if (idx == 0) {
                        drawCircle(
                            color = SunGold.copy(alpha = 0.30f),
                            radius = 9.dp.toPx(),
                            center = pt
                        )
                    }
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            listOf(0, items.size / 3, (items.size * 2) / 3, items.lastIndex)
                .distinct()
                .forEach { idx ->
                    val item = items[idx]
                    Text(
                        text = "${item.hourLabel} · ${formatTempValue(item.temperatureC, useFahrenheit)}°",
                        style = MaterialTheme.typography.labelSmall,
                        color = MutedSlateText
                    )
                }
        }
    }
}
