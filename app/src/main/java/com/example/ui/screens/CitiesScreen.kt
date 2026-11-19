package com.example.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.MyLocation
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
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
import com.example.data.model.CityWeatherSummary
import com.example.data.model.VietnamPresetCities
import com.example.data.model.WeatherScene
import com.example.ui.components.GlassCard
import com.example.ui.components.toIconAndTint
import com.example.ui.theme.CardGlassBorder
import com.example.ui.theme.CardGlassDark
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.viewmodel.WeatherUiState
import com.example.ui.viewmodel.formatTempLabel

@Composable
fun CitiesScreen(
    uiState: WeatherUiState,
    contentPadding: PaddingValues,
    onSearchQueryChange: (String) -> Unit,
    onSelectCity: (CityLocation) -> Unit,
    onToggleSaveCity: (CityLocation) -> Unit,
    onRemoveCity: (CityLocation) -> Unit,
    onUseGps: () -> Unit,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .statusBarsPadding(),
        contentPadding = PaddingValues(
            start = 16.dp,
            end = 16.dp,
            top = 16.dp,
            bottom = contentPadding.calculateBottomPadding() + 24.dp
        ),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 900.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text(
                            text = "Thành phố & Tỉnh thành",
                            style = MaterialTheme.typography.headlineMedium,
                            color = SoftIceWhite
                        )
                        Text(
                            text = "Theo dõi thời tiết nhiều địa điểm cùng lúc",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MutedSlateText
                        )
                    }

                    Surface(
                        shape = RoundedCornerShape(50),
                        color = SkyAzure.copy(alpha = 0.2f),
                        modifier = Modifier
                            .clip(RoundedCornerShape(50))
                            .clickable(onClick = onUseGps)
                            .testTag("cities_gps_button")
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.MyLocation,
                                contentDescription = "Vị trí hiện tại",
                                tint = SkyAzure,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = "GPS",
                                style = MaterialTheme.typography.labelLarge,
                                color = SkyAzure
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                OutlinedTextField(
                    value = uiState.searchQuery,
                    onValueChange = onSearchQueryChange,
                    placeholder = {
                        Text(
                            text = "Tìm kiếm tỉnh thành Việt Nam hoặc thế giới…",
                            color = MutedSlateText
                        )
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Rounded.Search,
                            contentDescription = "Tìm kiếm",
                            tint = SkyAzure
                        )
                    },
                    trailingIcon = {
                        if (uiState.isSearching) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(18.dp),
                                strokeWidth = 2.dp,
                                color = SkyAzure
                            )
                        } else if (uiState.searchQuery.isNotEmpty()) {
                            IconButton(onClick = { onSearchQueryChange("") }) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = "Xóa tìm kiếm",
                                    tint = MutedSlateText
                                )
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(20.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = CardGlassDark,
                        unfocusedContainerColor = CardGlassDark,
                        focusedBorderColor = SkyAzure,
                        unfocusedBorderColor = CardGlassBorder,
                        focusedTextColor = SoftIceWhite,
                        unfocusedTextColor = SoftIceWhite
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("city_search_input")
                )
            }
        }

        // Live Search Results from Open-Meteo Geocoding
        if (uiState.searchQuery.trim().length >= 2) {
            if (uiState.searchResults.isEmpty() && !uiState.isSearching) {
                item {
                    GlassCard(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 900.dp)
                    ) {
                        Text(
                            text = "Không tìm thấy địa điểm phù hợp với \"${uiState.searchQuery}\".",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MutedSlateText,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            } else {
                items(uiState.searchResults, key = { it.id }) { result ->
                    val isAlreadySaved = uiState.savedCities.any { it.id == result.id }
                    GlassCard(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 900.dp)
                            .clip(RoundedCornerShape(24.dp))
                            .clickable { onSelectCity(result) }
                            .testTag("search_result_${result.id}")
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = result.name,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = SoftIceWhite
                                )
                                val subtitle = listOf(result.region, result.country)
                                    .filter { it.isNotBlank() }
                                    .joinToString(", ")
                                if (subtitle.isNotBlank()) {
                                    Text(
                                        text = subtitle,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MutedSlateText,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                }
                            }
                            IconButton(
                                onClick = {
                                    if (!isAlreadySaved) onToggleSaveCity(result)
                                    onSelectCity(result)
                                },
                                modifier = Modifier.testTag("add_city_button_${result.id}")
                            ) {
                                Icon(
                                    imageVector = if (isAlreadySaved) Icons.Rounded.CheckCircle else Icons.Rounded.Add,
                                    contentDescription = if (isAlreadySaved) "Đã lưu" else "Thêm thành phố",
                                    tint = if (isAlreadySaved) SunGold else SkyAzure
                                )
                            }
                        }
                    }
                }
            }
        }

        // Popular Vietnamese Cities quick add
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 900.dp)
            ) {
                Text(
                    text = "Điểm đến nổi bật tại Việt Nam",
                    style = MaterialTheme.typography.labelLarge,
                    color = MutedSlateText
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    VietnamPresetCities.allPopular.forEach { preset ->
                        val isSaved = uiState.savedCities.any { it.id == preset.id }
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = if (isSaved) Color(0x3338BDF8) else CardGlassDark,
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .clickable {
                                    if (!isSaved) onToggleSaveCity(preset)
                                    onSelectCity(preset)
                                }
                                .testTag("popular_city_chip_${preset.id}")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 9.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    text = preset.name,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = SoftIceWhite
                                )
                                if (!isSaved) {
                                    Icon(
                                        imageVector = Icons.Rounded.Add,
                                        contentDescription = "Thêm ${preset.name}",
                                        tint = SkyAzure,
                                        modifier = Modifier.size(14.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Scenic Saved City Cards
        items(uiState.savedCities, key = { it.id }) { city ->
            val summary = uiState.citySummaries[city.id]
            val isSelected = uiState.selectedCity.id == city.id
            CityScenicWeatherCard(
                city = city,
                summary = summary,
                isSelected = isSelected,
                canDelete = uiState.savedCities.size > 1,
                useFahrenheit = uiState.useFahrenheit,
                onClick = { onSelectCity(city) },
                onDelete = { onRemoveCity(city) },
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 900.dp)
            )
        }
    }
}

@Composable
private fun CityScenicWeatherCard(
    city: CityLocation,
    summary: CityWeatherSummary?,
    isSelected: Boolean,
    canDelete: Boolean,
    useFahrenheit: Boolean,
    onClick: () -> Unit,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier
) {
    val scene = summary?.condition?.scene ?: WeatherScene.SUNNY
    val (icon, tint) = (summary?.condition ?: com.example.data.model.WeatherCondition.PARTLY_CLOUDY)
        .toIconAndTint()

    Box(
        modifier = modifier
            .height(126.dp)
            .clip(RoundedCornerShape(24.dp))
            .clickable(onClick = onClick)
            .testTag("saved_city_card_${city.id}")
    ) {
        Image(
            painter = painterResource(id = scene.drawableRes),
            contentDescription = city.name,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.horizontalGradient(
                        listOf(Color(0xD90A1828), Color(0x990A1828), Color(0xB30A1828))
                    )
                )
        )

        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 18.dp, vertical = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Text(
                        text = city.name,
                        style = MaterialTheme.typography.titleLarge,
                        color = SoftIceWhite,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (isSelected) {
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = SkyAzure
                        ) {
                            Text(
                                text = "Đang xem",
                                style = MaterialTheme.typography.labelSmall,
                                color = DeepNavy,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
                            )
                        }
                    }
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = listOf(city.region, city.country)
                        .filter { it.isNotBlank() }
                        .joinToString(", "),
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xCCFFFFFF),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = tint,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = summary?.condition?.labelVi ?: "Đang tải…",
                        style = MaterialTheme.typography.labelMedium,
                        color = SoftIceWhite
                    )
                }
            }

            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = summary?.let { formatTempLabel(it.temperatureC, useFahrenheit) } ?: "--°",
                        style = MaterialTheme.typography.displayMedium,
                        color = SoftIceWhite
                    )
                    if (summary != null) {
                        Text(
                            text = "C ${formatTempLabel(summary.highC, useFahrenheit)} · T ${formatTempLabel(summary.lowC, useFahrenheit)}",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xDCE2E8F0)
                        )
                    }
                }

                if (canDelete) {
                    IconButton(
                        onClick = onDelete,
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Color(0x55000000))
                            .testTag("delete_city_button_${city.id}")
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.DeleteOutline,
                            contentDescription = "Xóa ${city.name}",
                            tint = Color(0xFFE2E8F0),
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }
        }
    }
}
