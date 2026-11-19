package com.example.ui.components

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material.icons.rounded.Bookmark
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material.icons.rounded.MyLocation
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.CityLocation
import com.example.data.model.WeatherDashboardData
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.viewmodel.formatTempLabel
import com.example.ui.viewmodel.formatTempValue

@Composable
fun WeatherArtHeroCard(
    data: WeatherDashboardData,
    activeScene: com.example.data.model.WeatherScene,
    savedCities: List<CityLocation>,
    useFahrenheit: Boolean,
    isSaved: Boolean,
    isRefreshing: Boolean,
    isLocating: Boolean,
    onSelectCity: (CityLocation) -> Unit,
    onOpenCitySearch: () -> Unit,
    onUseGps: () -> Unit,
    onRefresh: () -> Unit,
    onToggleUnit: () -> Unit,
    onToggleSaveCity: () -> Unit,
    modifier: Modifier = Modifier
) {
    val (conditionIcon, conditionTint) = data.current.condition.toIconAndTint()

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(bottomStart = 32.dp, bottomEnd = 32.dp))
    ) {
        Crossfade(
            targetState = activeScene,
            animationSpec = tween(durationMillis = 650),
            modifier = Modifier.matchParentSize(),
            label = "weather_hero_scene"
        ) { scene ->
            Image(
                painter = painterResource(id = scene.drawableRes),
                contentDescription = data.current.condition.labelVi,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }

        // Rich atmospheric gradient scrim for legibility across sunny, cloudy, rain, night scenes
        Box(
            modifier = Modifier
                .matchParentSize()
                .background(
                    Brush.verticalGradient(
                        0.0f to Color(0xAA081421),
                        0.45f to Color(0x55081421),
                        0.78f to Color(0xBB091829),
                        1.0f to DeepNavy
                    )
                )
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 20.dp, vertical = 12.dp)
        ) {
            // Top Action Bar
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Surface(
                    shape = RoundedCornerShape(50),
                    color = Color(0x660B1A2B),
                    modifier = Modifier
                        .weight(1f, fill = false)
                        .clip(RoundedCornerShape(50))
                        .clickable(onClick = onOpenCitySearch)
                        .minimumInteractiveComponentSize()
                        .testTag("hero_city_search_pill")
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = if (data.city.isCurrentGps) Icons.Rounded.MyLocation else Icons.Rounded.LocationOn,
                            contentDescription = "Địa điểm",
                            tint = SunGold,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = data.city.name,
                            style = MaterialTheme.typography.titleMedium,
                            color = SoftIceWhite,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Icon(
                            imageVector = Icons.Rounded.Search,
                            contentDescription = "Tìm thành phố",
                            tint = Color(0xCCFFFFFF),
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.width(8.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Surface(
                        shape = CircleShape,
                        color = Color(0x660B1A2B),
                        modifier = Modifier
                            .clip(CircleShape)
                            .clickable(onClick = onToggleUnit)
                            .minimumInteractiveComponentSize()
                            .testTag("unit_toggle_button")
                    ) {
                        Box(
                            modifier = Modifier.size(40.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = if (useFahrenheit) "°F" else "°C",
                                style = MaterialTheme.typography.labelLarge,
                                color = SoftIceWhite,
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }

                    IconButton(
                        onClick = onUseGps,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(Color(0x660B1A2B))
                            .testTag("gps_location_button")
                    ) {
                        if (isLocating) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(18.dp),
                                strokeWidth = 2.dp,
                                color = SkyAzure
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.MyLocation,
                                contentDescription = "Vị trí hiện tại",
                                tint = SoftIceWhite,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }

                    IconButton(
                        onClick = onToggleSaveCity,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(Color(0x660B1A2B))
                            .testTag("save_city_button")
                    ) {
                        Icon(
                            imageVector = if (isSaved) Icons.Rounded.Bookmark else Icons.Outlined.BookmarkBorder,
                            contentDescription = if (isSaved) "Đã lưu địa điểm" else "Lưu địa điểm",
                            tint = if (isSaved) SunGold else SoftIceWhite,
                            modifier = Modifier.size(20.dp)
                        )
                    }

                    IconButton(
                        onClick = onRefresh,
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(Color(0x660B1A2B))
                            .testTag("refresh_weather_button")
                    ) {
                        if (isRefreshing) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(18.dp),
                                strokeWidth = 2.dp,
                                color = SoftIceWhite
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Rounded.Refresh,
                                contentDescription = "Làm mới thời tiết",
                                tint = SoftIceWhite,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            // Quick Saved City Chips
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                savedCities.forEach { city ->
                    val selected = city.id == data.city.id
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (selected) SkyAzure.copy(alpha = 0.92f) else Color(0x550B1A2B),
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .clickable { onSelectCity(city) }
                            .testTag("quick_city_chip_${city.id}")
                    ) {
                        Text(
                            text = city.name,
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                            color = if (selected) DeepNavy else SoftIceWhite,
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(22.dp))

            // Main Temperature + Condition Readout
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    val subLocation = listOf(data.city.region, data.city.country)
                        .filter { it.isNotBlank() }
                        .joinToString(", ")
                    if (subLocation.isNotBlank()) {
                        Text(
                            text = subLocation,
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color(0xDCE2E8F0),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                    }

                    Row(verticalAlignment = Alignment.Top) {
                        Text(
                            text = "${formatTempValue(data.current.temperatureC, useFahrenheit)}",
                            style = MaterialTheme.typography.displayLarge,
                            color = SoftIceWhite
                        )
                        Text(
                            text = if (useFahrenheit) "°F" else "°C",
                            style = MaterialTheme.typography.headlineMedium,
                            color = SkyAzure,
                            modifier = Modifier.padding(top = 10.dp, start = 2.dp)
                        )
                    }

                    Spacer(modifier = Modifier.height(6.dp))

                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = conditionIcon,
                            contentDescription = data.current.condition.labelVi,
                            tint = conditionTint,
                            modifier = Modifier.size(22.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = data.current.condition.labelVi,
                            style = MaterialTheme.typography.titleMedium,
                            color = SoftIceWhite
                        )
                    }
                }

                // Right floating summary capsule
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color(0x77091727),
                    modifier = Modifier.padding(start = 12.dp)
                ) {
                    Column(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp),
                        horizontalAlignment = Alignment.End
                    ) {
                        Text(
                            text = "Cao ${formatTempLabel(data.todayHighC, useFahrenheit)}",
                            style = MaterialTheme.typography.labelLarge,
                            color = Color(0xFFFDE68A)
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Thấp ${formatTempLabel(data.todayLowC, useFahrenheit)}",
                            style = MaterialTheme.typography.labelLarge,
                            color = Color(0xFFBAE6FD)
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = "Cảm giác ${formatTempLabel(data.current.feelsLikeC, useFahrenheit)}",
                            style = MaterialTheme.typography.labelMedium,
                            color = Color(0xFFCBD5E1)
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Text(
                            text = "Cập nhật ${data.current.updatedTimeLabel}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF94A3B8)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Daily Contextual Advice Pill
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = Color(0x7A0B1B2D),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = data.current.condition.shortAdviceVi,
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xFFF1F5F9),
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
                )
            }
        }
    }
}
