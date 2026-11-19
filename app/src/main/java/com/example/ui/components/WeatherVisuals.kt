package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AcUnit
import androidx.compose.material.icons.rounded.Cloud
import androidx.compose.material.icons.rounded.FilterDrama
import androidx.compose.material.icons.rounded.Grain
import androidx.compose.material.icons.rounded.NightsStay
import androidx.compose.material.icons.rounded.Thunderstorm
import androidx.compose.material.icons.rounded.WaterDrop
import androidx.compose.material.icons.rounded.WbCloudy
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.example.data.model.WeatherCondition
import com.example.ui.theme.AqiGood
import com.example.ui.theme.AqiHazardous
import com.example.ui.theme.AqiModerate
import com.example.ui.theme.AqiSensitive
import com.example.ui.theme.AqiUnhealthy
import com.example.ui.theme.AqiVeryUnhealthy
import com.example.ui.theme.CardGlassBorder
import com.example.ui.theme.CardGlassDark
import com.example.ui.theme.MintTeal
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SunGold

fun WeatherCondition.toIconAndTint(): Pair<ImageVector, Color> = when (this) {
    WeatherCondition.SUNNY -> Icons.Rounded.WbSunny to SunGold
    WeatherCondition.PARTLY_CLOUDY -> Icons.Rounded.WbCloudy to Color(0xFFFCD34D)
    WeatherCondition.CLOUDY -> Icons.Rounded.Cloud to Color(0xFFCBD5E1)
    WeatherCondition.FOGGY -> Icons.Rounded.FilterDrama to Color(0xFF94A3B8)
    WeatherCondition.DRIZZLE -> Icons.Rounded.Grain to MintTeal
    WeatherCondition.RAIN -> Icons.Rounded.WaterDrop to SkyAzure
    WeatherCondition.HEAVY_RAIN -> Icons.Rounded.WaterDrop to Color(0xFF60A5FA)
    WeatherCondition.THUNDERSTORM -> Icons.Rounded.Thunderstorm to Color(0xFFFBBF24)
    WeatherCondition.NIGHT_CLEAR -> Icons.Rounded.NightsStay to Color(0xFFE0E7FF)
    WeatherCondition.NIGHT_CLOUDY -> Icons.Rounded.Cloud to Color(0xFFA5B4FC)
}

fun aqiColorForValue(usAqi: Int): Color = when {
    usAqi <= 50 -> AqiGood
    usAqi <= 100 -> AqiModerate
    usAqi <= 150 -> AqiSensitive
    usAqi <= 200 -> AqiUnhealthy
    usAqi <= 300 -> AqiVeryUnhealthy
    else -> AqiHazardous
}

@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 24.dp,
    containerColor: Color = CardGlassDark,
    borderColor: Color = CardGlassBorder,
    content: @Composable () -> Unit
) {
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(cornerRadius),
        color = containerColor,
        border = BorderStroke(1.dp, borderColor),
        tonalElevation = 2.dp
    ) {
        content()
    }
}
