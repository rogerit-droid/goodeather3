package com.example.ui.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.local.WeatherPreferences
import com.example.data.model.CityLocation
import com.example.data.model.CityWeatherSummary
import com.example.data.model.VietnamPresetCities
import com.example.data.model.WeatherDashboardData
import com.example.data.repository.LocationHelper
import com.example.data.repository.WeatherRepository
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

sealed interface WeatherLoadState {
    data object Loading : WeatherLoadState
    data class Success(val data: WeatherDashboardData) : WeatherLoadState
    data class Error(val message: String) : WeatherLoadState
}

data class WeatherUiState(
    val selectedCity: CityLocation = VietnamPresetCities.defaults.first(),
    val weatherState: WeatherLoadState = WeatherLoadState.Loading,
    val savedCities: List<CityLocation> = VietnamPresetCities.defaults,
    val citySummaries: Map<String, CityWeatherSummary> = emptyMap(),
    val searchQuery: String = "",
    val searchResults: List<CityLocation> = emptyList(),
    val isSearching: Boolean = false,
    val useFahrenheit: Boolean = false,
    val isRefreshing: Boolean = false,
    val isLocating: Boolean = false,
    val locationMessage: String? = null
)

class WeatherViewModel(application: Application) : AndroidViewModel(application) {

    private val preferences = WeatherPreferences(application)
    private val repository = WeatherRepository()
    private val locationHelper = LocationHelper(application)

    private val _uiState = MutableStateFlow(WeatherUiState())
    val uiState: StateFlow<WeatherUiState> = _uiState.asStateFlow()

    private var searchJob: Job? = null

    init {
        initializeApp()
    }

    private fun initializeApp() {
        viewModelScope.launch {
            val saved = preferences.savedCitiesFlow.first()
            val selectedId = preferences.selectedCityIdFlow.first()
            val useF = preferences.useFahrenheitFlow.first()
            val initialCity = saved.firstOrNull { it.id == selectedId } ?: saved.first()

            _uiState.update {
                it.copy(
                    savedCities = saved,
                    selectedCity = initialCity,
                    useFahrenheit = useF
                )
            }
            loadWeather(initialCity, showFullLoading = true)
            refreshSavedCitySummaries(saved)
        }
    }

    fun selectCity(city: CityLocation) {
        _uiState.update { it.copy(selectedCity = city, locationMessage = null) }
        viewModelScope.launch {
            preferences.setSelectedCityId(city.id)
        }
        loadWeather(city, showFullLoading = true)
    }

    fun refreshCurrentCity() {
        val city = _uiState.value.selectedCity
        loadWeather(city, showFullLoading = false)
        refreshSavedCitySummaries(_uiState.value.savedCities)
    }

    private fun loadWeather(city: CityLocation, showFullLoading: Boolean) {
        viewModelScope.launch {
            if (showFullLoading) {
                _uiState.update { it.copy(weatherState = WeatherLoadState.Loading) }
            } else {
                _uiState.update { it.copy(isRefreshing = true) }
            }

            runCatching { repository.fetchDashboard(city) }
                .onSuccess { data ->
                    _uiState.update {
                        it.copy(
                            weatherState = WeatherLoadState.Success(data),
                            isRefreshing = false
                        )
                    }
                }
                .onFailure { err ->
                    val current = _uiState.value.weatherState
                    _uiState.update {
                        it.copy(
                            weatherState = if (current is WeatherLoadState.Success && !showFullLoading) {
                                current
                            } else {
                                WeatherLoadState.Error(
                                    err.localizedMessage
                                        ?: "Không thể kết nối máy chủ thời tiết."
                                )
                            },
                            isRefreshing = false
                        )
                    }
                }
        }
    }

    fun refreshSavedCitySummaries(cities: List<CityLocation> = _uiState.value.savedCities) {
        viewModelScope.launch {
            runCatching { repository.fetchCitySummaries(cities) }
                .onSuccess { summaries ->
                    _uiState.update { state ->
                        state.copy(
                            citySummaries = summaries.associateBy { it.city.id }
                        )
                    }
                }
        }
    }

    fun toggleTemperatureUnit() {
        val next = !_uiState.value.useFahrenheit
        _uiState.update { it.copy(useFahrenheit = next) }
        viewModelScope.launch {
            preferences.setUseFahrenheit(next)
        }
    }

    fun toggleSaveCity(city: CityLocation) {
        val currentList = _uiState.value.savedCities
        val exists = currentList.any { it.id == city.id }
        val updated = if (exists) {
            if (currentList.size <= 1) currentList else currentList.filterNot { it.id == city.id }
        } else {
            listOf(city) + currentList
        }
        _uiState.update { it.copy(savedCities = updated) }
        viewModelScope.launch {
            preferences.saveCities(updated)
            refreshSavedCitySummaries(updated)
        }
    }

    fun removeSavedCity(city: CityLocation) {
        val currentList = _uiState.value.savedCities
        if (currentList.size <= 1) return
        val updated = currentList.filterNot { it.id == city.id }
        val needSwitchSelected = _uiState.value.selectedCity.id == city.id
        _uiState.update {
            it.copy(
                savedCities = updated,
                selectedCity = if (needSwitchSelected) updated.first() else it.selectedCity
            )
        }
        viewModelScope.launch {
            preferences.saveCities(updated)
            if (needSwitchSelected) {
                preferences.setSelectedCityId(updated.first().id)
                loadWeather(updated.first(), showFullLoading = true)
            }
        }
    }

    fun onSearchQueryChange(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
        searchJob?.cancel()
        if (query.trim().length < 2) {
            _uiState.update { it.copy(searchResults = emptyList(), isSearching = false) }
            return
        }
        searchJob = viewModelScope.launch {
            _uiState.update { it.copy(isSearching = true) }
            delay(320)
            runCatching { repository.searchCities(query) }
                .onSuccess { results ->
                    _uiState.update { it.copy(searchResults = results, isSearching = false) }
                }
                .onFailure {
                    _uiState.update { it.copy(searchResults = emptyList(), isSearching = false) }
                }
        }
    }

    fun useCurrentGpsLocation() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLocating = true, locationMessage = null) }
            val gpsCity = locationHelper.getCurrentCityLocation()
            if (gpsCity != null) {
                val withoutOldGps = _uiState.value.savedCities.filterNot { it.id == "gps_current" }
                val updated = listOf(gpsCity) + withoutOldGps
                _uiState.update {
                    it.copy(
                        savedCities = updated,
                        selectedCity = gpsCity,
                        isLocating = false,
                        locationMessage = null
                    )
                }
                preferences.saveCities(updated)
                preferences.setSelectedCityId(gpsCity.id)
                loadWeather(gpsCity, showFullLoading = true)
                refreshSavedCitySummaries(updated)
            } else {
                _uiState.update {
                    it.copy(
                        isLocating = false,
                        locationMessage = "Chưa lấy được vị trí GPS. Bạn có thể chọn tỉnh thành bên dưới."
                    )
                }
            }
        }
    }

    fun clearLocationMessage() {
        _uiState.update { it.copy(locationMessage = null) }
    }
}

fun formatTempValue(celsius: Double, useFahrenheit: Boolean): Int {
    return if (useFahrenheit) {
        (celsius * 9.0 / 5.0 + 32.0).roundToInt()
    } else {
        celsius.roundToInt()
    }
}

fun formatTempLabel(celsius: Double, useFahrenheit: Boolean): String {
    val value = formatTempValue(celsius, useFahrenheit)
    val unit = if (useFahrenheit) "°F" else "°C"
    return "$value$unit"
}

fun windDirectionLabelVi(degrees: Int): String {
    val directions = listOf("Bắc", "Đông Bắc", "Đông", "Đông Nam", "Nam", "Tây Nam", "Tây", "Tây Bắc")
    val index = (((degrees % 360) + 360) % 360 + 22) / 45 % 8
    return directions[index]
}
