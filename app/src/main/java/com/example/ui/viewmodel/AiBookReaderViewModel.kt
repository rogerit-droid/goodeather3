package com.example.ui.viewmodel

import android.content.Context
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.SmartBookAnalysis
import com.example.data.model.VietnameseRegion
import com.example.data.model.VoiceGender
import com.example.data.repository.AiBookReaderRepository
import com.example.data.repository.ExpressiveSpeechEngine
import com.example.data.repository.LoadedDocumentSource
import com.example.data.repository.SpeechPlaybackState
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

sealed interface AiReaderAnalysisState {
    data object Idle : AiReaderAnalysisState
    data object Analyzing : AiReaderAnalysisState
    data class Ready(val analysis: SmartBookAnalysis) : AiReaderAnalysisState
    data class Error(val message: String) : AiReaderAnalysisState
}

data class AiBookReaderUiState(
    val selectedUri: Uri? = null,
    val document: LoadedDocumentSource? = null,
    val isLoadingDocument: Boolean = false,
    val documentError: String? = null,
    val analysisState: AiReaderAnalysisState = AiReaderAnalysisState.Idle,
    val voiceGender: VoiceGender = VoiceGender.FEMALE,
    val region: VietnameseRegion = VietnameseRegion.HANOI
)

class AiBookReaderViewModel(
    context: Context,
    private val repository: AiBookReaderRepository = AiBookReaderRepository()
) : ViewModel() {

    private val speechEngine = ExpressiveSpeechEngine(context.applicationContext, viewModelScope)
    val playbackState: StateFlow<SpeechPlaybackState> = speechEngine.state

    private val _uiState = MutableStateFlow(AiBookReaderUiState())
    val uiState: StateFlow<AiBookReaderUiState> = _uiState.asStateFlow()

    fun openDocument(context: Context, uri: Uri, pageIndex: Int = 0) {
        speechEngine.stop()
        _uiState.update {
            it.copy(
                selectedUri = uri,
                isLoadingDocument = true,
                documentError = null,
                analysisState = AiReaderAnalysisState.Idle
            )
        }
        viewModelScope.launch {
            repository.loadDocumentPage(context, uri, pageIndex)
                .onSuccess { doc ->
                    _uiState.update {
                        it.copy(
                            document = doc,
                            isLoadingDocument = false,
                            documentError = null
                        )
                    }
                    analyzeCurrentDocument()
                }
                .onFailure { err ->
                    _uiState.update {
                        it.copy(
                            isLoadingDocument = false,
                            documentError = err.localizedMessage ?: "Không thể đọc tệp đã chọn."
                        )
                    }
                }
        }
    }

    fun changePdfPage(context: Context, newPageIndex: Int) {
        val uri = _uiState.value.selectedUri ?: return
        val doc = _uiState.value.document ?: return
        if (!doc.isPdf || newPageIndex !in 0 until doc.pageCount) return
        openDocument(context, uri, newPageIndex)
    }

    fun setVoiceGender(gender: VoiceGender) {
        _uiState.update { it.copy(voiceGender = gender) }
        if (playbackState.value.isSpeaking) {
            speechEngine.stop()
        }
    }

    fun setRegion(region: VietnameseRegion) {
        _uiState.update { it.copy(region = region) }
        if (playbackState.value.isSpeaking) {
            speechEngine.stop()
        }
    }

    fun analyzeCurrentDocument() {
        val doc = _uiState.value.document ?: return
        val gender = _uiState.value.voiceGender
        val region = _uiState.value.region
        speechEngine.stop()
        _uiState.update { it.copy(analysisState = AiReaderAnalysisState.Analyzing) }

        viewModelScope.launch {
            repository.analyzeAndPrepareNarration(
                fileName = doc.fileName,
                bitmap = doc.previewBitmap,
                voiceGender = gender,
                region = region
            ).onSuccess { analysis ->
                _uiState.update {
                    it.copy(analysisState = AiReaderAnalysisState.Ready(analysis))
                }
            }.onFailure { err ->
                _uiState.update {
                    it.copy(
                        analysisState = AiReaderAnalysisState.Error(
                            err.localizedMessage ?: "Phân tích AI thất bại."
                        )
                    )
                }
            }
        }
    }

    fun togglePlayPause(startSegmentIndex: Int = 0) {
        val ready = _uiState.value.analysisState as? AiReaderAnalysisState.Ready ?: return
        if (playbackState.value.isSpeaking) {
            speechEngine.stop()
        } else {
            speechEngine.startReading(
                segments = ready.analysis.segments,
                languageCode = ready.analysis.languageCode,
                gender = _uiState.value.voiceGender,
                region = _uiState.value.region,
                startIndex = startSegmentIndex
            )
        }
    }

    fun playFromSegment(index: Int) {
        val ready = _uiState.value.analysisState as? AiReaderAnalysisState.Ready ?: return
        speechEngine.startReading(
            segments = ready.analysis.segments,
            languageCode = ready.analysis.languageCode,
            gender = _uiState.value.voiceGender,
            region = _uiState.value.region,
            startIndex = index
        )
    }

    fun stopSpeaking() {
        speechEngine.stop()
    }

    override fun onCleared() {
        super.onCleared()
        speechEngine.release()
    }
}
