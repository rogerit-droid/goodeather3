package com.example.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.WbTwilight
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.theme.WarmAmber
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun SunCycleCard(
    sunriseLabel: String,
    sunsetLabel: String,
    sunProgressFraction: Float,
    isDay: Boolean,
    modifier: Modifier = Modifier
) {
    GlassCard(modifier = modifier.fillMaxWidth()) {
        Column(modifier = Modifier.padding(18.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = Icons.Rounded.WbTwilight,
                    contentDescription = null,
                    tint = SunGold,
                    modifier = Modifier.size(18.dp)
                )
                Text(
                    text = "Chu kỳ Mặt Trời",
                    style = MaterialTheme.typography.titleMedium,
                    color = SoftIceWhite
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            Canvas(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(112.dp)
            ) {
                val padX = 24.dp.toPx()
                val horizonY = size.height - 14.dp.toPx()
                val arcWidth = (size.width - padX * 2).coerceAtLeast(10f)
                val arcRadius = (arcWidth / 2f).coerceAtMost(size.height - 26.dp.toPx())
                val centerX = size.width / 2f

                // Horizon baseline
                drawLine(
                    color = Color(0x33FFFFFF),
                    start = Offset(padX - 8.dp.toPx(), horizonY),
                    end = Offset(size.width - padX + 8.dp.toPx(), horizonY),
                    strokeWidth = 1.5.dp.toPx(),
                    pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
                )

                val arcTopLeft = Offset(centerX - arcRadius, horizonY - arcRadius)
                val arcSize = Size(arcRadius * 2f, arcRadius * 2f)

                // Full background arc
                drawArc(
                    color = Color(0x33FFFFFF),
                    startAngle = 180f,
                    sweepAngle = 180f,
                    useCenter = false,
                    topLeft = arcTopLeft,
                    size = arcSize,
                    style = Stroke(width = 3.dp.toPx(), cap = StrokeCap.Round)
                )

                val clampedProgress = sunProgressFraction.coerceIn(0f, 1f)
                if (isDay && clampedProgress > 0f) {
                    drawArc(
                        brush = Brush.horizontalGradient(listOf(WarmAmber, SunGold)),
                        startAngle = 180f,
                        sweepAngle = 180f * clampedProgress,
                        useCenter = false,
                        topLeft = arcTopLeft,
                        size = arcSize,
                        style = Stroke(width = 4.dp.toPx(), cap = StrokeCap.Round)
                    )

                    val angleRad = PI * (1.0 - clampedProgress.toDouble())
                    val sunX = centerX + (arcRadius * cos(angleRad)).toFloat()
                    val sunY = horizonY - (arcRadius * sin(angleRad)).toFloat()

                    drawCircle(
                        color = SunGold.copy(alpha = 0.25f),
                        radius = 15.dp.toPx(),
                        center = Offset(sunX, sunY)
                    )
                    drawCircle(
                        color = SunGold,
                        radius = 7.dp.toPx(),
                        center = Offset(sunX, sunY)
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = "Bình minh",
                        style = MaterialTheme.typography.labelSmall,
                        color = MutedSlateText
                    )
                    Text(
                        text = sunriseLabel,
                        style = MaterialTheme.typography.titleMedium,
                        color = SoftIceWhite
                    )
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = "Hoàng hôn",
                        style = MaterialTheme.typography.labelSmall,
                        color = MutedSlateText
                    )
                    Text(
                        text = sunsetLabel,
                        style = MaterialTheme.typography.titleMedium,
                        color = SoftIceWhite
                    )
                }
            }
        }
    }
}
