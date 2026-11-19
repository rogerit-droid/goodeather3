package com.example.ui.viewmodel

import android.content.Context
import android.net.Uri
import android.util.Log
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.BackgroundThemeMode
import com.example.data.model.DonateConfig
import com.example.data.model.DonationRecord
import com.example.data.model.JournalEntry
import com.example.data.model.JournalMood
import com.example.data.model.UserProfile
import com.example.data.repository.CloudUserRepository
import com.google.firebase.firestore.FirebaseFirestoreException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

private const val CLOUD_VM_TAG = "CloudAccountVM"

sealed interface CloudStreamState<out T> {
    data object Loading : CloudStreamState<Nothing>
    data class Success<T>(val data: T) : CloudStreamState<T>
    data class Error(val message: String) : CloudStreamState<Nothing>
}

data class CloudActionFeedback(
    val isBusy: Boolean = false,
    val message: String? = null,
    val isError: Boolean = false
)

class CloudAccountViewModel(
    private val repository: CloudUserRepository,
    val currentUserId: String,
    val userDisplayName: String,
    val userEmail: String
) : ViewModel() {

    val isAdmin: Boolean = repository.isCurrentUserAdmin()

    private val _actionFeedback = MutableStateFlow(CloudActionFeedback())
    val actionFeedback: StateFlow<CloudActionFeedback> = _actionFeedback.asStateFlow()

    val profileState: StateFlow<CloudStreamState<UserProfile?>> =
        repository.observeUserProfile(currentUserId)
            .map<UserProfile?, CloudStreamState<UserProfile?>> { CloudStreamState.Success(it) }
            .catch { error ->
                val firestoreError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (firestoreError == null && error is CancellationException) throw error
                val root = firestoreError ?: error
                Log.w(CLOUD_VM_TAG, "Profile stream error", root)
                emit(CloudStreamState.Error(root.localizedMessage ?: "Không thể tải hồ sơ người dùng."))
            }
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(5000L),
                initialValue = CloudStreamState.Loading
            )

    val journalsState: StateFlow<CloudStreamState<List<JournalEntry>>> =
        repository.observeJournals(currentUserId)
            .map<List<JournalEntry>, CloudStreamState<List<JournalEntry>>> { CloudStreamState.Success(it) }
            .catch { error ->
                val firestoreError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (firestoreError == null && error is CancellationException) throw error
                val root = firestoreError ?: error
                Log.w(CLOUD_VM_TAG, "Journals stream error", root)
                emit(CloudStreamState.Error(root.localizedMessage ?: "Không thể tải nhật ký."))
            }
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(5000L),
                initialValue = CloudStreamState.Loading
            )

    val donateConfigState: StateFlow<CloudStreamState<DonateConfig>> =
        repository.observeDonateConfig()
            .map<DonateConfig, CloudStreamState<DonateConfig>> { CloudStreamState.Success(it) }
            .catch { error ->
                val firestoreError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (firestoreError == null && error is CancellationException) throw error
                val root = firestoreError ?: error
                Log.w(CLOUD_VM_TAG, "Donate config stream error", root)
                emit(CloudStreamState.Error(root.localizedMessage ?: "Không thể tải cấu hình Donate."))
            }
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(5000L),
                initialValue = CloudStreamState.Loading
            )

    val donationsState: StateFlow<CloudStreamState<List<DonationRecord>>> =
        repository.observeDonations(currentUserId, isAdmin)
            .map<List<DonationRecord>, CloudStreamState<List<DonationRecord>>> { CloudStreamState.Success(it) }
            .catch { error ->
                val firestoreError = generateSequence(error) { it.cause }
                    .filterIsInstance<FirebaseFirestoreException>()
                    .firstOrNull()
                if (firestoreError == null && error is CancellationException) throw error
                val root = firestoreError ?: error
                Log.w(CLOUD_VM_TAG, "Donations stream error", root)
                emit(CloudStreamState.Error(root.localizedMessage ?: "Không thể tải lịch sử ủng hộ."))
            }
            .stateIn(
                scope = viewModelScope,
                started = SharingStarted.WhileSubscribed(5000L),
                initialValue = CloudStreamState.Loading
            )

    init {
        viewModelScope.launch {
            repository.ensureUserProfile(
                userId = currentUserId,
                displayName = userDisplayName,
                email = userEmail
            )
        }
    }

    fun setPreferredScene(mode: BackgroundThemeMode) {
        viewModelScope.launch {
            repository.updatePreferredScene(currentUserId, mode)
                .onFailure { err ->
                    _actionFeedback.update {
                        it.copy(message = err.localizedMessage ?: "Lỗi lưu ảnh nền.", isError = true)
                    }
                }
        }
    }

    fun addJournal(
        title: String,
        content: String,
        mood: JournalMood,
        weatherSnapshot: String,
        locationName: String
    ) {
        viewModelScope.launch {
            _actionFeedback.update { it.copy(isBusy = true, message = null, isError = false) }
            repository.addJournalEntry(
                userId = currentUserId,
                title = title,
                content = content,
                mood = mood,
                weatherSnapshot = weatherSnapshot,
                locationName = locationName
            ).onSuccess {
                _actionFeedback.update {
                    it.copy(isBusy = false, message = "Đã lưu nhật ký lên đám mây.", isError = false)
                }
            }.onFailure { err ->
                _actionFeedback.update {
                    it.copy(isBusy = false, message = err.localizedMessage ?: "Lưu nhật ký thất bại.", isError = true)
                }
            }
        }
    }

    fun updateJournal(
        entryId: String,
        title: String,
        content: String,
        mood: JournalMood,
        weatherSnapshot: String,
        locationName: String
    ) {
        viewModelScope.launch {
            _actionFeedback.update { it.copy(isBusy = true, message = null, isError = false) }
            repository.updateJournalEntry(
                userId = currentUserId,
                entryId = entryId,
                title = title,
                content = content,
                mood = mood,
                weatherSnapshot = weatherSnapshot,
                locationName = locationName
            ).onSuccess {
                _actionFeedback.update {
                    it.copy(isBusy = false, message = "Đã cập nhật nhật ký.", isError = false)
                }
            }.onFailure { err ->
                _actionFeedback.update {
                    it.copy(isBusy = false, message = err.localizedMessage ?: "Cập nhật thất bại.", isError = true)
                }
            }
        }
    }

    fun deleteJournal(entryId: String) {
        viewModelScope.launch {
            repository.deleteJournalEntry(currentUserId, entryId)
                .onSuccess {
                    _actionFeedback.update { it.copy(message = "Đã xóa mục nhật ký.", isError = false) }
                }
                .onFailure { err ->
                    _actionFeedback.update {
                        it.copy(message = err.localizedMessage ?: "Không thể xóa nhật ký.", isError = true)
                    }
                }
        }
    }

    fun saveDonateConfig(
        bankName: String,
        accountNumber: String,
        accountHolder: String,
        contactEmail: String,
        contactPhone: String,
        donateMessage: String,
        qrImageUrl: String,
        qrImageBase64: String
    ) {
        viewModelScope.launch {
            _actionFeedback.update { it.copy(isBusy = true, message = null, isError = false) }
            repository.saveDonateConfig(
                bankName = bankName,
                accountNumber = accountNumber,
                accountHolder = accountHolder,
                contactEmail = contactEmail,
                contactPhone = contactPhone,
                donateMessage = donateMessage,
                qrImageUrl = qrImageUrl,
                qrImageBase64 = qrImageBase64
            ).onSuccess {
                _actionFeedback.update {
                    it.copy(isBusy = false, message = "Đã lưu thông tin ngân hàng & mã QR Admin.", isError = false)
                }
            }.onFailure { err ->
                _actionFeedback.update {
                    it.copy(isBusy = false, message = err.localizedMessage ?: "Lưu cấu hình thất bại.", isError = true)
                }
            }
        }
    }

    fun uploadQrPhotoAndGetBase64(context: Context, uri: Uri, onReady: (String) -> Unit) {
        viewModelScope.launch {
            _actionFeedback.update { it.copy(isBusy = true, message = null, isError = false) }
            repository.encodeQrImageToBase64(context, uri)
                .onSuccess { b64 ->
                    _actionFeedback.update {
                        it.copy(isBusy = false, message = "Đã tải ảnh QR sẵn sàng lưu.", isError = false)
                    }
                    onReady(b64)
                }
                .onFailure { err ->
                    _actionFeedback.update {
                        it.copy(isBusy = false, message = err.localizedMessage ?: "Không đọc được ảnh QR.", isError = true)
                    }
                }
        }
    }

    fun submitDonationPledge(amountVnd: Long, message: String) {
        viewModelScope.launch {
            _actionFeedback.update { it.copy(isBusy = true, message = null, isError = false) }
            repository.createDonationPledge(
                userId = currentUserId,
                userName = userDisplayName,
                amountVnd = amountVnd,
                message = message
            ).onSuccess {
                _actionFeedback.update {
                    it.copy(isBusy = false, message = "Cảm ơn bạn đã gửi ủng hộ Bonus đến RogerChen!", isError = false)
                }
            }.onFailure { err ->
                _actionFeedback.update {
                    it.copy(isBusy = false, message = err.localizedMessage ?: "Gửi ghi nhận thất bại.", isError = true)
                }
            }
        }
    }

    fun confirmDonation(donationId: String) {
        viewModelScope.launch {
            repository.confirmDonation(donationId)
                .onSuccess {
                    _actionFeedback.update { it.copy(message = "Đã xác nhận lời cảm ơn.", isError = false) }
                }
                .onFailure { err ->
                    _actionFeedback.update {
                        it.copy(message = err.localizedMessage ?: "Không thể xác nhận.", isError = true)
                    }
                }
        }
    }

    fun clearFeedback() {
        _actionFeedback.update { it.copy(message = null) }
    }
}
