package com.example.ui.screens

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.NavigateBefore
import androidx.compose.material.icons.automirrored.rounded.NavigateNext
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.FileOpen
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.RecordVoiceOver
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.example.data.model.VietnameseRegion
import com.example.data.model.VoiceGender
import com.example.data.model.WeatherScene
import com.example.data.repository.SpeechPlaybackState
import com.example.ui.components.GlassCard
import com.example.ui.theme.DeepNavy
import com.example.ui.theme.MintTeal
import com.example.ui.theme.MutedSlateText
import com.example.ui.theme.SkyAzure
import com.example.ui.theme.SoftIceWhite
import com.example.ui.theme.SunGold
import com.example.ui.viewmodel.AiBookReaderUiState
import com.example.ui.viewmodel.AiReaderAnalysisState

@Composable
fun AiReaderScreen(
    uiState: AiBookReaderUiState,
    playbackState: SpeechPlaybackState,
    activeScene: WeatherScene,
    contentPadding: PaddingValues,
    onOpenDocumentUri: (android.net.Uri) -> Unit,
    onChangePdfPage: (Int) -> Unit,
    onSelectVoiceGender: (VoiceGender) -> Unit,
    onSelectRegion: (VietnameseRegion) -> Unit,
    onReanalyze: () -> Unit,
    onTogglePlayPause: () -> Unit,
    onPlayFromSegment: (Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val documentPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) {
            onOpenDocumentUri(uri)
        }
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(bottom = contentPadding.calculateBottomPadding() + 28.dp),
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
                    contentDescription = "AI Đọc Sách",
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
                        text = "AI Đọc Sách & Ảnh",
                        style = MaterialTheme.typography.headlineMedium,
                        color = SoftIceWhite
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Tải lên .PDF hoặc .PNG/.JPG · Nhận diện đa ngôn ngữ & đọc biểu cảm",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MutedSlateText
                    )
                }
            }
        }

        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 900.dp)
                    .padding(horizontal = 16.dp, vertical = 14.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                // Upload File CTA
                Button(
                    onClick = {
                        documentPicker.launch(
                            arrayOf(
                                "application/pdf",
                                "image/png",
                                "image/jpeg",
                                "image/webp",
                                "image/*"
                            )
                        )
                    },
                    shape = RoundedCornerShape(18.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = SkyAzure,
                        contentColor = DeepNavy
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(54.dp)
                        .testTag("upload_book_file_button")
                ) {
                    Icon(Icons.Rounded.FileOpen, contentDescription = "Tải tệp sách hoặc ảnh")
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Chọn tệp sách .PDF hoặc ảnh .PNG / .JPG",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold
                    )
                }

                // Voice Gender & Vietnamese Region Configuration
                GlassCard(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.RecordVoiceOver,
                                contentDescription = null,
                                tint = SunGold,
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = "Tùy chỉnh giọng đọc AI",
                                style = MaterialTheme.typography.titleMedium,
                                color = SoftIceWhite
                            )
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            VoiceGender.entries.forEach { gender ->
                                val selected = uiState.voiceGender == gender
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (selected) SkyAzure else Color(0x26FFFFFF),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(14.dp))
                                        .clickable { onSelectVoiceGender(gender) }
                                        .testTag("voice_gender_${gender.name}")
                                ) {
                                    Text(
                                        text = gender.labelVi,
                                        style = MaterialTheme.typography.labelLarge,
                                        color = if (selected) DeepNavy else SoftIceWhite,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(vertical = 10.dp, horizontal = 12.dp)
                                    )
                                }
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            VietnameseRegion.entries.forEach { region ->
                                val selected = uiState.region == region
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (selected) MintTeal else Color(0x26FFFFFF),
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(14.dp))
                                        .clickable { onSelectRegion(region) }
                                        .testTag("voice_region_${region.name}")
                                ) {
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text(
                                            text = region.labelVi,
                                            style = MaterialTheme.typography.labelLarge,
                                            color = if (selected) DeepNavy else SoftIceWhite,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            text = region.descriptionVi,
                                            style = MaterialTheme.typography.labelSmall,
                                            color = if (selected) DeepNavy.copy(alpha = 0.8f) else MutedSlateText
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                // Document Preview + PDF Page Switcher
                if (uiState.isLoadingDocument) {
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier.padding(20.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            CircularProgressIndicator(modifier = Modifier.size(22.dp), color = SkyAzure)
                            Text("Đang nạp trang tài liệu…", color = SoftIceWhite)
                        }
                    }
                }

                if (!uiState.documentError.isNullOrBlank()) {
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Text(
                            text = uiState.documentError,
                            color = Color(0xFFFCA5A5),
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }

                val doc = uiState.document
                if (doc != null) {
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = doc.fileName,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = SoftIceWhite,
                                    modifier = Modifier.weight(1f)
                                )
                                if (doc.isPdf && doc.pageCount > 1) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        IconButton(
                                            onClick = { onChangePdfPage(doc.currentPage - 1) },
                                            enabled = doc.currentPage > 0
                                        ) {
                                            Icon(
                                                Icons.AutoMirrored.Rounded.NavigateBefore,
                                                contentDescription = "Trang trước",
                                                tint = SoftIceWhite
                                            )
                                        }
                                        Text(
                                            text = "${doc.currentPage + 1}/${doc.pageCount}",
                                            style = MaterialTheme.typography.labelLarge,
                                            color = SkyAzure
                                        )
                                        IconButton(
                                            onClick = { onChangePdfPage(doc.currentPage + 1) },
                                            enabled = doc.currentPage < doc.pageCount - 1
                                        ) {
                                            Icon(
                                                Icons.AutoMirrored.Rounded.NavigateNext,
                                                contentDescription = "Trang sau",
                                                tint = SoftIceWhite
                                            )
                                        }
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(10.dp))

                            Image(
                                bitmap = doc.previewBitmap.asImageBitmap(),
                                contentDescription = "Xem trước tài liệu",
                                contentScale = ContentScale.Fit,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(220.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color.White)
                            )
                        }
                    }
                }

                // AI Analysis Result & Controls
                when (val analysisState = uiState.analysisState) {
                    AiReaderAnalysisState.Idle -> {
                        if (doc == null) {
                            GlassCard(modifier = Modifier.fillMaxWidth()) {
                                Column(
                                    modifier = Modifier.padding(22.dp),
                                    verticalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Text(
                                        text = "Trợ lý đọc sách thông minh đa ngôn ngữ",
                                        style = MaterialTheme.typography.titleMedium,
                                        color = SoftIceWhite
                                    )
                                    Text(
                                        text = "• Hỗ trợ tệp sách .PDF (nhiều trang) và ảnh chụp sách/tài liệu .PNG, .JPG.\n" +
                                            "• Tự động sửa lỗi chính tả, nhận diện đa ngôn ngữ (Việt, Anh, Nhật, Hàn, Trung, Pháp…).\n" +
                                            "• Phân tích cảm xúc từng đoạn (Truyền cảm, Vui tươi, Trầm lắng, Kịch tính, Nhấn nhá) để đọc tự nhiên theo giọng Nam/Nữ chuẩn Hà Nội hoặc Sài Gòn.",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MutedSlateText
                                    )
                                }
                            }
                        }
                    }

                    AiReaderAnalysisState.Analyzing -> {
                        GlassCard(modifier = Modifier.fillMaxWidth()) {
                            Row(
                                modifier = Modifier.padding(20.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(14.dp)
                            ) {
                                CircularProgressIndicator(color = SunGold, modifier = Modifier.size(26.dp))
                                Column {
                                    Text(
                                        text = "Gemini AI đang đọc & hiệu đính chính tả…",
                                        style = MaterialTheme.typography.titleMedium,
                                        color = SoftIceWhite
                                    )
                                    Text(
                                        text = "Nhận diện ngôn ngữ và phân tích biểu cảm đọc sách",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MutedSlateText
                                    )
                                }
                            }
                        }
                    }

                    is AiReaderAnalysisState.Error -> {
                        GlassCard(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                modifier = Modifier.padding(18.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    text = analysisState.message,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = Color(0xFFFCA5A5)
                                )
                                OutlinedButton(onClick = onReanalyze) {
                                    Icon(Icons.Rounded.Refresh, contentDescription = null)
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Phân tích lại")
                                }
                            }
                        }
                    }

                    is AiReaderAnalysisState.Ready -> {
                        val analysis = analysisState.analysis
                        GlassCard(modifier = Modifier.fillMaxWidth()) {
                            Column(
                                modifier = Modifier.padding(18.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Surface(
                                        shape = RoundedCornerShape(50),
                                        color = MintTeal.copy(alpha = 0.2f)
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                                        ) {
                                            Icon(
                                                Icons.Rounded.AutoAwesome,
                                                contentDescription = null,
                                                tint = MintTeal,
                                                modifier = Modifier.size(14.dp)
                                            )
                                            Text(
                                                text = analysis.detectedLanguage,
                                                style = MaterialTheme.typography.labelMedium,
                                                color = MintTeal
                                            )
                                        }
                                    }
                                    Text(
                                        text = "${uiState.voiceGender.labelVi} · ${uiState.region.labelVi}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MutedSlateText
                                    )
                                }

                                Text(
                                    text = analysis.title,
                                    style = MaterialTheme.typography.titleLarge,
                                    color = SoftIceWhite
                                )
                                if (analysis.summary.isNotBlank()) {
                                    Text(
                                        text = analysis.summary,
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = MutedSlateText
                                    )
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    Button(
                                        onClick = onTogglePlayPause,
                                        enabled = playbackState.isReady,
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = if (playbackState.isSpeaking) SunGold else SkyAzure,
                                            contentColor = DeepNavy
                                        ),
                                        shape = RoundedCornerShape(14.dp),
                                        modifier = Modifier
                                            .weight(1f)
                                            .testTag("ai_reader_play_pause_button")
                                    ) {
                                        Icon(
                                            imageVector = if (playbackState.isSpeaking) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                            contentDescription = if (playbackState.isSpeaking) "Dừng đọc" else "Nghe AI đọc biểu cảm"
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text(
                                            text = if (playbackState.isSpeaking) "Dừng đọc" else "Nghe đọc biểu cảm",
                                            fontWeight = FontWeight.Bold
                                        )
                                    }

                                    OutlinedButton(
                                        onClick = onReanalyze,
                                        shape = RoundedCornerShape(14.dp)
                                    ) {
                                        Icon(Icons.Rounded.Refresh, contentDescription = "Đọc lại bằng AI")
                                    }
                                }

                                if (!playbackState.errorMessage.isNullOrBlank()) {
                                    Text(
                                        text = playbackState.errorMessage,
                                        style = MaterialTheme.typography.bodySmall,
                                        color = Color(0xFFFCA5A5)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        val ready = uiState.analysisState as? AiReaderAnalysisState.Ready
        if (ready != null) {
            itemsIndexed(ready.analysis.segments) { idx, segment ->
                val isActive = playbackState.isSpeaking && playbackState.activeSegmentIndex == idx
                GlassCard(
                    containerColor = if (isActive) Color(0x4438BDF8) else Color(0xCC132B44),
                    borderColor = if (isActive) SkyAzure else Color(0x33FFFFFF),
                    modifier = Modifier
                        .fillMaxWidth()
                        .widthIn(max = 900.dp)
                        .padding(horizontal = 16.dp, vertical = 5.dp)
                        .clip(RoundedCornerShape(24.dp))
                        .clickable { onPlayFromSegment(idx) }
                        .testTag("narration_segment_$idx")
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = if (isActive) SkyAzure else Color(0x28FFFFFF)
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    if (isActive) {
                                        Icon(
                                            Icons.Rounded.GraphicEq,
                                            contentDescription = null,
                                            tint = DeepNavy,
                                            modifier = Modifier.size(14.dp)
                                        )
                                    }
                                    Text(
                                        text = segment.emotion.labelVi,
                                        style = MaterialTheme.typography.labelSmall,
                                        color = if (isActive) DeepNavy else SunGold,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }

                            Text(
                                text = "Chạm để đọc từ đoạn này",
                                style = MaterialTheme.typography.labelSmall,
                                color = MutedSlateText
                            )
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = segment.text,
                            style = MaterialTheme.typography.bodyLarge,
                            color = SoftIceWhite
                        )
                    }
                }
            }
        }
    }
}
