package com.example

import android.Manifest
import android.content.pm.PackageManager
import android.graphics.Color as AndroidColor
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AutoStories
import androidx.compose.material.icons.outlined.Book
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.LocationCity
import androidx.compose.material.icons.outlined.WbSunny
import androidx.compose.material.icons.rounded.AutoStories
import androidx.compose.material.icons.rounded.Book
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.LocationCity
import androidx.compose.material.icons.rounded.WbSunny
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.NavigationRailItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.credentials.CredentialManager
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.example.data.model.BackgroundThemeMode
import com.example.data.model.WeatherScene
import com.example.data.repository.CloudUserRepository
import com.example.firebase.authStateFlow
import com.example.firebase.configureAppCheck
import com.example.firebase.signOutWithCleanup
import com.example.ui.screens.AiReaderScreen
import com.example.ui.screens.AirQualityScreen
import com.example.ui.screens.AuthScreen
import com.example.ui.screens.CitiesScreen
import com.example.ui.screens.ForecastScreen
import com.example.ui.screens.JournalScreen
import com.example.ui.screens.ProfileDonateScreen
import com.example.ui.screens.TodayScreen
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.GoodWeatherTheme
import com.example.ui.theme.MidnightSlate
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.viewmodel.AiBookReaderViewModel
import com.example.ui.viewmodel.CloudAccountViewModel
import com.example.ui.viewmodel.CloudStreamState
import com.example.ui.viewmodel.WeatherLoadState
import com.example.ui.viewmodel.WeatherViewModel
import com.example.ui.viewmodel.formatTempLabel
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import com.google.firebase.firestore.FirebaseFirestore

const val ROUTE_TODAY = "today"
const val ROUTE_CITIES = "cities"
const val ROUTE_JOURNAL = "journal"
const val ROUTE_AI_READER = "ai_reader"
const val ROUTE_PROFILE_DONATE = "profile_donate"
const val ROUTE_FORECAST = "forecast"
const val ROUTE_AIR_QUALITY = "air_quality"

private data class NavTabItem(
    val route: String,
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector,
    val testTag: String
)

private val navTabs = listOf(
    NavTabItem(
        route = ROUTE_TODAY,
        label = "Thời tiết",
        selectedIcon = Icons.Rounded.WbSunny,
        unselectedIcon = Icons.Outlined.WbSunny,
        testTag = "nav_tab_today"
    ),
    NavTabItem(
        route = ROUTE_CITIES,
        label = "Tỉnh thành",
        selectedIcon = Icons.Rounded.LocationCity,
        unselectedIcon = Icons.Outlined.LocationCity,
        testTag = "nav_tab_cities"
    ),
    NavTabItem(
        route = ROUTE_JOURNAL,
        label = "Nhật ký",
        selectedIcon = Icons.Rounded.Book,
        unselectedIcon = Icons.Outlined.Book,
        testTag = "nav_tab_journal"
    ),
    NavTabItem(
        route = ROUTE_AI_READER,
        label = "Đọc AI",
        selectedIcon = Icons.Rounded.AutoStories,
        unselectedIcon = Icons.Outlined.AutoStories,
        testTag = "nav_tab_ai_reader"
    ),
    NavTabItem(
        route = ROUTE_PROFILE_DONATE,
        label = "Ủng hộ",
        selectedIcon = Icons.Rounded.Favorite,
        unselectedIcon = Icons.Outlined.FavoriteBorder,
        testTag = "nav_tab_profile_donate"
    )
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // STEP 1: Configure App Check with launch intent before any UI or Firebase operations
        configureAppCheck(this, intent)

        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT)
        )
        setContent {
            GoodWeatherTheme {
                AppNavigationRoot()
            }
        }
    }
}

@Composable
fun AppNavigationRoot() {
    val auth = remember { Firebase.auth }
    val currentUser by auth.authStateFlow().collectAsStateWithLifecycle(initialValue = auth.currentUser)
    val user = currentUser

    if (user == null) {
        AuthScreen(onAuthSuccess = {})
    } else {
        key(user.uid) {
            GoodWeatherAuthenticatedApp(user = user)
        }
    }
}

@Composable
private fun GoodWeatherAuthenticatedApp(user: FirebaseUser) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val credentialManager = remember(context) { CredentialManager.create(context) }

    val weatherViewModel: WeatherViewModel = viewModel(key = "weather_${user.uid}")

    val cloudViewModel: CloudAccountViewModel = viewModel(
        key = "cloud_${user.uid}",
        factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY])
                val databaseId = app.getString(R.string.firestore_database_id)
                val db = FirebaseFirestore.getInstance(databaseId)
                CloudAccountViewModel(
                    repository = CloudUserRepository(db),
                    currentUserId = user.uid,
                    userDisplayName = user.displayName ?: user.email?.substringBefore("@") ?: "Thành viên",
                    userEmail = user.email ?: ""
                )
            }
        }
    )

    val aiReaderViewModel: AiBookReaderViewModel = viewModel(
        key = "ai_reader_${user.uid}",
        factory = viewModelFactory {
            initializer {
                val app = checkNotNull(this[APPLICATION_KEY])
                AiBookReaderViewModel(app)
            }
        }
    )

    val weatherUiState by weatherViewModel.uiState.collectAsStateWithLifecycle()
    val profileState by cloudViewModel.profileState.collectAsStateWithLifecycle()
    val journalsState by cloudViewModel.journalsState.collectAsStateWithLifecycle()
    val donateConfigState by cloudViewModel.donateConfigState.collectAsStateWithLifecycle()
    val donationsState by cloudViewModel.donationsState.collectAsStateWithLifecycle()
    val cloudFeedback by cloudViewModel.actionFeedback.collectAsStateWithLifecycle()

    val aiReaderState by aiReaderViewModel.uiState.collectAsStateWithLifecycle()
    val playbackState by aiReaderViewModel.playbackState.collectAsStateWithLifecycle()

    val preferredSceneMode = (profileState as? CloudStreamState.Success)?.data
        ?.let { BackgroundThemeMode.fromRaw(it.preferredScene) }
        ?: BackgroundThemeMode.AUTO

    val weatherSuccess = (weatherUiState.weatherState as? WeatherLoadState.Success)?.data
    val activeScene = if (weatherSuccess != null) {
        preferredSceneMode.toWeatherScene(weatherSuccess.current.condition)
    } else {
        preferredSceneMode.toWeatherScene(com.example.data.model.WeatherCondition.PARTLY_CLOUDY)
    }

    val currentWeatherSummary = if (weatherSuccess != null) {
        "${formatTempLabel(weatherSuccess.current.temperatureC, weatherUiState.useFahrenheit)} · ${weatherSuccess.current.condition.labelVi}"
    } else {
        "Thời tiết Việt Nam"
    }
    val currentLocationName = weatherUiState.selectedCity.name

    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route ?: ROUTE_TODAY

    val locationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            weatherViewModel.useCurrentGpsLocation()
        }
    }

    val triggerGpsLookup: () -> Unit = {
        val granted = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_COARSE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        if (granted) {
            weatherViewModel.useCurrentGpsLocation()
        } else {
            locationPermissionLauncher.launch(Manifest.permission.ACCESS_COARSE_LOCATION)
        }
    }

    val navigateToTab: (String) -> Unit = { route ->
        navController.navigate(route) {
            popUpTo(navController.graph.findStartDestination().id) {
                saveState = true
            }
            launchSingleTop = true
            restoreState = true
        }
    }

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(DeepNavy)
    ) {
        val useNavRail = maxWidth >= 700.dp

        Scaffold(
            modifier = Modifier.fillMaxSize(),
            containerColor = DeepNavy,
            contentWindowInsets = WindowInsets(0, 0, 0, 0),
            bottomBar = {
                if (!useNavRail) {
                    NavigationBar(
                        containerColor = MidnightSlate.copy(alpha = 0.96f),
                        contentColor = SoftIceWhite,
                        windowInsets = WindowInsets.navigationBars
                    ) {
                        navTabs.forEach { tab ->
                            val selected = currentRoute == tab.route ||
                                (tab.route == ROUTE_TODAY && (currentRoute == ROUTE_FORECAST || currentRoute == ROUTE_AIR_QUALITY))
                            NavigationBarItem(
                                selected = selected,
                                onClick = { navigateToTab(tab.route) },
                                icon = {
                                    Icon(
                                        imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                        contentDescription = tab.label
                                    )
                                },
                                label = {
                                    Text(
                                        text = tab.label,
                                        style = MaterialTheme.typography.labelSmall,
                                        maxLines = 1
                                    )
                                },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = DeepNavy,
                                    selectedTextColor = SkyAzure,
                                    indicatorColor = SkyAzure,
                                    unselectedIconColor = MutedSlateText,
                                    unselectedTextColor = MutedSlateText
                                ),
                                modifier = Modifier.testTag(tab.testTag)
                            )
                        }
                    }
                }
            }
        ) { innerPadding ->
            Row(modifier = Modifier.fillMaxSize()) {
                if (useNavRail) {
                    NavigationRail(
                        containerColor = MidnightSlate,
                        contentColor = SoftIceWhite,
                        modifier = Modifier.fillMaxHeight()
                    ) {
                        navTabs.forEach { tab ->
                            val selected = currentRoute == tab.route ||
                                (tab.route == ROUTE_TODAY && (currentRoute == ROUTE_FORECAST || currentRoute == ROUTE_AIR_QUALITY))
                            NavigationRailItem(
                                selected = selected,
                                onClick = { navigateToTab(tab.route) },
                                icon = {
                                    Icon(
                                        imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                        contentDescription = tab.label
                                    )
                                },
                                label = {
                                    Text(
                                        text = tab.label,
                                        style = MaterialTheme.typography.labelSmall
                                    )
                                },
                                colors = NavigationRailItemDefaults.colors(
                                    selectedIconColor = DeepNavy,
                                    selectedTextColor = SkyAzure,
                                    indicatorColor = SkyAzure,
                                    unselectedIconColor = MutedSlateText,
                                    unselectedTextColor = MutedSlateText
                                ),
                                modifier = Modifier.testTag(tab.testTag)
                            )
                        }
                    }
                }

                val effectivePadding = if (useNavRail) PaddingValues(0.dp) else innerPadding

                NavHost(
                    navController = navController,
                    startDestination = ROUTE_TODAY,
                    modifier = Modifier.weight(1f)
                ) {
                    composable(ROUTE_TODAY) {
                        TodayScreen(
                            uiState = weatherUiState,
                            preferredSceneMode = preferredSceneMode,
                            contentPadding = effectivePadding,
                            onSelectCity = { weatherViewModel.selectCity(it) },
                            onOpenCitySearch = { navigateToTab(ROUTE_CITIES) },
                            onUseGps = triggerGpsLookup,
                            onRefresh = { weatherViewModel.refreshCurrentCity() },
                            onToggleUnit = { weatherViewModel.toggleTemperatureUnit() },
                            onToggleSaveCity = { weatherViewModel.toggleSaveCity(it) },
                            onOpenAirQuality = { navController.navigate(ROUTE_AIR_QUALITY) },
                            onOpenForecast = { navController.navigate(ROUTE_FORECAST) }
                        )
                    }
                    composable(ROUTE_FORECAST) {
                        ForecastScreen(
                            uiState = weatherUiState,
                            activeScene = activeScene,
                            contentPadding = effectivePadding
                        )
                    }
                    composable(ROUTE_AIR_QUALITY) {
                        AirQualityScreen(
                            uiState = weatherUiState,
                            activeScene = activeScene,
                            contentPadding = effectivePadding
                        )
                    }
                    composable(ROUTE_CITIES) {
                        CitiesScreen(
                            uiState = weatherUiState,
                            contentPadding = effectivePadding,
                            onSearchQueryChange = { weatherViewModel.onSearchQueryChange(it) },
                            onSelectCity = { city ->
                                weatherViewModel.selectCity(city)
                                navigateToTab(ROUTE_TODAY)
                            },
                            onToggleSaveCity = { weatherViewModel.toggleSaveCity(it) },
                            onRemoveCity = { weatherViewModel.removeSavedCity(it) },
                            onUseGps = {
                                triggerGpsLookup()
                                navigateToTab(ROUTE_TODAY)
                            }
                        )
                    }
                    composable(ROUTE_JOURNAL) {
                        JournalScreen(
                            journalsState = journalsState,
                            feedback = cloudFeedback,
                            currentWeatherSummary = currentWeatherSummary,
                            currentLocationName = currentLocationName,
                            activeScene = activeScene,
                            contentPadding = effectivePadding,
                            onAddJournal = { title, content, mood, snap, loc ->
                                cloudViewModel.addJournal(title, content, mood, snap, loc)
                            },
                            onUpdateJournal = { id, title, content, mood, snap, loc ->
                                cloudViewModel.updateJournal(id, title, content, mood, snap, loc)
                            },
                            onDeleteJournal = { cloudViewModel.deleteJournal(it) },
                            onClearFeedback = { cloudViewModel.clearFeedback() }
                        )
                    }
                    composable(ROUTE_AI_READER) {
                        AiReaderScreen(
                            uiState = aiReaderState,
                            playbackState = playbackState,
                            activeScene = activeScene,
                            contentPadding = effectivePadding,
                            onOpenDocumentUri = { uri -> aiReaderViewModel.openDocument(context, uri) },
                            onChangePdfPage = { page -> aiReaderViewModel.changePdfPage(context, page) },
                            onSelectVoiceGender = { aiReaderViewModel.setVoiceGender(it) },
                            onSelectRegion = { aiReaderViewModel.setRegion(it) },
                            onReanalyze = { aiReaderViewModel.analyzeCurrentDocument() },
                            onTogglePlayPause = { aiReaderViewModel.togglePlayPause() },
                            onPlayFromSegment = { idx -> aiReaderViewModel.playFromSegment(idx) }
                        )
                    }
                    composable(ROUTE_PROFILE_DONATE) {
                        ProfileDonateScreen(
                            userDisplayName = user.displayName ?: "",
                            userEmail = user.email ?: "",
                            isAdmin = cloudViewModel.isAdmin,
                            preferredSceneMode = preferredSceneMode,
                            activeScene = activeScene,
                            donateConfigState = donateConfigState,
                            donationsState = donationsState,
                            feedback = cloudFeedback,
                            contentPadding = effectivePadding,
                            onSelectSceneMode = { cloudViewModel.setPreferredScene(it) },
                            onSubmitDonation = { amt, msg -> cloudViewModel.submitDonationPledge(amt, msg) },
                            onConfirmDonation = { cloudViewModel.confirmDonation(it) },
                            onSaveDonateConfig = { bank, acc, holder, email, phone, msg, url, b64 ->
                                cloudViewModel.saveDonateConfig(bank, acc, holder, email, phone, msg, url, b64)
                            },
                            onPickQrPhoto = { uri, onReady ->
                                cloudViewModel.uploadQrPhotoAndGetBase64(context, uri, onReady)
                            },
                            onClearFeedback = { cloudViewModel.clearFeedback() },
                            onSignOut = {
                                aiReaderViewModel.stopSpeaking()
                                signOutWithCleanup(
                                    credentialManager = credentialManager,
                                    scope = scope
                                )
                            }
                        )
                    }
                }
            }
        }
    }
}
