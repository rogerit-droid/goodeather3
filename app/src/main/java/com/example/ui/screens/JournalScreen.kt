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
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.LocationOn
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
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
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.JournalEntry
import com.example.data.model.JournalMood
import com.example.data.model.WeatherScene
import com.example.ui.components.GlassCard
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.MintTeal
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.viewmodel.CloudActionFeedback
import com.example.ui.viewmodel.CloudStreamState
import com.google.firebase.Timestamp
import java.text.SimpleDateFormat
import java.util.Locale

@Composable
fun JournalScreen(
    journalsState: CloudStreamState<List<JournalEntry>>,
    feedback: CloudActionFeedback,
    currentWeatherSummary: String,
    currentLocationName: String,
    activeScene: WeatherScene,
    contentPadding: PaddingValues,
    onAddJournal: (title: String, content: String, mood: JournalMood, weatherSnapshot: String, locationName: String) -> Unit,
    onUpdateJournal: (entryId: String, title: String, content: String, mood: JournalMood, weatherSnapshot: String, locationName: String) -> Unit,
    onDeleteJournal: (entryId: String) -> Unit,
    onClearFeedback: () -> Unit,
    modifier: Modifier = Modifier
) {
    var showEditor by remember { mutableStateOf(false) }
    var editingEntry by remember { mutableStateOf<JournalEntry?>(null) }
    var selectedMoodFilter by remember { mutableStateOf<JournalMood?>(null) }

    Box(modifier = modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(bottom = contentPadding.calculateBottomPadding() + 92.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(176.dp)
                        .clip(RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp))
                ) {
                    Image(
                        painter = painterResource(id = activeScene.drawableRes),
                        contentDescription = "Nhật ký thời tiết",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(listOf(Color(0x990A1929), DeepNavy))
                            )
                    )
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .statusBarsPadding()
                            .padding(horizontal = 20.dp, vertical = 16.dp),
                        verticalArrangement = Arrangement.Bottom
                    ) {
                        Text(
                            text = "Nhật ký cá nhân",
                            style = MaterialTheme.typography.headlineMedium,
                            color = SoftIceWhite
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Lưu giữ cảm xúc mỗi ngày cùng thời tiết $currentLocationName",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MutedSlateText
                        )
                    }
                }
            }

            if (!feedback.message.isNullOrBlank()) {
                item {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = if (feedback.isError) Color(0x44EF4444) else Color(0x332DD4BF),
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 900.dp)
                            .padding(horizontal = 16.dp, vertical = 8.dp)
                            .clickable(onClick = onClearFeedback)
                    ) {
                        Text(
                            text = feedback.message,
                            style = MaterialTheme.typography.bodyMedium,
                            color = SoftIceWhite,
                            modifier = Modifier.padding(14.dp)
                        )
                    }
                }
            }

            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .widthIn(max = 900.dp)
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    MoodFilterChip(
                        label = "Tất cả",
                        selected = selectedMoodFilter == null,
                        onClick = { selectedMoodFilter = null }
                    )
                    JournalMood.entries.forEach { mood ->
                        MoodFilterChip(
                            label = "${mood.emoji} ${mood.labelVi}",
                            selected = selectedMoodFilter == mood,
                            onClick = { selectedMoodFilter = mood }
                        )
                    }
                }
            }

            when (journalsState) {
                CloudStreamState.Loading -> {
                    item {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(40.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            CircularProgressIndicator(color = SkyAzure)
                        }
                    }
                }

                is CloudStreamState.Error -> {
                    item {
                        GlassCard(
                            modifier = Modifier
                                .fillMaxWidth()
                                .widthIn(max = 900.dp)
                                .padding(horizontal = 16.dp)
                        ) {
                            Text(
                                text = journalsState.message,
                                style = MaterialTheme.typography.bodyMedium,
                                color = Color(0xFFFCA5A5),
                                modifier = Modifier.padding(16.dp)
                            )
                        }
                    }
                }

                is CloudStreamState.Success -> {
                    val filtered = if (selectedMoodFilter == null) {
                        journalsState.data
                    } else {
                        journalsState.data.filter { JournalMood.fromRaw(it.mood) == selectedMoodFilter }
                    }

                    if (filtered.isEmpty()) {
                        item {
                            GlassCard(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .widthIn(max = 900.dp)
                                    .padding(horizontal = 16.dp)
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(24.dp),
                                    horizontalAlignment = Alignment.CenterHorizontally
                                ) {
                                    Text(
                                        text = "Chưa có trang nhật ký nào",
                                        style = MaterialTheme.typography.titleMedium,
                                        color = SoftIceWhite
                                    )
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = "Nhấn nút \"Viết nhật ký\" để ghi lại cảm xúc hôm nay, hệ thống sẽ tự động gắn thời tiết hiện tại và đồng bộ an toàn lên đám mây.",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MutedSlateText
                                    )
                                }
                            }
                        }
                    } else {
                        items(filtered, key = { it.id }) { entry ->
                            JournalEntryCard(
                                entry = entry,
                                onEdit = {
                                    editingEntry = entry
                                    showEditor = true
                                },
                                onDelete = { onDeleteJournal(entry.id) },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .widthIn(max = 900.dp)
                                    .padding(horizontal = 16.dp, vertical = 6.dp)
                            )
                        }
                    }
                }
            }
        }

        FloatingActionButton(
            onClick = {
                editingEntry = null
                showEditor = true
            },
            containerColor = SkyAzure,
            contentColor = DeepNavy,
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(
                    end = 20.dp,
                    bottom = contentPadding.calculateBottomPadding() + 18.dp
                )
                .testTag("add_journal_fab")
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(Icons.Rounded.Add, contentDescription = "Viết nhật ký")
                Spacer(modifier = Modifier.width(6.dp))
                Text("Viết nhật ký", fontWeight = FontWeight.Bold)
            }
        }
    }

    if (showEditor) {
        JournalEditorDialog(
            initialEntry = editingEntry,
            weatherSnapshot = currentWeatherSummary,
            locationName = currentLocationName,
            onDismiss = { showEditor = false },
            onSave = { title, content, mood ->
                val existing = editingEntry
                if (existing == null) {
                    onAddJournal(title, content, mood, currentWeatherSummary, currentLocationName)
                } else {
                    onUpdateJournal(
                        existing.id,
                        title,
                        content,
                        mood,
                        existing.weatherSnapshot.ifBlank { currentWeatherSummary },
                        existing.locationName.ifBlank { currentLocationName }
                    )
                }
                showEditor = false
            }
        )
    }
}

@Composable
private fun MoodFilterChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit
) {
    Surface(
        shape = RoundedCornerShape(50),
        color = if (selected) SkyAzure else Color(0x33FFFFFF),
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .clickable(onClick = onClick)
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelMedium,
            color = if (selected) DeepNavy else SoftIceWhite,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
        )
    }
}

@Composable
private fun JournalEntryCard(
    entry: JournalEntry,
    onEdit: () -> Unit,
    onDelete: () -> Unit,
    modifier: Modifier = Modifier
) {
    val mood = JournalMood.fromRaw(entry.mood)
    val ts = entry.updatedAt ?: entry.createdAt ?: Timestamp.now()
    val formattedDate = remember(ts) {
        SimpleDateFormat("dd/MM/yyyy · HH:mm", Locale.getDefault()).format(ts.toDate())
    }

    GlassCard(modifier = modifier.testTag("journal_card_${entry.id}")) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Surface(
                        shape = CircleShape,
                        color = Color(0x28FFFFFF),
                        modifier = Modifier.size(36.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(text = mood.emoji, style = MaterialTheme.typography.titleMedium)
                        }
                    }
                    Column {
                        Text(
                            text = entry.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = SoftIceWhite
                        )
                        Text(
                            text = formattedDate,
                            style = MaterialTheme.typography.labelSmall,
                            color = MutedSlateText
                        )
                    }
                }

                Row {
                    IconButton(onClick = onEdit, modifier = Modifier.testTag("edit_journal_${entry.id}")) {
                        Icon(Icons.Rounded.Edit, contentDescription = "Sửa nhật ký", tint = SkyAzure)
                    }
                    IconButton(onClick = onDelete, modifier = Modifier.testTag("delete_journal_${entry.id}")) {
                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Xóa nhật ký", tint = Color(0xFFFCA5A5))
                    }
                }
            }

            if (entry.weatherSnapshot.isNotBlank() || entry.locationName.isNotBlank()) {
                Spacer(modifier = Modifier.height(8.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.LocationOn,
                        contentDescription = null,
                        tint = SunGold,
                        modifier = Modifier.size(14.dp)
                    )
                    Text(
                        text = listOf(entry.locationName, entry.weatherSnapshot)
                            .filter { it.isNotBlank() }
                            .joinToString(" · "),
                        style = MaterialTheme.typography.labelSmall,
                        color = MintTeal
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = entry.content,
                style = MaterialTheme.typography.bodyLarge,
                color = SoftIceWhite
            )
        }
    }
}

@Composable
private fun JournalEditorDialog(
    initialEntry: JournalEntry?,
    weatherSnapshot: String,
    locationName: String,
    onDismiss: () -> Unit,
    onSave: (title: String, content: String, mood: JournalMood) -> Unit
) {
    var title by remember(initialEntry) { mutableStateOf(initialEntry?.title.orEmpty()) }
    var content by remember(initialEntry) { mutableStateOf(initialEntry?.content.orEmpty()) }
    var mood by remember(initialEntry) {
        mutableStateOf(JournalMood.fromRaw(initialEntry?.mood))
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(if (initialEntry == null) "Trang nhật ký mới" else "Chỉnh sửa nhật ký")
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(
                    text = "Gắn thời tiết: $locationName · $weatherSnapshot",
                    style = MaterialTheme.typography.labelSmall,
                    color = MintTeal
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    JournalMood.entries.forEach { m ->
                        MoodFilterChip(
                            label = "${m.emoji} ${m.labelVi}",
                            selected = mood == m,
                            onClick = { mood = m }
                        )
                    }
                }
                OutlinedTextField(
                    value = title,
                    onValueChange = { if (it.length <= 120) title = it },
                    label = { Text("Tiêu đề") },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("journal_title_input")
                )
                OutlinedTextField(
                    value = content,
                    onValueChange = { if (it.length <= 5000) content = it },
                    label = { Text("Nội dung nhật ký hôm nay…") },
                    minLines = 4,
                    maxLines = 8,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("journal_content_input")
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onSave(title, content, mood) },
                enabled = title.trim().isNotEmpty() && content.trim().isNotEmpty(),
                modifier = Modifier.testTag("save_journal_button")
            ) {
                Text("Lưu")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Hủy")
            }
        }
    )
}
