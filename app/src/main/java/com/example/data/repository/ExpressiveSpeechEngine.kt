package com.example.data.repository

import android.content.Context
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import com.example.data.model.NarrationSegment
import com.example.data.model.VietnameseRegion
import com.example.data.model.VoiceGender
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.Locale

data class SpeechPlaybackState(
    val isReady: Boolean = false,
    val isSpeaking: Boolean = false,
    val activeSegmentIndex: Int = -1,
    val errorMessage: String? = null
)

class ExpressiveSpeechEngine(
    context: Context,
    private val scope: CoroutineScope
) : TextToSpeech.OnInitListener {

    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    private val _state = MutableStateFlow(SpeechPlaybackState())
    val state: StateFlow<SpeechPlaybackState> = _state.asStateFlow()

    private var currentSegments: List<NarrationSegment> = emptyList()
    private var currentLanguageCode: String = "vi-VN"
    private var currentGender: VoiceGender = VoiceGender.FEMALE
    private var currentRegion: VietnameseRegion = VietnameseRegion.HANOI
    private var playbackJob: Job? = null

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            tts?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(utteranceId: String?) {
                    val idx = utteranceId?.removePrefix("seg_")?.toIntOrNull() ?: return
                    _state.value = _state.value.copy(
                        isSpeaking = true,
                        activeSegmentIndex = idx,
                        errorMessage = null
                    )
                }

                override fun onDone(utteranceId: String?) {
                    val idx = utteranceId?.removePrefix("seg_")?.toIntOrNull() ?: return
                    val nextIdx = idx + 1
                    if (nextIdx < currentSegments.size && _state.value.isSpeaking) {
                        val pause = currentSegments[idx].pauseMs
                        playbackJob?.cancel()
                        playbackJob = scope.launch(Dispatchers.Main) {
                            delay(pause)
                            if (_state.value.isSpeaking) {
                                speakSegmentAt(nextIdx)
                            }
                        }
                    } else {
                        _state.value = _state.value.copy(
                            isSpeaking = false,
                            activeSegmentIndex = -1
                        )
                    }
                }

                @Deprecated("Deprecated in Java")
                override fun onError(utteranceId: String?) {
                    _state.value = _state.value.copy(
                        isSpeaking = false,
                        errorMessage = "Không thể phát âm đoạn văn bản này trên thiết bị."
                    )
                }
            })
            _state.value = _state.value.copy(isReady = true)
        } else {
            _state.value = _state.value.copy(
                isReady = false,
                errorMessage = "Thiết bị chưa bật bộ đọc giọng nói TTS."
            )
        }
    }

    fun startReading(
        segments: List<NarrationSegment>,
        languageCode: String,
        gender: VoiceGender,
        region: VietnameseRegion,
        startIndex: Int = 0
    ) {
        if (!_state.value.isReady || segments.isEmpty()) return
        stop()
        currentSegments = segments
        currentLanguageCode = languageCode
        currentGender = gender
        currentRegion = region
        applyLocaleAndVoice()
        _state.value = _state.value.copy(
            isSpeaking = true,
            activeSegmentIndex = startIndex.coerceIn(0, segments.lastIndex),
            errorMessage = null
        )
        speakSegmentAt(startIndex.coerceIn(0, segments.lastIndex))
    }

    fun stop() {
        playbackJob?.cancel()
        tts?.stop()
        _state.value = _state.value.copy(isSpeaking = false, activeSegmentIndex = -1)
    }

    private fun applyLocaleAndVoice() {
        val engine = tts ?: return
        val locale = Locale.forLanguageTag(currentLanguageCode.ifBlank { "vi-VN" })
        val res = engine.setLanguage(locale)
        if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
            engine.setLanguage(Locale("vi", "VN"))
        }

        val voices = runCatching { engine.voices }.getOrNull().orEmpty()
        val langPrefix = locale.language.lowercase()
        val candidates = voices.filter { it.locale.language.lowercase() == langPrefix }
        val preferredVoice = pickMatchingVoice(candidates, currentGender, currentRegion)
        if (preferredVoice != null) {
            engine.voice = preferredVoice
        }
    }

    private fun pickMatchingVoice(
        candidates: List<Voice>,
        gender: VoiceGender,
        region: VietnameseRegion
    ): Voice? {
        if (candidates.isEmpty()) return null
        val genderTokens = if (gender == VoiceGender.FEMALE) {
            listOf("female", "vif", "nu", "f0", "-a", "-c", "woman")
        } else {
            listOf("male", "vim", "nam", "m0", "-b", "-d", "man")
        }
        val regionTokens = if (region == VietnameseRegion.SAIGON) {
            listOf("saigon", "south", "sg", "hcm", "-c", "-d")
        } else {
            listOf("hanoi", "north", "hn", "-a", "-b")
        }
        return candidates.maxByOrNull { voice ->
            val name = voice.name.lowercase()
            var score = 0
            if (genderTokens.any { name.contains(it) }) score += 10
            if (regionTokens.any { name.contains(it) }) score += 5
            if (!voice.isNetworkConnectionRequired) score += 2
            score
        }
    }

    private fun speakSegmentAt(index: Int) {
        val engine = tts ?: return
        val segment = currentSegments.getOrNull(index) ?: return

        val genderPitchOffset = if (currentGender == VoiceGender.MALE) -0.14f else 0.06f
        val regionRateOffset = if (currentRegion == VietnameseRegion.SAIGON) -0.02f else 0.0f
        val finalPitch = (segment.pitch + genderPitchOffset).coerceIn(0.65f, 1.35f)
        val finalRate = (segment.speechRate + regionRateOffset).coerceIn(0.70f, 1.35f)

        engine.setPitch(finalPitch)
        engine.setSpeechRate(finalRate)

        val params = Bundle()
        engine.speak(segment.text, TextToSpeech.QUEUE_FLUSH, params, "seg_$index")
    }

    fun release() {
        playbackJob?.cancel()
        tts?.stop()
        tts?.shutdown()
        tts = null
    }
}
