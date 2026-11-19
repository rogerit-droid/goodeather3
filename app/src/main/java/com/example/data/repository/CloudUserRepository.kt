package com.example.data.repository

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import com.example.R
import com.example.data.model.BackgroundThemeMode
import com.example.data.model.DonateConfig
import com.example.data.model.DonationRecord
import com.example.data.model.DonationStatus
import com.example.data.model.JournalEntry
import com.example.data.model.JournalMood
import com.example.data.model.UserProfile
import com.example.firebase.OperationType
import com.example.firebase.handleFirestoreError
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreException
import com.google.firebase.firestore.Query
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.emitAll
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream

class CloudUserRepository(
    private val db: FirebaseFirestore,
    private val auth: FirebaseAuth = Firebase.auth
) {
    constructor(context: Context) : this(
        FirebaseFirestore.getInstance(
            context.applicationContext.getString(R.string.firestore_database_id)
        )
    )

    private fun requireUserId(): String =
        auth.currentUser?.uid
            ?: throw IllegalStateException("Người dùng cần đăng nhập Google trước khi truy cập dữ liệu.")

    fun isCurrentUserAdmin(): Boolean {
        val user = auth.currentUser ?: return false
        val email = user.email?.lowercase()?.trim() ?: return false
        return user.isEmailVerified && (
            email == "tranthanh071990qt@gmail.com" ||
                email == "rogerit@homnreen-vn.com"
            )
    }

    // --- User Profile ---

    suspend fun ensureUserProfile(userId: String, displayName: String, email: String): Result<Unit> {
        val docPath = "users/$userId"
        return try {
            val uid = requireUserId()
            check(uid == userId) { "Sai UID người dùng." }
            val docRef = db.collection("users").document(userId)
            val snapshot = docRef.get().await()
            if (!snapshot.exists()) {
                val safeName = displayName.trim().ifBlank { "Người dùng" }.take(80)
                val safeEmail = email.trim().ifBlank { "user@gmail.com" }.take(120)
                val payload = mapOf(
                    "userId" to uid,
                    "displayName" to safeName,
                    "email" to safeEmail,
                    "preferredScene" to BackgroundThemeMode.AUTO.name,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
                docRef.set(payload).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    fun observeUserProfile(userId: String): Flow<UserProfile?> = flow {
        val path = "users/$userId"
        emitAll(
            db.collection("users").document(userId)
                .snapshots()
                .map { snapshot ->
                    snapshot.toObject(
                        UserProfile::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    )
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val ex = firestoreError ?: (error as? Exception)
                    if (ex != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(ex, OperationType.GET, path)
                    }
                    throw error
                }
        )
    }

    suspend fun updatePreferredScene(userId: String, scene: BackgroundThemeMode): Result<Unit> {
        val docPath = "users/$userId"
        return try {
            val uid = requireUserId()
            check(uid == userId)
            db.collection("users").document(userId).update(
                mapOf(
                    "preferredScene" to scene.name,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    // --- Journals ---

    fun observeJournals(userId: String): Flow<List<JournalEntry>> = flow {
        val path = "users/$userId/journals"
        emitAll(
            db.collection("users").document(userId).collection("journals")
                .orderBy("createdAt", Query.Direction.DESCENDING)
                .snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        JournalEntry::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    )
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val ex = firestoreError ?: (error as? Exception)
                    if (ex != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(ex, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    suspend fun addJournalEntry(
        userId: String,
        title: String,
        content: String,
        mood: JournalMood,
        weatherSnapshot: String,
        locationName: String
    ): Result<Unit> {
        var docPath = "users/$userId/journals"
        return try {
            val uid = requireUserId()
            check(uid == userId)
            val cleanTitle = title.trim().take(120)
            val cleanContent = content.trim().take(5000)
            require(cleanTitle.isNotEmpty()) { "Tiêu đề nhật ký không được để trống." }
            require(cleanContent.isNotEmpty()) { "Nội dung nhật ký không được để trống." }

            val docRef = db.collection("users").document(userId).collection("journals").document()
            docPath = docRef.path
            val payload = mapOf(
                "userId" to uid,
                "title" to cleanTitle,
                "content" to cleanContent,
                "mood" to mood.name,
                "weatherSnapshot" to weatherSnapshot.trim().take(160),
                "locationName" to locationName.trim().take(120),
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun updateJournalEntry(
        userId: String,
        entryId: String,
        title: String,
        content: String,
        mood: JournalMood,
        weatherSnapshot: String,
        locationName: String
    ): Result<Unit> {
        val docPath = "users/$userId/journals/$entryId"
        return try {
            val uid = requireUserId()
            check(uid == userId)
            require(entryId.isNotBlank())
            val cleanTitle = title.trim().take(120)
            val cleanContent = content.trim().take(5000)
            require(cleanTitle.isNotEmpty()) { "Tiêu đề nhật ký không được để trống." }
            require(cleanContent.isNotEmpty()) { "Nội dung nhật ký không được để trống." }

            db.collection("users").document(userId).collection("journals").document(entryId)
                .update(
                    mapOf(
                        "title" to cleanTitle,
                        "content" to cleanContent,
                        "mood" to mood.name,
                        "weatherSnapshot" to weatherSnapshot.trim().take(160),
                        "locationName" to locationName.trim().take(120),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun deleteJournalEntry(userId: String, entryId: String): Result<Unit> {
        val docPath = "users/$userId/journals/$entryId"
        return try {
            val uid = requireUserId()
            check(uid == userId)
            require(entryId.isNotBlank())
            db.collection("users").document(userId).collection("journals").document(entryId)
                .delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.DELETE, docPath)
            Result.failure(e)
        }
    }

    // --- Donate Config (/app_config/donate) ---

    fun observeDonateConfig(): Flow<DonateConfig> = flow {
        val path = "app_config/donate"
        emitAll(
            db.collection("app_config").document("donate")
                .snapshots()
                .map { snapshot ->
                    snapshot.toObject(
                        DonateConfig::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    ) ?: DonateConfig()
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val ex = firestoreError ?: (error as? Exception)
                    if (ex != null && auth.currentUser != null) {
                        handleFirestoreError(ex, OperationType.GET, path)
                    }
                    throw error
                }
        )
    }

    suspend fun saveDonateConfig(
        bankName: String,
        accountNumber: String,
        accountHolder: String,
        contactEmail: String,
        contactPhone: String,
        donateMessage: String,
        qrImageUrl: String,
        qrImageBase64: String
    ): Result<Unit> {
        val docPath = "app_config/donate"
        return try {
            val user = auth.currentUser ?: error("Chưa đăng nhập.")
            val cleanBank = bankName.trim().take(80)
            val cleanAcc = accountNumber.trim().take(40)
            val cleanHolder = accountHolder.trim().take(80)
            val cleanEmail = contactEmail.trim().take(120)
            require(cleanBank.isNotEmpty()) { "Tên ngân hàng không được để trống." }
            require(cleanAcc.length >= 4) { "Số tài khoản tối thiểu 4 ký tự." }
            require(cleanHolder.isNotEmpty()) { "Tên chủ tài khoản không được để trống." }
            require(cleanEmail.length >= 3) { "Email liên hệ không hợp lệ." }
            require(qrImageBase64.length <= 450_000) { "Ảnh QR vượt quá dung lượng cho phép (tối đa ~330KB)." }

            val payload = mapOf(
                "bankName" to cleanBank,
                "accountNumber" to cleanAcc,
                "accountHolder" to cleanHolder,
                "contactEmail" to cleanEmail,
                "contactPhone" to contactPhone.trim().take(30),
                "donateMessage" to donateMessage.trim().take(400),
                "qrImageUrl" to qrImageUrl.trim().take(600),
                "qrImageBase64" to qrImageBase64,
                "updatedBy" to (user.email ?: user.uid).take(120),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            db.collection("app_config").document("donate").set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.WRITE, docPath)
            Result.failure(e)
        }
    }

    // --- Donations (/donations/{donationId}) ---

    fun observeDonations(userId: String, isAdmin: Boolean): Flow<List<DonationRecord>> = flow {
        val path = "donations"
        val query = if (isAdmin) {
            db.collection("donations")
                .orderBy("createdAt", Query.Direction.DESCENDING)
                .limit(50)
        } else {
            db.collection("donations")
                .whereEqualTo("userId", userId)
                .orderBy("createdAt", Query.Direction.DESCENDING)
                .limit(30)
        }

        emitAll(
            query.snapshots()
                .map { snapshot ->
                    snapshot.toObjects(
                        DonationRecord::class.java,
                        DocumentSnapshot.ServerTimestampBehavior.ESTIMATE
                    )
                }
                .catch { error ->
                    val firestoreError = generateSequence(error) { it.cause }
                        .filterIsInstance<FirebaseFirestoreException>()
                        .firstOrNull()
                    if (firestoreError == null && error is CancellationException) throw error
                    val ex = firestoreError ?: (error as? Exception)
                    if (ex != null && auth.currentUser?.uid == userId) {
                        handleFirestoreError(ex, OperationType.LIST, path)
                    }
                    throw error
                }
        )
    }

    suspend fun createDonationPledge(
        userId: String,
        userName: String,
        amountVnd: Long,
        message: String
    ): Result<Unit> {
        var docPath = "donations"
        return try {
            val uid = requireUserId()
            check(uid == userId)
            require(amountVnd in 1_000L..500_000_000L) { "Số tiền ủng hộ từ 1.000đ đến 500.000.000đ." }

            val docRef = db.collection("donations").document()
            docPath = docRef.path
            val payload = mapOf(
                "userId" to uid,
                "userName" to userName.trim().ifBlank { "Người ủng hộ" }.take(80),
                "amountVnd" to amountVnd,
                "message" to message.trim().take(300),
                "status" to DonationStatus.PENDING.name,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
            docRef.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.CREATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun confirmDonation(donationId: String): Result<Unit> {
        val docPath = "donations/$donationId"
        return try {
            requireUserId()
            require(donationId.isNotBlank())
            db.collection("donations").document(donationId).update(
                mapOf(
                    "status" to DonationStatus.CONFIRMED.name,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            handleFirestoreError(e, OperationType.UPDATE, docPath)
            Result.failure(e)
        }
    }

    suspend fun encodeQrImageToBase64(context: Context, uri: Uri): Result<String> = withContext(Dispatchers.IO) {
        try {
            val input = context.contentResolver.openInputStream(uri)
                ?: error("Không thể đọc ảnh từ thiết bị.")
            val decoded = input.use { BitmapFactory.decodeStream(it) }
                ?: error("Tệp ảnh không hợp lệ.")

            val maxDim = 420
            val scale = minOf(1f, maxDim.toFloat() / maxOf(decoded.width, decoded.height))
            val scaled = if (scale < 1f) {
                Bitmap.createScaledBitmap(
                    decoded,
                    (decoded.width * scale).toInt().coerceAtLeast(1),
                    (decoded.height * scale).toInt().coerceAtLeast(1),
                    true
                )
            } else {
                decoded
            }

            val baos = ByteArrayOutputStream()
            scaled.compress(Bitmap.CompressFormat.JPEG, 82, baos)
            val bytes = baos.toByteArray()
            val encoded = Base64.encodeToString(bytes, Base64.NO_WRAP)
            require(encoded.length <= 440_000) { "Ảnh QR sau nén vẫn quá lớn." }
            Result.success(encoded)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
