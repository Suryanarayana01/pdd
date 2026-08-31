package com.example.meditrust.ui.screens

import android.Manifest
import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.navigation.NavController
import com.example.meditrust.model.ReminderItem
import com.example.meditrust.ui.theme.*
import com.example.meditrust.utils.ReminderReceiver
import com.example.meditrust.viewmodel.HealthViewModel
import java.util.Calendar
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HealthRemindersScreen(
    navController: NavController,
    healthViewModel: HealthViewModel
) {
    val reminders = healthViewModel.reminders.collectAsState().value
    val context = LocalContext.current
    var showAddDialog by remember { mutableStateOf(false) }

    // Android 13 Notification Permission handling
    var hasNotificationPermission by remember {
        mutableStateOf(
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.POST_NOTIFICATIONS
                ) == PackageManager.PERMISSION_GRANTED
            } else {
                true
            }
        )
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        hasNotificationPermission = isGranted
        if (isGranted) {
            Toast.makeText(context, "Notifications enabled for health reminders", Toast.LENGTH_SHORT).show()
        } else {
            Toast.makeText(context, "Reminders won't show notifications without permission", Toast.LENGTH_LONG).show()
        }
    }

    LaunchedEffect(Unit) {
        if (!hasNotificationPermission && Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        text = "Health Reminders",
                        fontWeight = FontWeight.Bold,
                        color = DarkNavy
                    )
                },
                navigationIcon = {
                    IconButton(onClick = { navController.popBackStack() }) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack,
                            contentDescription = "Back",
                            tint = DarkNavy
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White)
            )
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showAddDialog = true },
                containerColor = MedicalTeal,
                contentColor = Color.White,
                shape = RoundedCornerShape(16.dp)
            ) {
                Icon(imageVector = Icons.Default.Add, contentDescription = "Add Reminder")
            }
        },
        containerColor = BackgroundLight
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            if (!hasNotificationPermission) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = RoseAlertBg),
                    shape = RoundedCornerShape(0.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                permissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                            }
                        }
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Default.NotificationImportant,
                            contentDescription = "Alert",
                            tint = RoseAlert
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Notification permission is required to receive reminder alerts. Tap to enable.",
                            fontSize = 11.sp,
                            color = DarkNavy,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            if (reminders.isEmpty()) {
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.AlarmOff,
                            contentDescription = "No reminders",
                            tint = SlateMedium,
                            modifier = Modifier.size(64.dp)
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = "No Reminders Scheduled",
                            fontWeight = FontWeight.Bold,
                            fontSize = 18.sp,
                            color = DarkNavy
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Tap the + button to schedule checks for blood pressure, blood sugar, medication, or taking a health assessment.",
                            fontSize = 13.sp,
                            color = SlateMedium,
                            modifier = Modifier.padding(horizontal = 24.dp),
                            style = LocalTextStyle.current.copy(lineHeight = 18.sp),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                        )
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp),
                    contentPadding = PaddingValues(vertical = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    items(reminders, key = { it.id }) { item ->
                        ReminderRow(
                            item = item,
                            onToggle = { isChecked ->
                                healthViewModel.toggleReminder(item.id, isChecked)
                                if (isChecked) {
                                    scheduleAlarm(context, item.id, item.title, item.hour, item.minute)
                                } else {
                                    cancelAlarm(context, item.id)
                                }
                            },
                            onDelete = {
                                cancelAlarm(context, item.id)
                                healthViewModel.deleteReminder(item.id)
                            }
                        )
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        AddReminderDialog(
            onDismiss = { showAddDialog = false },
            onConfirm = { title, hour, minute ->
                val newItem = healthViewModel.addReminder(title, hour, minute)
                scheduleAlarm(context, newItem.id, title, hour, minute)
                healthViewModel.addNotification(
                    title = "Reminder Created",
                    message = "Health reminder configured: '$title' at ${String.format(Locale.US, "%02d:%02d", hour, minute)}.",
                    type = "Report"
                )
                showAddDialog = false
            }
        )
    }
}

@Composable
fun ReminderRow(
    item: ReminderItem,
    onToggle: (Boolean) -> Unit,
    onDelete: () -> Unit
) {
    val displayTime = String.format(Locale.US, "%02d:%02d", item.hour, item.minute)
    val cardColor = if (item.isEnabled) Color.White else Color(0xFFF1F5F9)

    Card(
        colors = CardDefaults.cardColors(containerColor = cardColor),
        shape = RoundedCornerShape(12.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = RoundedCornerShape(10.dp),
                color = if (item.isEnabled) MedicalTealLight else SlateLight,
                modifier = Modifier.size(40.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = Icons.Default.AccessTime,
                        contentDescription = "time icon",
                        tint = if (item.isEnabled) MedicalTealDark else SlateMedium,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.title,
                    fontWeight = FontWeight.Bold,
                    fontSize = 14.sp,
                    color = if (item.isEnabled) DarkNavy else SlateMedium
                )
                Text(
                    text = "Daily at $displayTime",
                    fontSize = 12.sp,
                    color = SlateMedium,
                    modifier = Modifier.padding(top = 2.dp)
                )
            }

            Switch(
                checked = item.isEnabled,
                onCheckedChange = onToggle,
                colors = SwitchDefaults.colors(
                    checkedThumbColor = Color.White,
                    checkedTrackColor = MedicalTeal,
                    uncheckedThumbColor = Color.White,
                    uncheckedTrackColor = SlateMedium.copy(alpha = 0.5f)
                )
            )

            Spacer(modifier = Modifier.width(8.dp))

            IconButton(onClick = onDelete) {
                Icon(
                    imageVector = Icons.Default.Delete,
                    contentDescription = "Delete",
                    tint = RoseAlert.copy(alpha = 0.8f)
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AddReminderDialog(
    onDismiss: () -> Unit,
    onConfirm: (String, Int, Int) -> Unit
) {
    var title by remember { mutableStateOf("Check blood pressure") }
    var hourString by remember { mutableStateOf("08") }
    var minuteString by remember { mutableStateOf("00") }

    val presetTitles = listOf(
        "Check blood pressure",
        "Check blood sugar",
        "Exercise",
        "Drink water",
        "Take medicine",
        "Health assessment"
    )
    var showTitleDropdown by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "New Reminder",
                fontWeight = FontWeight.Bold,
                color = DarkNavy,
                fontSize = 18.sp
            )
        },
        text = {
            Column(modifier = Modifier.fillMaxWidth()) {
                // Title dropdown selection
                Text(
                    text = "Reminder Action",
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = SlateMedium,
                    modifier = Modifier.padding(bottom = 4.dp)
                )
                Box(modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp)) {
                    OutlinedTextField(
                        value = title,
                        onValueChange = {},
                        readOnly = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedTextColor = DarkNavy,
                            unfocusedTextColor = DarkNavy,
                            focusedBorderColor = MedicalTeal,
                            unfocusedBorderColor = SlateLight
                        ),
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { showTitleDropdown = true },
                        trailingIcon = {
                            ExposedDropdownMenuDefaults.TrailingIcon(expanded = showTitleDropdown)
                        }
                    )
                    DropdownMenu(
                        expanded = showTitleDropdown,
                        onDismissRequest = { showTitleDropdown = false },
                        modifier = Modifier.fillMaxWidth(0.7f).background(Color.White)
                    ) {
                        presetTitles.forEach { t ->
                            DropdownMenuItem(
                                text = { Text(t, color = DarkNavy, fontSize = 13.sp) },
                                onClick = {
                                    title = t
                                    showTitleDropdown = false
                                }
                            )
                        }
                    }
                }

                // Time picker fields
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Hour (00-23)",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = SlateMedium,
                            modifier = Modifier.padding(bottom = 4.dp)
                        )
                        OutlinedTextField(
                            value = hourString,
                            onValueChange = { input ->
                                val clean = input.filter { it.isDigit() }
                                if (clean.length <= 2) {
                                    val hr = clean.toIntOrNull()
                                    if (hr == null || hr in 0..23) {
                                        hourString = clean
                                    }
                                }
                            },
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = DarkNavy,
                                unfocusedTextColor = DarkNavy,
                                focusedBorderColor = MedicalTeal,
                                unfocusedBorderColor = SlateLight
                            ),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Minute (00-59)",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = SlateMedium,
                            modifier = Modifier.padding(bottom = 4.dp)
                        )
                        OutlinedTextField(
                            value = minuteString,
                            onValueChange = { input ->
                                val clean = input.filter { it.isDigit() }
                                if (clean.length <= 2) {
                                    val mn = clean.toIntOrNull()
                                    if (mn == null || mn in 0..59) {
                                        minuteString = clean
                                    }
                                }
                            },
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = DarkNavy,
                                unfocusedTextColor = DarkNavy,
                                focusedBorderColor = MedicalTeal,
                                unfocusedBorderColor = SlateLight
                            ),
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val hr = hourString.toIntOrNull() ?: 8
                    val mn = minuteString.toIntOrNull() ?: 0
                    onConfirm(title, hr, mn)
                },
                colors = ButtonDefaults.buttonColors(containerColor = MedicalTeal),
                shape = RoundedCornerShape(8.dp)
            ) {
                Text("Schedule", fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Cancel", color = SlateMedium, fontWeight = FontWeight.Bold)
            }
        },
        containerColor = Color.White
    )
}

fun scheduleAlarm(context: Context, id: String, title: String, hour: Int, minute: Int) {
    val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val intent = Intent(context, ReminderReceiver::class.java).apply {
        putExtra("title", "Health Reminder: $title")
        putExtra("message", "It's time for your scheduled health check: $title.")
    }
    val pendingIntent = PendingIntent.getBroadcast(
        context,
        id.hashCode(),
        intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )

    val calendar = Calendar.getInstance().apply {
        set(Calendar.HOUR_OF_DAY, hour)
        set(Calendar.MINUTE, minute)
        set(Calendar.SECOND, 0)
        if (before(Calendar.getInstance())) {
            add(Calendar.DATE, 1)
        }
    }

    try {
        alarmManager.setExactAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            calendar.timeInMillis,
            pendingIntent
        )
    } catch (e: SecurityException) {
        alarmManager.set(
            AlarmManager.RTC_WAKEUP,
            calendar.timeInMillis,
            pendingIntent
        )
    }
}

fun cancelAlarm(context: Context, id: String) {
    val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    val intent = Intent(context, ReminderReceiver::class.java)
    val pendingIntent = PendingIntent.getBroadcast(
        context,
        id.hashCode(),
        intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
    )
    alarmManager.cancel(pendingIntent)
}
