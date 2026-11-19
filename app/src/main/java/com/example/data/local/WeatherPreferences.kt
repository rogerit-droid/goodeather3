package com.example.data.local

import android.content.Context
import androidx.datastore.core.DataStore
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.example.data.model.CityLocation
import com.example.data.model.VietnamPresetCities
import com.squareup.moshi.Moshi
import com.squareup.moshi.Types
import com.squareup.moshi.kotlin.reflect.KotlinJsonAdapterFactory
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.weatherDataStore: DataStore<Preferences> by preferencesDataStore(
    name = "goodweather_vn_prefs"
)

class WeatherPreferences(private val context: Context) {

    private val moshi = Moshi.Builder()
        .addLast(KotlinJsonAdapterFactory())
        .build()

    private val cityListType = Types.newParameterizedType(List::class.java, CityLocation::class.java)
    private val cityListAdapter = moshi.adapter<List<CityLocation>>(cityListType)

    private object Keys {
        val USE_FAHRENHEIT = booleanPreferencesKey("use_fahrenheit")
        val SELECTED_CITY_ID = stringPreferencesKey("selected_city_id")
        val SAVED_CITIES_JSON = stringPreferencesKey("saved_cities_json")
    }

    val useFahrenheitFlow: Flow<Boolean> = context.weatherDataStore.data.map { prefs ->
        prefs[Keys.USE_FAHRENHEIT] ?: false
    }

    val selectedCityIdFlow: Flow<String> = context.weatherDataStore.data.map { prefs ->
        prefs[Keys.SELECTED_CITY_ID] ?: VietnamPresetCities.defaults.first().id
    }

    val savedCitiesFlow: Flow<List<CityLocation>> = context.weatherDataStore.data.map { prefs ->
        val raw = prefs[Keys.SAVED_CITIES_JSON]
        if (raw.isNullOrBlank()) {
            VietnamPresetCities.defaults
        } else {
            runCatching { cityListAdapter.fromJson(raw) }
                .getOrNull()
                ?.takeIf { it.isNotEmpty() }
                ?: VietnamPresetCities.defaults
        }
    }

    suspend fun setUseFahrenheit(useFahrenheit: Boolean) {
        context.weatherDataStore.edit { prefs ->
            prefs[Keys.USE_FAHRENHEIT] = useFahrenheit
        }
    }

    suspend fun setSelectedCityId(cityId: String) {
        context.weatherDataStore.edit { prefs ->
            prefs[Keys.SELECTED_CITY_ID] = cityId
        }
    }

    suspend fun saveCities(cities: List<CityLocation>) {
        val json = cityListAdapter.toJson(cities)
        context.weatherDataStore.edit { prefs ->
            prefs[Keys.SAVED_CITIES_JSON] = json
        }
    }
}
