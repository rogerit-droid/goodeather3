package com.example.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.util.Base64
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Logout
import androidx.compose.material.icons.rounded.AccountBalance
import androidx.compose.material.icons.rounded.AdminPanelSettings
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Email
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Landscape
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material.icons.rounded.Upload
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import coil.compose.AsyncImage
import com.example.data.model.BackgroundThemeMode
import com.example.data.model.DonateConfig
import com.example.data.model.DonationRecord
import com.example.data.model.DonationStatus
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
import java.text.NumberFormat
import java.util.Locale

@Composable
fun ProfileDonateScreen(
    userDisplayName: String,
    userEmail: String,
    isAdmin: Boolean,
    preferredSceneMode: BackgroundThemeMode,
    activeScene: WeatherScene,
    donateConfigState: CloudStreamState<DonateConfig>,
    donationsState: CloudStreamState<List<DonationRecord>>,
    feedback: CloudActionFeedback,
    contentPadding: PaddingValues,
    onSelectSceneMode: (BackgroundThemeMode) -> Unit,
    onSubmitDonation: (amountVnd: Long, message: String) -> Unit,
    onConfirmDonation: (donationId: String) -> Unit,
    onSaveDonateConfig: (
        bankName: String,
        accountNumber: String,
        accountHolder: String,
        contactEmail: String,
        contactPhone: String,
        donateMessage: String,
        qrImageUrl: String,
        qrImageBase64: String
    ) -> Unit,
    onPickQrPhoto: (Uri, (String) -> Unit) -> Unit,
    onClearFeedback: () -> Unit,
    onSignOut: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val vndFormat = remember { NumberFormat.getNumberInstance(Locale("vi", "VN")) }

    val donateConfig = (donateConfigState as? CloudStreamState.Success)?.data ?: DonateConfig()

    var selectedAmount by remember { mutableLongStateOf(50_000L) }
    var donorMessage by remember { mutableStateOf("") }

    // Admin Editor local fields synced from Firestore
    var bankName by remember { mutableStateOf(donateConfig.bankName) }
    var accountNumber by remember { mutableStateOf(donateConfig.accountNumber) }
    var accountHolder by remember { mutableStateOf(donateConfig.accountHolder) }
    var contactEmail by remember { mutableStateOf(donateConfig.contactEmail) }
    var contactPhone by remember { mutableStateOf(donateConfig.contactPhone) }
    var donateMessage by remember { mutableStateOf(donateConfig.donateMessage) }
    var qrImageUrl by remember { mutableStateOf(donateConfig.qrImageUrl) }
    var qrImageBase64 by remember { mutableStateOf(donateConfig.qrImageBase64) }

    LaunchedEffect(donateConfig) {
        bankName = donateConfig.bankName
        accountNumber = donateConfig.accountNumber
        accountHolder = donateConfig.accountHolder
        contactEmail = donateConfig.contactEmail
        contactPhone = donateConfig.contactPhone
        donateMessage = donateConfig.donateMessage
        qrImageUrl = donateConfig.qrImageUrl
        qrImageBase64 = donateConfig.qrImageBase64
    }

    val qrPhotoPicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        if (uri != null) {
            onPickQrPhoto(uri) { b64 -> qrImageBase64 = b64 }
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
                    contentDescription = "Hồ sơ & Ủng hộ",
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
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .statusBarsPadding()
                        .padding(horizontal = 20.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.Bottom,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = userDisplayName.ifBlank { "Thành viên GoodWeather" },
                            style = MaterialTheme.typography.headlineSmall,
                            color = SoftIceWhite
                        )
                        Text(
                            text = userEmail,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MutedSlateText
                        )
                    }
                    OutlinedButton(
                        onClick = onSignOut,
                        shape = RoundedCornerShape(50),
                        modifier = Modifier.testTag("sign_out_button")
                    ) {
                        Icon(
                            Icons.AutoMirrored.Rounded.Logout,
                            contentDescription = "Đăng xuất",
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Đăng xuất")
                    }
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

        // Vietnam Homeland Scenery Theme Picker
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 900.dp)
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                GlassCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(18.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Rounded.Landscape, contentDescription = null, tint = MintTeal)
                            Text(
                                text = "Ảnh nền Quê hương Việt Nam",
                                style = MaterialTheme.typography.titleMedium,
                                color = SoftIceWhite
                            )
                        }
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            BackgroundThemeMode.entries.forEach { mode ->
                                val selected = preferredSceneMode == mode
                                val previewRes = when (mode) {
                                    BackgroundThemeMode.AUTO -> WeatherScene.SUNNY.drawableRes
                                    BackgroundThemeMode.SUNNY -> WeatherScene.SUNNY.drawableRes
                                    BackgroundThemeMode.CLOUDY -> WeatherScene.CLOUDY.drawableRes
                                    BackgroundThemeMode.RAIN -> WeatherScene.RAIN.drawableRes
                                    BackgroundThemeMode.NIGHT -> WeatherScene.NIGHT.drawableRes
                                }
                                Column(
                                    modifier = Modifier
                                        .width(136.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .border(
                                            width = if (selected) 2.dp else 1.dp,
                                            color = if (selected) SkyAzure else Color(0x33FFFFFF),
                                            shape = RoundedCornerShape(16.dp)
                                        )
                                        .clickable { onSelectSceneMode(mode) }
                                        .testTag("scene_mode_${mode.name}")
                                ) {
                                    Image(
                                        painter = painterResource(id = previewRes),
                                        contentDescription = mode.labelVi,
                                        contentScale = ContentScale.Crop,
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(74.dp)
                                    )
                                    Column(modifier = Modifier.padding(10.dp)) {
                                        Text(
                                            text = mode.labelVi,
                                            style = MaterialTheme.typography.labelMedium,
                                            color = if (selected) SkyAzure else SoftIceWhite,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                // Donate / Bonus Card
                GlassCard(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Rounded.Favorite, contentDescription = null, tint = SunGold)
                            Text(
                                text = "Ủng hộ / Bonus cho tác giả",
                                style = MaterialTheme.typography.titleMedium,
                                color = SoftIceWhite
                            )
                        }

                        Text(
                            text = donateConfig.donateMessage,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MutedSlateText
                        )

                        // QR Display (Base64 uploaded by Admin or URL from Admin Web Portal)
                        val decodedQrBitmap = remember(donateConfig.qrImageBase64) {
                            if (donateConfig.qrImageBase64.isNotBlank()) {
                                runCatching {
                                    val bytes = Base64.decode(donateConfig.qrImageBase64, Base64.DEFAULT)
                                    BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                                }.getOrNull()
                            } else null
                        }

                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0x22FFFFFF))
                                .padding(16.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            when {
                                decodedQrBitmap != null -> {
                                    Image(
                                        bitmap = decodedQrBitmap.asImageBitmap(),
                                        contentDescription = "Mã QR nhận ủng hộ",
                                        contentScale = ContentScale.Fit,
                                        modifier = Modifier
                                            .size(210.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color.White)
                                    )
                                }

                                donateConfig.qrImageUrl.isNotBlank() -> {
                                    AsyncImage(
                                        model = donateConfig.qrImageUrl,
                                        contentDescription = "Mã QR nhận ủng hộ",
                                        contentScale = ContentScale.Fit,
                                        modifier = Modifier
                                            .size(210.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color.White)
                                    )
                                }

                                else -> {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Icon(
                                            Icons.Rounded.QrCode2,
                                            contentDescription = "Chưa có mã QR",
                                            tint = MutedSlateText,
                                            modifier = Modifier.size(56.dp)
                                        )
                                        Spacer(modifier = Modifier.height(6.dp))
                                        Text(
                                            text = if (donateConfig.accountNumber.isNotBlank()) {
                                                "Chuyển khoản theo thông tin ngân hàng bên dưới"
                                            } else {
                                                "Admin chưa cập nhật mã QR / số tài khoản"
                                            },
                                            style = MaterialTheme.typography.labelMedium,
                                            color = MutedSlateText
                                        )
                                    }
                                }
                            }
                        }

                        // Bank Account Details + Copy
                        if (donateConfig.accountNumber.isNotBlank()) {
                            Surface(
                                shape = RoundedCornerShape(16.dp),
                                color = Color(0x26FFFFFF),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = donateConfig.bankName,
                                            style = MaterialTheme.typography.labelMedium,
                                            color = SkyAzure
                                        )
                                        Text(
                                            text = donateConfig.accountNumber,
                                            style = MaterialTheme.typography.titleLarge,
                                            color = SoftIceWhite,
                                            fontWeight = FontWeight.Bold
                                        )
                                        Text(
                                            text = "Chủ TK: ${donateConfig.accountHolder}",
                                            style = MaterialTheme.typography.bodyMedium,
                                            color = MutedSlateText
                                        )
                                    }
                                    IconButton(
                                        onClick = {
                                            copyToClipboard(context, "STK", donateConfig.accountNumber)
                                        },
                                        modifier = Modifier.testTag("copy_bank_account_button")
                                    ) {
                                        Icon(
                                            Icons.Rounded.ContentCopy,
                                            contentDescription = "Sao chép số tài khoản",
                                            tint = SunGold
                                        )
                                    }
                                }
                            }
                        }

                        // Bonus Tier Buttons
                        Text(
                            text = "Gửi lời nhắn cảm ơn & ghi nhận Bonus",
                            style = MaterialTheme.typography.labelLarge,
                            color = SoftIceWhite
                        )
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            listOf(20_000L, 50_000L, 100_000L, 200_000L).forEach { amt ->
                                val selected = selectedAmount == amt
                                Surface(
                                    shape = RoundedCornerShape(50),
                                    color = if (selected) SunGold else Color(0x28FFFFFF),
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(50))
                                        .clickable { selectedAmount = amt }
                                ) {
                                    Text(
                                        text = "${vndFormat.format(amt)}đ",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = if (selected) DeepNavy else SoftIceWhite,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                                    )
                                }
                            }
                        }

                        OutlinedTextField(
                            value = donorMessage,
                            onValueChange = { if (it.length <= 300) donorMessage = it },
                            label = { Text("Lời nhắn gửi RogerChen (tùy chọn)") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )

                        Button(
                            onClick = {
                                onSubmitDonation(selectedAmount, donorMessage)
                                donorMessage = ""
                            },
                            enabled = !feedback.isBusy,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = SunGold,
                                contentColor = DeepNavy
                            ),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("submit_donation_button")
                        ) {
                            Text(
                                text = "Ghi nhận ủng hộ ${vndFormat.format(selectedAmount)}đ",
                                fontWeight = FontWeight.Bold
                            )
                        }
                    }
                }

                // Creator & Contact Info Card
                GlassCard(modifier = Modifier.fillMaxWidth()) {
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "Thông tin tác giả & liên hệ",
                            style = MaterialTheme.typography.titleMedium,
                            color = SoftIceWhite
                        )
                        Text(
                            text = "Người tạo ứng dụng: rogerchen",
                            style = MaterialTheme.typography.bodyLarge,
                            color = SkyAzure,
                            fontWeight = FontWeight.SemiBold
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "Email: tranthanh071990qt@gmail.com",
                                style = MaterialTheme.typography.bodyMedium,
                                color = SoftIceWhite,
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(
                                onClick = {
                                    copyToClipboard(context, "Email", "tranthanh071990qt@gmail.com")
                                }
                            ) {
                                Icon(Icons.Rounded.ContentCopy, contentDescription = "Sao chép email", tint = SkyAzure)
                            }
                            IconButton(
                                onClick = {
                                    val intent = Intent(Intent.ACTION_SENDTO).apply {
                                        data = Uri.parse("mailto:tranthanh071990qt@gmail.com")
                                    }
                                    runCatching { context.startActivity(intent) }
                                }
                            ) {
                                Icon(Icons.Rounded.Email, contentDescription = "Gửi email", tint = SunGold)
                            }
                        }
                        if (donateConfig.contactPhone.isNotBlank()) {
                            Text(
                                text = "Điện thoại / Zalo: ${donateConfig.contactPhone}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = MutedSlateText
                            )
                        }
                    }
                }

                // Admin Management Panel (synced with Firestore /app_config/donate)
                if (isAdmin) {
                    GlassCard(
                        borderColor = SunGold.copy(alpha = 0.6f),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(Icons.Rounded.AdminPanelSettings, contentDescription = null, tint = SunGold)
                                Text(
                                    text = "Quản trị Admin (Ngân hàng & QR)",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = SunGold
                                )
                            }
                            Text(
                                text = "Cập nhật tại đây hoặc từ trang quản trị Web qua Firestore (/app_config/donate).",
                                style = MaterialTheme.typography.labelSmall,
                                color = MutedSlateText
                            )

                            OutlinedTextField(
                                value = bankName,
                                onValueChange = { bankName = it },
                                label = { Text("Tên ngân hàng") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = accountNumber,
                                onValueChange = { accountNumber = it },
                                label = { Text("Số tài khoản nhận tiền") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = accountHolder,
                                onValueChange = { accountHolder = it },
                                label = { Text("Tên chủ tài khoản") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = contactPhone,
                                onValueChange = { contactPhone = it },
                                label = { Text("Số điện thoại / Zalo liên hệ") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = contactEmail,
                                onValueChange = { contactEmail = it },
                                label = { Text("Email liên hệ") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = donateMessage,
                                onValueChange = { donateMessage = it },
                                label = { Text("Lời cảm ơn hiển thị") },
                                modifier = Modifier.fillMaxWidth()
                            )
                            OutlinedTextField(
                                value = qrImageUrl,
                                onValueChange = { qrImageUrl = it },
                                label = { Text("Link ảnh QR từ Web (tùy chọn)") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                OutlinedButton(
                                    onClick = {
                                        qrPhotoPicker.launch(
                                            PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                        )
                                    },
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Icon(Icons.Rounded.Upload, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Tải ảnh QR")
                                }

                                Button(
                                    onClick = {
                                        onSaveDonateConfig(
                                            bankName,
                                            accountNumber,
                                            accountHolder,
                                            contactEmail,
                                            contactPhone,
                                            donateMessage,
                                            qrImageUrl,
                                            qrImageBase64
                                        )
                                    },
                                    enabled = !feedback.isBusy,
                                    modifier = Modifier
                                        .weight(1f)
                                        .testTag("admin_save_donate_config_button")
                                ) {
                                    Icon(Icons.Rounded.AccountBalance, contentDescription = null, modifier = Modifier.size(18.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Lưu cấu hình")
                                }
                            }
                        }
                    }
                }
            }
        }

        // Supporter / Donation Records
        val donations = (donationsState as? CloudStreamState.Success)?.data.orEmpty()
        if (donations.isNotEmpty()) {
            item {
                Text(
                    text = if (isAdmin) "Danh sách người ủng hộ" else "Lịch sử ủng hộ của bạn",
                    style = MaterialTheme.typography.titleMedium,
                    color = SoftIceWhite,
                    modifier = Modifier
                        .fillMaxWidth()
                        .widthIn(max = 900.dp)
                        .padding(horizontal = 16.dp, vertical = 6.dp)
                )
            }
            items(donations, key = { it.id }) { record ->
                val status = DonationStatus.fromRaw(record.status)
                GlassCard(
                    modifier = Modifier
                        .fillMaxWidth()
                        .widthIn(max = 900.dp)
                        .padding(horizontal = 16.dp, vertical = 4.dp)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "${record.userName} · ${vndFormat.format(record.amountVnd)}đ",
                                style = MaterialTheme.typography.labelLarge,
                                color = SoftIceWhite
                            )
                            if (record.message.isNotBlank()) {
                                Text(
                                    text = record.message,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MutedSlateText
                                )
                            }
                            Text(
                                text = status.labelVi,
                                style = MaterialTheme.typography.labelSmall,
                                color = if (status == DonationStatus.CONFIRMED) MintTeal else SunGold
                            )
                        }
                        if (isAdmin && status == DonationStatus.PENDING) {
                            IconButton(onClick = { onConfirmDonation(record.id) }) {
                                Icon(
                                    Icons.Rounded.CheckCircle,
                                    contentDescription = "Xác nhận cảm ơn",
                                    tint = MintTeal
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun copyToClipboard(context: Context, label: String, text: String) {
    val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    cm.setPrimaryClip(ClipData.newPlainText(label, text))
    Toast.makeText(context, "Đã sao chép $label", Toast.LENGTH_SHORT).show()
}
